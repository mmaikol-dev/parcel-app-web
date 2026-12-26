<?php

namespace App\Http\Controllers;

use App\Models\Parcel;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TrackingController extends Controller
{
    /**
     * Show the public tracking lookup page.
     */
    public function index(): Response
    {
        return Inertia::render('tracking/index', [
            'parcel' => null,
            'query' => '',
            'notFound' => false,
        ]);
    }

    /**
     * Look up a parcel by tracking number without exposing personal details.
     */
    public function lookup(Request $request): Response|RedirectResponse
    {
        $query = strtoupper(trim((string) $request->input('q', '')));

        if ($query === '') {
            return to_route('tracking.index');
        }

        $parcel = Parcel::query()
            ->with('events')
            ->where('tracking_number', $query)
            ->first();

        return Inertia::render('tracking/index', [
            'parcel' => $parcel?->toPublicTracking(),
            'query' => $query,
            'notFound' => $parcel === null,
        ]);
    }
}
