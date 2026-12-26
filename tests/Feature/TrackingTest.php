<?php

use App\Enums\ParcelStatus;
use App\Models\Parcel;
use App\Models\ParcelEvent;
use Inertia\Testing\AssertableInertia as Assert;

test('anyone can look up a parcel by tracking number without personal details', function () {
    $parcel = Parcel::factory()->create([
        'tracking_number' => 'MP-26-ABC123',
        'status' => ParcelStatus::InTransit,
        'recipient_name' => 'Private Person',
        'recipient_address' => '123 Secret Lane',
        'sender_phone' => '+1 555 999 0000',
    ]);

    ParcelEvent::factory()->for($parcel)->forStatus(ParcelStatus::InTransit)->create([
        'title' => 'Arrived at sorting hub',
        'location' => 'Austin hub',
    ]);

    $this->get(route('tracking.lookup', ['q' => 'mp-26-abc123']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('tracking/index')
            ->where('parcel.trackingNumber', 'MP-26-ABC123')
            ->where('parcel.status', ParcelStatus::InTransit->value)
            ->has('parcel.events', 1)
            ->missing('parcel.recipientName')
            ->missing('parcel.recipientAddress')
            ->missing('parcel.senderPhone')
            ->missing('parcel.recipientPhone'),
        );
});

test('an unknown tracking number reports not found', function () {
    $this->get(route('tracking.lookup', ['q' => 'MP-26-MISSING']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('tracking/index')
            ->where('notFound', true)
            ->where('parcel', null),
        );
});

test('an empty tracking lookup redirects to the tracking page', function () {
    $this->get(route('tracking.lookup', ['q' => '   ']))
        ->assertRedirect(route('tracking.index'));
});
