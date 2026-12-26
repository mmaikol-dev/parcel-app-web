<?php

namespace App\Http\Controllers;

use App\Models\DeliveryRoute;
use App\Models\Parcel;
use App\Models\ParcelEvent;
use App\Models\Team;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;
use Inertia\Response;

class WelcomeController extends Controller
{
    public function __invoke(): Response
    {
        $stats = Cache::remember('welcome:stats', now()->addMinutes(5), fn () => [
            'parcels' => Parcel::query()->count(),
            'scans' => ParcelEvent::query()->count(),
            'routes' => DeliveryRoute::query()->count(),
            'teams' => Team::query()->count(),
            'sampleTracking' => Parcel::query()->value('tracking_number'),
        ]);

        return Inertia::render('welcome', [
            'stats' => $stats,
        ]);
    }
}
