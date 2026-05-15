<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FacilityNeed;
use App\Models\Notification;
use App\Models\User;
use Illuminate\Http\Request;

class FacilityNeedController extends Controller
{
    // ── GET ALL FACILITY NEEDS ──
    public function index(Request $request)
    {
        $query = FacilityNeed::with(['facility', 'submittedBy', 'respondedBy', 'linkedProject']);

        // Medical officer sees only their facility needs
        if ($request->user()->role === 'medical_officer') {
            $query->where('facility_id', $request->user()->facility_id);
        }

        if ($request->has('status') && $request->status !== '') {
            $query->where('status', $request->status);
        }

        if ($request->has('priority') && $request->priority !== '') {
            $query->where('priority', $request->priority);
        }

        if ($request->has('type') && $request->type !== '') {
            $query->where('need_type', $request->type);
        }

        if ($request->has('facility_id') && $request->facility_id !== '') {
            $query->where('facility_id', $request->facility_id);
        }

        if ($request->has('search') && $request->search !== '') {
            $query->where(function ($q) use ($request) {
                $q->where('need_title', 'like', '%' . $request->search . '%')
                    ->orWhere('description', 'like', '%' . $request->search . '%');
            });
        }

        $needs = $query->orderBy('created_at', 'desc')->get();

        return response()->json([
            'success' => true,
            'needs'   => $needs,
            'total'   => $needs->count(),
        ], 200);
    }

    // ── GET SINGLE FACILITY NEED ──
    public function show($id)
    {
        $need = FacilityNeed::with([
            'facility',
            'submittedBy',
            'respondedBy',
            'linkedProject'
        ])->findOrFail($id);

        return response()->json([
            'success' => true,
            'need'    => $need,
        ], 200);
    }

    // ── SUBMIT FACILITY NEED (Medical Officer) ──
    public function store(Request $request)
    {
        $request->validate([
            'need_title'   => 'required|string|max:255',
            'need_type'    => 'required|in:equipment,construction,medicine,other',
            'description'  => 'required|string',
            'quantity'     => 'nullable|string|max:100',
            'priority'     => 'required|in:high,medium,low',
            'linked_project' => 'nullable|exists:health_projects,id',
        ]);

        $need = FacilityNeed::create([
            'facility_id'    => $request->user()->facility_id,
            'submitted_by'   => $request->user()->id,
            'need_title'     => $request->need_title,
            'need_type'      => $request->need_type,
            'description'    => $request->description,
            'quantity'       => $request->quantity,
            'priority'       => $request->priority,
            'status'         => 'received',
            'linked_project' => $request->linked_project,
        ]);

        // Notify admin
        $admin = User::where('is_admin', 1)->first();
        if ($admin) {
            Notification::send(
                $admin->id,
                'New Facility Need',
                "A new facility need '{$request->need_title}' has been submitted by {$request->user()->name}",
                'facility_need',
                $request->priority === 'high' ? 'red' : 'blue',
                $need->id,
                'facility_need'
            );
        }

        // Notify the medical officer
        Notification::send(
            $request->user()->id,
            'Need Submitted',
            "Your facility need '{$request->need_title}' has been received and is under review.",
            'facility_need',
            'blue',
            $need->id,
            'facility_need'
        );

        return response()->json([
            'success' => true,
            'message' => 'Facility need submitted successfully.',
            'need'    => $need->load(['facility', 'submittedBy']),
        ], 201);
    }

    // ── RESPOND TO FACILITY NEED (Admin) ──
    public function respond(Request $request, $id)
    {
        $need = FacilityNeed::with('submittedBy')->findOrFail($id);

        $request->validate([
            'admin_response' => 'required|string',
            'status'         => 'required|in:inprogress,approved,rejected',
            'responded_by'   => 'required|exists:users,id',
        ]);

        $need->update([
            'admin_response' => $request->admin_response,
            'status'         => $request->status,
            'responded_by'   => $request->responded_by,
        ]);

        // Notify the medical officer
        if ($need->submitted_by) {
            $statusLabel = match ($request->status) {
                'approved'   => 'Approved ✅',
                'rejected'   => 'Rejected ❌',
                'inprogress' => 'In Progress 🔄',
                default      => $request->status
            };

            Notification::send(
                $need->submitted_by,
                "Facility Need {$statusLabel}",
                "Your facility need '{$need->need_title}' has been {$request->status}.",
                'facility_need',
                $request->status === 'approved' ? 'green' : ($request->status === 'rejected' ? 'red' : 'yellow'),
                $need->id,
                'facility_need'
            );
        }

        return response()->json([
            'success' => true,
            'message' => 'Response submitted successfully.',
            'need'    => $need->load(['facility', 'submittedBy', 'respondedBy']),
        ], 200);
    }

    // ── DELETE FACILITY NEED ──
    public function destroy($id)
    {
        $need = FacilityNeed::findOrFail($id);
        $need->delete();

        return response()->json([
            'success' => true,
            'message' => 'Facility need deleted successfully.',
        ], 200);
    }
}
