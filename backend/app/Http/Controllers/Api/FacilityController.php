<?php
// ============================================================
// FILE: app/Http/Controllers/Api/FacilityController.php
// ============================================================

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Facility;
use Illuminate\Http\Request;

class FacilityController extends Controller
{
    // ── GET ALL FACILITIES ──
    public function index()
    {
        $facilities = Facility::withCount(['healthProjects', 'users'])->get();

        return response()->json([
            'success'    => true,
            'facilities' => $facilities,
            'total'      => $facilities->count(),
        ], 200);
    }

    // ── GET SINGLE FACILITY ──
    public function show($id)
    {
        $facility = Facility::with(['users', 'healthProjects'])->findOrFail($id);

        return response()->json([
            'success'  => true,
            'facility' => $facility,
        ], 200);
    }

    // ── CREATE FACILITY ──
    public function store(Request $request)
    {
        $request->validate([
            'facility_name' => 'required|string|max:200',
            'facility_type' => 'required|in:hospital,health_center,dispensary,clinic',
            'ward'          => 'required|string|max:100',
            'phone'         => 'nullable|string|max:20',
        ]);

        $facility = Facility::create($request->only([
            'facility_name',
            'facility_type',
            'ward',
            'phone'
        ]));

        return response()->json([
            'success'  => true,
            'message'  => 'Facility created successfully.',
            'facility' => $facility,
        ], 201);
    }

    // ── UPDATE FACILITY ──
    public function update(Request $request, $id)
    {
        $facility = Facility::findOrFail($id);

        $request->validate([
            'facility_name' => 'sometimes|required|string|max:200',
            'facility_type' => 'sometimes|required|in:hospital,health_center,dispensary,clinic',
            'ward'          => 'sometimes|required|string|max:100',
            'phone'         => 'nullable|string|max:20',
        ]);

        $facility->update($request->only([
            'facility_name',
            'facility_type',
            'ward',
            'phone'
        ]));

        return response()->json([
            'success'  => true,
            'message'  => 'Facility updated successfully.',
            'facility' => $facility,
        ], 200);
    }

    // ── DELETE FACILITY ──
    public function destroy($id)
    {
        $facility = Facility::findOrFail($id);
        $facility->delete();

        return response()->json([
            'success' => true,
            'message' => 'Facility deleted successfully.',
        ], 200);
    }
}
