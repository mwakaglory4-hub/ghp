<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Feedback;
use App\Models\Notification;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class FeedbackController extends Controller
{
    // ── GET ALL FEEDBACK (Umeunganishwa kikamilifu na React) ──
    public function index(Request $request)
    {
        // Tunapakia uhusiano wa mradi 'project' moja kwa moja ili React ipate jina la mradi
        $query = Feedback::with(['project']);

        // Kuangalia kama kuna filter ya status
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        // Kuangalia kama kuna filter ya category
        if ($request->filled('category')) {
            $query->where('category', $request->category);
        }

        // Kuangalia kama kuna filter ya rating
        if ($request->filled('rating')) {
            $query->where('rating', $request->rating);
        }

        // Kuangalia kama kuna filter ya mradi maalum
        if ($request->filled('project_id')) {
            $query->where('project_id', $request->project_id);
        }

        // Sehemu ya search (Inatafuta kwenye comment au citizen_name)
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('comment', 'like', '%' . $search . '%')
                  ->orWhere('citizen_name', 'like', '%' . $search . '%');
            });
        }

        // Kupanga data kuanzia ile ya sasa hivi (Latest) kwenda ya zamani
        $feedback = $query->orderBy('created_at', 'desc')->get();

        // Tunatengeneza 'summary' object inayotafutwa na React Dashboard yako
        $summary = [
            'total'    => Feedback::count(),
            'pending'  => Feedback::where('status', 'pending')->count(),
            'reviewed' => Feedback::where('status', 'reviewed')->count(),
            'resolved' => Feedback::where('status', 'resolved')->count(),
            'issues'   => Feedback::where('category', 'issue')->count(),
        ];

        return response()->json([
            'success'  => true,
            'feedback' => $feedback,
            'summary'  => $summary,
        ], 200);
    }

    // ── GET SINGLE FEEDBACK ──
    public function show($id)
    {
        $feedback = Feedback::with(['project'])->findOrFail($id);

        return response()->json([
            'success'  => true,
            'feedback' => $feedback,
        ], 200);
    }

    // ── SUBMIT FEEDBACK (Public — No Auth) ──
    public function adduser(Request $request)
    {
        return $this->store($request);
    }

    // ── STORE NEW FEEDBACK ──
    public function store(Request $request)
    {
        // ✨ IMEREKEBISHWA: 'exists:health_projects,id' sasa hivi inaangalia table sahihi ya phpMyAdmin!
        $request->validate([
            'project_id'   => 'required|exists:health_projects,id',
            'citizen_name' => 'nullable|string|max:150',
            'comment'      => 'required|string|min:3', // Inalazimisha mwananchi kuandika maoni (Inatupa kule NULL values)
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

        // Kutuma notification kwa Admin
        $admin = User::where('is_admin', 1)->first();
        if ($admin) {
            try {
                Notification::send(
                    $admin->id,
                    'New Citizen Feedback',
                    "A new {$request->category} feedback has been submitted for project #{$request->project_id}",
                    'feedback',
                    $request->category === 'issue' ? 'red' : 'blue',
                    $feedback->id,
                    'feedback'
                );
            } catch (\Throwable $e) {
                Log::error('Shida ya Notification kwenye FeedbackController: ' . $e->getMessage());
            }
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
            'responded_by'   => 'required',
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
            'feedback' => $feedback,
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
        return response()->json([
            'success' => true,
            'stats'   => [
                'total'    => Feedback::count(),
                'pending'  => Feedback::where('status', 'pending')->count(),
                'reviewed' => Feedback::where('status', 'reviewed')->count(),
                'resolved' => Feedback::where('status', 'resolved')->count(),
                'issues'   => Feedback::where('category', 'issue')->count(),
            ],
        ], 200);
    }
}
