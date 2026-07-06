<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Budget;
use App\Models\HealthProject;
use App\Models\ProjectUpdate;
use Illuminate\Http\Request;

class ProjectUpdateController extends Controller
{
    // ── 1. KUONGEZA UPDATE MPYA (Inakata pia kiasi cha fedha kwenye Budget) ──
    public function store(Request $request)
    {
        $request->validate([
            'project_id'          => 'required|exists:health_projects,id',
            'progress_percentage' => 'required|integer|min:0|max:100',
            'update_description'  => 'required|string',
            'challenges'          => 'nullable|string',
            'budget_used'         => 'required|numeric|min:0',
            'photo'               => 'nullable|string', // Unaweza kubadili iwe 'image' kama unaupload faili
        ]);

        // Kupata mradi husika unaowekewa update
        $project = HealthProject::findOrFail($request->project_id);

        // 1. Kutengeneza na kusave ile ripoti ya update
        $update = ProjectUpdate::create([
            'project_id'          => $request->project_id,
            'progress_percentage' => $request->progress_percentage,
            'update_description'  => $request->update_description,
            'challenges'          => $request->challenges,
            'photo'               => $request->photo,
            'budget_used'         => $request->budget_used,
            'updated_by'          => $request->user()->id, // Id ya aliyelogi (Coordinator)
            'update_date'         => now(),
        ]);

        // 2. Kusasisha (Update) maendeleo ya mradi wenyewe (Progress na Status)
        $newStatus = $request->progress_percentage == 100 ? 'completed' : 'ongoing';
        $project->update([
            'progress' => $request->progress_percentage,
            'status'   => $newStatus
        ]);

        // 3. KUKATA FEDHA: Kuongeza kiasi kilichotumika kwenye meza ya budgets
        $budget = Budget::where('project_id', $project->id)->first();
        if ($budget) {
            $budget->increment('spent_amount', $request->budget_used);
        }

        return response()->json([
            'success' => true,
            'message' => 'Project update recorded and budget updated successfully.',
            'update'  => $update->load('updatedBy'),
            'project' => $project->load('budget') // Inarudisha mradi ukiwa na hesabu mpya za bajeti
        ], 201);
    }

    // ── 2. KUONA UPDATES ZOTE ZA MRADI MAALUM ──
    public function getProjectUpdates($projectId)
    {
        $updates = ProjectUpdate::with('updatedBy')
            ->where('project_id', $projectId)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'updates' => $updates
        ], 200);
    }

    // ── 3. ILE FUNCTION ILIYOKUWA INAKOSEKANA KWA AJILI YA DASHBOARD ──
    public function myUpdates(Request $request)
    {
        // Inachukua updates zote zilizowekwa na Coordinator aliyelogin sasa hivi
        $updates = ProjectUpdate::with('project') // weka 'project' kama una relationship nayo kwenye Model ya ProjectUpdate
            ->where('updated_by', $request->user()->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'updates' => $updates
        ], 200);
    }
}
