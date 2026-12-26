<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('team members can open the messaging and channel setup pages', function () {
    $user = User::factory()->create();
    $team = $user->currentTeam;

    $this->actingAs($user)
        ->get(route('messages.index', ['current_team' => $team->slug]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('messages/index'));

    $this->actingAs($user)
        ->get(route('messages.integrations.sms', ['current_team' => $team->slug]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('messages/integrations/sms'));

    $this->actingAs($user)
        ->get(route('messages.integrations.whatsapp', ['current_team' => $team->slug]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('messages/integrations/whatsapp'));
});

test('guests cannot open team messaging pages', function () {
    $user = User::factory()->create();

    $this->get(route('messages.index', ['current_team' => $user->currentTeam->slug]))
        ->assertRedirect(route('login'));
});
