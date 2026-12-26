<?php

use App\Enums\ParcelStatus;
use App\Enums\ServiceLevel;
use App\Enums\TeamRole;
use App\Models\DeliveryRoute;
use App\Models\Parcel;
use App\Models\Team;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

function parcelPayload(array $overrides = []): array
{
    return array_merge([
        'service_level' => ServiceLevel::Express->value,
        'description' => 'Documents',
        'weight_kg' => 2.5,
        'cod_amount' => 0,
        'sender_name' => 'Sender Name',
        'sender_phone' => '+1 512 555 0100',
        'sender_address' => '100 Main St',
        'sender_city' => 'Austin',
        'recipient_name' => 'Recipient Name',
        'recipient_phone' => '+1 214 555 0200',
        'recipient_address' => '200 Elm St',
        'recipient_city' => 'Dallas',
    ], $overrides);
}

test('guests are redirected to login when viewing parcels', function () {
    $user = User::factory()->create();

    $this->get(route('parcels.index', ['current_team' => $user->currentTeam->slug]))
        ->assertRedirect(route('login'));
});

test('team members see only parcels belonging to their current team', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;
    $otherTeam = Team::factory()->create();

    $ownParcel = Parcel::factory()->for($team)->create(['recipient_name' => 'Own Recipient']);
    Parcel::factory()->for($otherTeam)->create(['recipient_name' => 'Foreign Recipient']);

    $this->actingAs($user)
        ->get(route('parcels.index', ['current_team' => $team->slug]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('parcels/index')
            ->where('total', 1)
            ->has('parcels', 1)
            ->where('parcels.0.id', $ownParcel->id),
        );
});

test('creating a parcel generates a tracking number and its first scan', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;

    $this->actingAs($user)
        ->post(route('parcels.store', ['current_team' => $team->slug]), parcelPayload())
        ->assertRedirect();

    $parcel = Parcel::query()->forTeam($team)->sole();

    expect($parcel->tracking_number)->toStartWith('MP-')
        ->and($parcel->status)->toBe(ParcelStatus::Pending)
        ->and($parcel->created_by)->toBe($user->id)
        ->and($parcel->events)->toHaveCount(1);

    $this->assertDatabaseHas('parcel_events', [
        'parcel_id' => $parcel->id,
        'status' => ParcelStatus::Pending->value,
        'location' => 'Austin',
    ]);
});

test('creating a parcel requires sender and recipient details', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('parcels.store', ['current_team' => $user->currentTeam->slug]), parcelPayload([
            'recipient_name' => '',
            'sender_address' => '',
        ]))
        ->assertSessionHasErrors(['recipient_name', 'sender_address']);

    expect(Parcel::query()->count())->toBe(0);
});

test('a parcel from another team cannot be viewed or modified', function () {
    $user = User::factory()->create();
    $otherTeam = Team::factory()->create();
    $foreignParcel = Parcel::factory()->for($otherTeam)->create();

    $this->actingAs($user)
        ->get(route('parcels.show', ['current_team' => $user->currentTeam->slug, 'parcel' => $foreignParcel->id]))
        ->assertNotFound();

    $this->actingAs($user)
        ->post(route('parcels.events.store', ['current_team' => $user->currentTeam->slug, 'parcel' => $foreignParcel->id]), [
            'status' => ParcelStatus::Delivered->value,
        ])
        ->assertNotFound();
});

test('a scan advances the parcel status and records the courier and location', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;
    $parcel = Parcel::factory()->for($team)->create([
        'status' => ParcelStatus::OutForDelivery,
        'pickup_at' => now()->subDay(),
    ]);

    $this->actingAs($user)
        ->post(route('parcels.events.store', ['current_team' => $team->slug, 'parcel' => $parcel->id]), [
            'status' => ParcelStatus::Delivered->value,
            'location' => 'Dallas',
            'description' => 'Signed by recipient.',
        ])
        ->assertRedirect(route('parcels.show', ['current_team' => $team->slug, 'parcel' => $parcel->id]));

    $parcel->refresh();

    expect($parcel->status)->toBe(ParcelStatus::Delivered)
        ->and($parcel->current_location)->toBe('Dallas')
        ->and($parcel->delivered_at)->not->toBeNull()
        ->and($parcel->events()->first()->recorded_by)->toBe($user->id);
});

test('a scan cannot skip ahead in the parcel lifecycle', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;
    $parcel = Parcel::factory()->for($team)->create(['status' => ParcelStatus::Pending]);

    $this->actingAs($user)
        ->post(route('parcels.events.store', ['current_team' => $team->slug, 'parcel' => $parcel->id]), [
            'status' => ParcelStatus::Delivered->value,
        ])
        ->assertStatus(422);

    expect($parcel->refresh()->status)->toBe(ParcelStatus::Pending)
        ->and($parcel->events()->count())->toBe(0);
});

test('a delivery exception can resume at out for delivery', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;
    $parcel = Parcel::factory()->for($team)->create(['status' => ParcelStatus::InTransit]);

    $this->actingAs($user)
        ->post(route('parcels.events.store', ['current_team' => $team->slug, 'parcel' => $parcel->id]), [
            'status' => ParcelStatus::Exception->value,
        ])
        ->assertRedirect();

    $parcel->refresh();

    expect($parcel->status)->toBe(ParcelStatus::Exception)
        ->and($parcel->status->next())->toBe(ParcelStatus::OutForDelivery);
});

test('cancelled parcels cannot receive new scans', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;
    $parcel = Parcel::factory()->for($team)->withStatus(ParcelStatus::Cancelled)->create();

    $this->actingAs($user)
        ->post(route('parcels.events.store', ['current_team' => $team->slug, 'parcel' => $parcel->id]), [
            'status' => ParcelStatus::InTransit->value,
        ])
        ->assertStatus(422);

    expect($parcel->events()->count())->toBe(0);
});

test('pending parcels can be cancelled and create a cancellation event', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;
    $parcel = Parcel::factory()->for($team)->create();

    $this->actingAs($user)
        ->post(route('parcels.cancel', ['current_team' => $team->slug, 'parcel' => $parcel->id]))
        ->assertRedirect(route('parcels.show', ['current_team' => $team->slug, 'parcel' => $parcel->id]));

    expect($parcel->refresh()->status)->toBe(ParcelStatus::Cancelled)
        ->and($parcel->events()->first()->title)->toBe('Parcel cancelled');
});

test('delivered parcels cannot be cancelled', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;
    $parcel = Parcel::factory()->for($team)->delivered()->create();

    $this->actingAs($user)
        ->post(route('parcels.cancel', ['current_team' => $team->slug, 'parcel' => $parcel->id]))
        ->assertStatus(422);

    expect($parcel->refresh()->status)->toBe(ParcelStatus::Delivered);
});

test('assigning a courier and route rejects members from other teams', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;
    $otherTeam = Team::factory()->create();
    $parcel = Parcel::factory()->for($team)->create();
    $foreignCourier = User::factory()->create();
    $foreignRoute = DeliveryRoute::factory()->for($otherTeam)->create();

    $this->actingAs($user)
        ->patch(route('parcels.assign', ['current_team' => $team->slug, 'parcel' => $parcel->id]), [
            'courier_id' => $foreignCourier->id,
            'route_id' => $foreignRoute->id,
        ])
        ->assertSessionHasErrors(['courier_id', 'route_id']);

    expect($parcel->refresh()->courier_id)->toBeNull();
});

test('a team courier and route can be assigned to a parcel', function () {
    $owner = User::factory()->create();
    $team = $owner->currentTeam;
    $courier = User::factory()->create();
    $team->members()->attach($courier, ['role' => TeamRole::Member->value]);
    $route = DeliveryRoute::factory()->for($team)->create();
    $parcel = Parcel::factory()->for($team)->create();

    $this->actingAs($owner)
        ->patch(route('parcels.assign', ['current_team' => $team->slug, 'parcel' => $parcel->id]), [
            'courier_id' => $courier->id,
            'route_id' => $route->id,
        ])
        ->assertRedirect(route('parcels.show', ['current_team' => $team->slug, 'parcel' => $parcel->id]));

    expect($parcel->refresh()->courier_id)->toBe($courier->id)
        ->and($parcel->route_id)->toBe($route->id);
});

test('the printable label page is scoped to the current team', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;
    $parcel = Parcel::factory()->for($team)->create();

    $this->actingAs($user)
        ->get(route('parcels.label', ['current_team' => $team->slug, 'parcel' => $parcel->id]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('parcels/label')
            ->where('parcel.trackingNumber', $parcel->tracking_number),
        );
});
