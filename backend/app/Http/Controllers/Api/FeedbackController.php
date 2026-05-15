<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Feedback;
use App\Models\Notification;
use Illuminate\Http\Request;

class FeedbackController extends Controller
{
    // ── GET ALL FEEDBACK ──
    public function index(Request $request)
    {
        $query = Feedback::with(['project', 'respondedBy']);

        if ($request->has('status') && $request->status !== '') {
            $query->where('status', $request->status);
        }

        if ($request->has('category') && $request->category !== '') {
            $query->where('category', $request->category);
        }

        if ($request->has('rating') && $request->rating !== '') {
            $query->where('rating', $request->rating);
        }

        if ($request->has('project_id') && $request->project_id !== '') {
            $query->where('project_id', $request->project_id);
        }

        if ($request->has('search') && $request->search !== '') {
            $query->where(function ($q) use ($request) {
                $q->where('comment', 'like', '%' . $request->search . '%')
                    ->orWhere('citizen_name', 'like', '%' . $request->search . '%');
            });
        }

        $feedback = $query->orderBy('created_at', 'desc')->get();

        return response()->json([
            'success'  => true,
            'feedback' => $feedback,
            'total'    => $feedback->count(),
        ], 200);
    }

    // ── GET SINGLE FEEDBACK ──
    public function show($id)
    {
        $feedback = Feedback::with(['project', 'respondedBy'])->findOrFail($id);

        return response()->json([
            'success'  => true,
            'feedback' => $feedback,
        ], 200);
    }

    // ── SUBMIT FEEDBACK (Public — No Auth) ──
    public function store(Request $request)
    {
        $request->validate([
            'project_id'   => 'required|exists:health_projects,id',
            'citizen_name' => 'nullable|string|max:150',
            'comment'      => 'required|string',
            'category'     => 'required|in:general,issue,question',
            'rating'       => 'nullable|integer|min:1|max:5',
        ]);

        $feedback = Feedback::create([
            'project_id'   => $request->project_id,
            'citizen_name' => $request->citizen_name ?? 'Anonymous',
            'comment'      => $request->comment,
            'category'     => $request->category,
            'rating'       => $request->rating,
            'status'       => 'pending',
        ]);

        // Notify admin
        $admin = \App\Models\User::where('is_admin', 1)->first();
        if ($admin) {
            Notification::send(
                $admin->id,
                'New Citizen Feedback',
                "A new {$request->category} feedback has been submitted for project #{$request->project_id}",
                'feedback',
                $request->category === 'issue' ? 'red' : 'blue',
                $feedback->id,
                'feedback'
            );
        }

        return response()->json([
            'success'  => true,
            'message'  => 'Feedback submitted successfully. Thank you!',
            'feedback' => $feedback,
        ], 201);
    }

    // ── RESPOND TO FEEDBACK ──
    public function respond(Request $request, $id)
    {
        $feedback = Feedback::findOrFail($id);

        $request->validate([
            'admin_response' => 'required|string',
            'status'         => 'required|in:reviewed,resolved',
            'responded_by'   => 'required|exists:users,id',
        ]);

        $feedback->update([
            'admin_response' => $request->admin_response,
            'status'         => $request->status,
            'responded_by'   => $request->responded_by,
            'responded_at'   => now(),
        ]);

        return response()->json([
            'success'  => true,
            'message'  => 'Response submitted successfully.',
            'feedback' => $feedback->load(['project', 'respondedBy']),
        ], 200);
    }

    // ── DELETE FEEDBACK ──
    public function destroy($id)
    {
        $feedback = Feedback::findOrFail($id);
        $feedback->delete();

        return response()->json([
            'success' => true,
            'message' => 'Feedback deleted successfully.',
        ], 200);
    }

    // ── GET STATS ──
    public function stats()
    {
        $feedback = Feedback::all();

        return response()->json([
            'success' => true,
            'stats'   => [
                'total'    => $feedback->count(),
                'pending'  => $feedback->where('status', 'pending')->count(),
                'reviewed' => $feedback->where('status', 'reviewed')->count(),
                'resolved' => $feedback->where('status', 'resolved')->count(),
                'issues'   => $feedback->where('category', 'issue')->count(),
            ],
        ], 200);
    }
}
