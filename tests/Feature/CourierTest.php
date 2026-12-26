<?php

use App\Enums\ParcelStatus;
use App\Enums\TeamRole;
use App\Models\Parcel;
use App\Models\Team;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('courier workload counts only parcels assigned within the current team', function () {
    $owner = User::factory()->create();
    $team = $owner->currentTeam;
    $courier = User::factory()->create(['name' => 'Maya Chen']);
    $team->members()->attach($courier, ['role' => TeamRole::Member->value]);

    Parcel::factory()->for($team)->create([
        'courier_id' => $courier->id,
        'status' => ParcelStatus::OutForDelivery,
    ]);
    Parcel::factory()->for($team)->delivered()->create([
        'courier_id' => $courier->id,
    ]);
    Parcel::factory()->for(Team::factory())->create([
        'courier_id' => $courier->id,
        'status' => ParcelStatus::InTransit,
    ]);

    $this->actingAs($owner)
        ->get(route('couriers.index', ['current_team' => $team->slug]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('couriers/index')
            ->has('couriers', 2)
            ->where('stats.activeLoad', 1)
            ->where('stats.delivered', 1),
        );
});
