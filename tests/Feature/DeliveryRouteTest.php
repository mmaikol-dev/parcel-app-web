<?php

use App\Enums\RouteStatus;
use App\Enums\TeamRole;
use App\Models\DeliveryRoute;
use App\Models\Parcel;
use App\Models\Team;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('a team can create a delivery route with a unique code', function () {
    $owner = User::factory()->create();
    $team = $owner->currentTeam;
    $courier = User::factory()->create();
    $team->members()->attach($courier, ['role' => TeamRole::Member->value]);

    $this->actingAs($owner)
        ->post(route('routes.store', ['current_team' => $team->slug]), [
            'code' => 'RT-001',
            'name' => 'Downtown loop',
            'origin' => 'Austin',
            'destination' => 'Dallas',
            'courier_id' => $courier->id,
        ])
        ->assertRedirect();

    $route = DeliveryRoute::query()->forTeam($team)->sole();

    expect($route->status)->toBe(RouteStatus::Planned)
        ->and($route->courier_id)->toBe($courier->id);

    $this->actingAs($owner)
        ->post(route('routes.store', ['current_team' => $team->slug]), [
            'code' => 'RT-001',
            'name' => 'Duplicate route',
            'origin' => 'Austin',
            'destination' => 'Houston',
        ])
        ->assertSessionHasErrors('code');
});

test('a route cannot be dispatched or completed out of order', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;
    $route = DeliveryRoute::factory()->for($team)->create();

    $this->actingAs($user)
        ->post(route('routes.complete', ['current_team' => $team->slug, 'delivery_route' => $route->id]))
        ->assertStatus(422);

    expect($route->refresh()->status)->toBe(RouteStatus::Planned);

    $this->actingAs($user)
        ->post(route('routes.dispatch', ['current_team' => $team->slug, 'delivery_route' => $route->id]))
        ->assertRedirect(route('routes.show', ['current_team' => $team->slug, 'delivery_route' => $route->id]));

    expect($route->refresh()->status)->toBe(RouteStatus::Dispatched)
        ->and($route->departure_at)->not->toBeNull();

    $this->actingAs($user)
        ->post(route('routes.dispatch', ['current_team' => $team->slug, 'delivery_route' => $route->id]))
        ->assertStatus(422);

    $this->actingAs($user)
        ->post(route('routes.complete', ['current_team' => $team->slug, 'delivery_route' => $route->id]))
        ->assertRedirect(route('routes.show', ['current_team' => $team->slug, 'delivery_route' => $route->id]));

    expect($route->refresh()->status)->toBe(RouteStatus::Completed)
        ->and($route->completed_at)->not->toBeNull();
});

test('route manifests show only parcels from the current team', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;
    $route = DeliveryRoute::factory()->for($team)->create();
    $parcel = Parcel::factory()->for($team)->delivered()->create(['route_id' => $route->id]);
    Parcel::factory()->for(Team::factory())->create(['route_id' => $route->id]);

    $this->actingAs($user)
        ->get(route('routes.show', ['current_team' => $team->slug, 'delivery_route' => $route->id]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('routes/show')
            ->where('route.id', $route->id)
            ->has('route.parcels', 1)
            ->where('route.parcels.0.id', $parcel->id)
            ->where('route.progress', 100),
        );
});

test('a route from another team cannot be viewed', function () {
    $user = User::factory()->create();
    $foreignRoute = DeliveryRoute::factory()->for(Team::factory())->create();

    $this->actingAs($user)
        ->get(route('routes.show', ['current_team' => $user->currentTeam->slug, 'delivery_route' => $foreignRoute->id]))
        ->assertNotFound();
});
