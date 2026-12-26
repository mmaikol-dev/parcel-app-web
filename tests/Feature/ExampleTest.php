<?php

use App\Models\Parcel;
use App\Models\ParcelEvent;
use Illuminate\Support\Facades\Cache;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    Cache::forget('welcome:stats');
});

test('returns a successful response', function () {
    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('welcome')
            ->where('stats.parcels', 0)
            ->where('stats.scans', 0)
            ->where('stats.routes', 0)
            ->where('stats.teams', 0)
            ->where('stats.sampleTracking', null),
        );
});

test('welcome page passes live parcel statistics', function () {
    $parcel = Parcel::factory()->create(['tracking_number' => 'MP-26-DEMO01']);
    ParcelEvent::factory()->for($parcel)->state(['team_id' => $parcel->team_id])->create();

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('welcome')
            ->where('stats.parcels', 1)
            ->where('stats.scans', 1)
            ->where('stats.teams', 1)
            ->where('stats.sampleTracking', 'MP-26-DEMO01'),
        );
});
