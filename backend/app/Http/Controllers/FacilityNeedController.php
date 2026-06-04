<?php

namespace App\Http\Controllers;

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
        $query = FacilityNeed::with([
            'facility',
            'submittedBy',
            'respondedBy',
            'linkedProject'
        ]);

        // Medical officer sees only their own submitted needs
        $authUser = $request->user();
        if ($authUser->role === 'medical_officer') {
            $query->where('submitted_by', $authUser->id);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }
        if ($request->filled('priority')) {
            $query->where('priority', $request->priority);
        }
        if ($request->filled('type')) {
            $query->where('need_type', $request->type);
        }
        if ($request->filled('facility_id')) {
            $query->where('facility_id', $request->facility_id);
        }
        if ($request->filled('search')) {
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
            'need_title'     => 'required|string|max:255',
            'need_type'      => 'required|in:equipment,construction,medicine,other',
            'description'    => 'required|string',
            'quantity'       => 'nullable|string|max:100',
            'priority'       => 'required|in:high,medium,low',
            'linked_project' => 'nullable|exists:health_projects,id',
        ]);

        $authUser = $request->user();

        // Ensure medical officer has an assigned facility
        if (!$authUser->facility_id) {
            return response()->json([
                'success' => false,
                'message' => 'You do not have an assigned facility. Please contact the administrator.',
            ], 403);
        }

        // Create the facility need
        $need = FacilityNeed::create([
            'facility_id'    => $authUser->facility_id,
            'submitted_by'   => $authUser->id,
            'need_title'     => $request->need_title,
            'need_type'      => $request->need_type,
            'description'    => $request->description,
            'quantity'       => $request->quantity,
            'priority'       => $request->priority,
            'status'         => 'received',
            'linked_project' => $request->linked_project,
        ]);

        // Load relationships
        $need->load(['facility', 'submittedBy']);

        // ── Notify ALL admins ──
        $color = match ($request->priority) {
            'high'   => 'red',
            'medium' => 'yellow',
            default  => 'blue',
        };

        $admins = User::where('is_admin', 1)->get();
        foreach ($admins as $admin) {
            Notification::create([
                'user_id'    => $admin->id,
                'title'      => 'New Facility Need Submitted',
                'message'    => "{$authUser->name} from {$need->facility->facility_name} submitted a new {$request->priority} priority facility need: \"{$request->need_title}\"",
                'type'       => 'facility_need',
                'color'      => $color,
                'is_read'    => false,
                'sms_sent'   => false,
                'sms_status' => 'pending',
            ]);
        }

        // ── Notify the Medical Officer (submission confirmation) ──
        Notification::create([
            'user_id'    => $authUser->id,
            'title'      => 'Facility Need Submitted Successfully',
            'message'    => "Your facility need \"{$request->need_title}\" has been received and is under review by Admin.",
            'type'       => 'facility_need',
            'color'      => 'green',
            'is_read'    => false,
            'sms_sent'   => false,
            'sms_status' => 'pending',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Facility need submitted successfully. Admin has been notified.',
            'need'    => $need,
        ], 201);
    }

    // ── RESPOND TO FACILITY NEED (Admin) ──
    public function respond(Request $request, $id)
    {
        $need = FacilityNeed::with(['submittedBy', 'facility'])->findOrFail($id);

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

        // ── Notify the Medical Officer ──
        if ($need->submitted_by) {
            $statusLabel = match ($request->status) {
                'approved'   => 'Approved ✅',
                'rejected'   => 'Rejected ❌',
                'inprogress' => 'In Progress 🔄',
                default      => ucfirst($request->status),
            };

            $color = match ($request->status) {
                'approved'   => 'green',
                'rejected'   => 'red',
                'inprogress' => 'yellow',
                default      => 'blue',
            };

            Notification::create([
                'user_id'    => $need->submitted_by,
                'title'      => "Facility Need {$statusLabel}",
                'message'    => "Your facility need \"{$need->need_title}\" has been {$request->status}. Admin response: \"{$request->admin_response}\"",
                'type'       => 'facility_need',
                'color'      => $color,
                'is_read'    => false,
                'sms_sent'   => false,
                'sms_status' => 'pending',
            ]);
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

    // ── STATS ──
    public function stats(Request $request)
    {
        $authUser = $request->user();
        $query    = FacilityNeed::query();

        if ($authUser->role === 'medical_officer') {
            $query->where('submitted_by', $authUser->id);
        }

        $needs = $query->get();

        return response()->json([
            'success' => true,
            'stats'   => [
                'total'      => $needs->count(),
                'received'   => $needs->where('status', 'received')->count(),
                'inprogress' => $needs->where('status', 'inprogress')->count(),
                'approved'   => $needs->where('status', 'approved')->count(),
                'rejected'   => $needs->where('status', 'rejected')->count(),
                'high'       => $needs->where('priority', 'high')->count(),
            ],
        ], 200);
    }
}
