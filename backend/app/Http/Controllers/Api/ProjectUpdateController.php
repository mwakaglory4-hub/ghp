<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Budget;
use App\Models\HealthProject;
use App\Models\Notification;
use App\Models\ProjectUpdate;
use App\Models\User;
use Illuminate\Http\Request;

class ProjectUpdateController extends Controller
{
    // ── GET ALL UPDATES FOR A PROJECT ──
    public function index(Request $request, $projectId)
    {
        $updates = ProjectUpdate::with('updatedBy')
            ->where('project_id', $projectId)
            ->orderBy('update_date', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'updates' => $updates,
            'total'   => $updates->count(),
        ], 200);
    }

    // ── GET ALL UPDATES FOR COORDINATOR (their projects) ──
    public function myUpdates(Request $request)
    {
        $updates = ProjectUpdate::with(['project', 'updatedBy'])
            ->where('updated_by', $request->user()->id)
            ->orderBy('update_date', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'updates' => $updates,
            'total'   => $updates->count(),
        ], 200);
    }

    // ── SUBMIT PROGRESS UPDATE (Coordinator) ──
    public function store(Request $request)
    {
        $request->validate([
            'project_id'          => 'required|exists:health_projects,id',
            'progress_percentage' => 'required|integer|min:0|max:100',
            'update_description'  => 'required|string',
            'challenges'          => 'nullable|string',
            'budget_used'         => 'nullable|numeric|min:0',
            'update_date'         => 'required|date',
            'photo'               => 'nullable|string',
        ]);

        $project = HealthProject::findOrFail($request->project_id);

        // Validate progress is not less than current
        if ($request->progress_percentage < $project->progress) {
            return response()->json([
                'success' => false,
                'message' => "Progress cannot be less than current progress ({$project->progress}%).",
            ], 400);
        }

        // Create update
        $update = ProjectUpdate::create([
            'project_id'          => $request->project_id,
            'progress_percentage' => $request->progress_percentage,
            'update_description'  => $request->update_description,
            'challenges'          => $request->challenges,
            'budget_used'         => $request->budget_used ?? 0,
            'updated_by'          => $request->user()->id,
            'update_date'         => $request->update_date,
            'photo'               => $request->photo,
        ]);

        // Update project progress
        $newStatus = $project->status;
        if ($request->progress_percentage >= 100) {
            $newStatus = 'completed';
        } elseif ($project->status === 'planned') {
            $newStatus = 'ongoing';
        }

        $project->update([
            'progress' => $request->progress_percentage,
            'status'   => $newStatus,
        ]);

        // Update budget spent amount
        if ($request->budget_used) {
            $budget = $project->budget;
            if ($budget) {
                $budget->update(['spent_amount' => $request->budget_used]);
            }
        }

        // Notify admin
        $admin = User::where('is_admin', 1)->first();
        if ($admin) {
            $color = $request->challenges ? 'yellow' : 'green';
            Notification::send(
                $admin->id,
                'Progress Update',
                "{$request->user()->name} submitted a progress update for {$project->project_name} — {$request->progress_percentage}%.",
                'project',
                $color,
                $project->id,
                'project'
            );
        }

        // Alert if project is now overdue
        if ($project->end_date < now() && $request->progress_percentage < 100) {
            if ($admin) {
                Notification::send(
                    $admin->id,
                    'Project Overdue',
                    "{$project->project_name} is overdue. Please take immediate action.",
                    'deadline',
                    'red',
                    $project->id,
                    'project'
                );
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Progress update submitted successfully.',
            'update'  => $update->load('updatedBy'),
            'project' => $project->fresh(),
        ], 201);
    }

    // ── DELETE UPDATE ──
    public function destroy($id)
    {
        $update = ProjectUpdate::findOrFail($id);
        $update->delete();

        return response()->json([
            'success' => true,
            'message' => 'Update deleted successfully.',
        ], 200);
    }
}
