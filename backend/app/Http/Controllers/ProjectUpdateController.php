<?php

namespace App\Http\Controllers;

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
    // ✨ IMEREKEBISHWA: Kuondoa mgongano wa string kwenye ubadilishaji wa bajeti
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

        // Tunapakia mradi pekee bila kuitisha eager loading ya budget ili kuzuia mgongano wa string
        $project = HealthProject::findOrFail($request->project_id);

        // Validate progress is not less than current
        if ($request->progress_percentage < $project->progress) {
            return response()->json([
                'success' => false,
                'message' => "Progress cannot be less than current progress ({$project->progress}%).",
            ], 400);
        }

        // Create update record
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

        // Update project progress and status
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

        // ── 🛠 MAREKEBISHO YA BUDGET YALIYONYOOSHWA HAPA ──
        $inputBudget = $request->has('budget_used') ? floatval($request->budget_used) : 0;

        // Badala ya kutumia $project->budget ambayo inaleta mgongano wa string (kwasababu ya jina la column kufanana na relation),
        // Tunatafuta rekodi moja kwa moja kwenye table ya budgets kwa kutumia project_id
        $budget = Budget::where('project_id', $project->id)->first();

        if ($budget) {
            // Kama $budget iliyopatikana ni Object thabiti ya Eloquent
            if (is_object($budget)) {
                $newSpentAmount = floatval($budget->spent_amount) + $inputBudget;
                $budget->update([
                    'spent_amount' => $newSpentAmount
                ]);
            } else {
                // Hali ya dharura: Kama database inairudisha kama string/json kutokana na casting ya ajabu
                $budgetData = is_string($budget) ? json_decode($budget, true) : $budget;
                $currentSpent = isset($budgetData['spent_amount']) ? floatval($budgetData['spent_amount']) : 0;

                Budget::where('project_id', $project->id)->update([
                    'spent_amount' => $currentSpent + $inputBudget
                ]);
            }
        } else {
            // Kama mradi ulikua hauna kabisa rekodi kwenye table ya budgets, tunatengeneza mpya
            // Tunahakikisha tunasoma kwa usalama kiwango kilichotengwa (allocated_amount)
            $allocated = 0;
            if (isset($project->budget)) {
                $allocated = is_object($project->budget) ? ($project->budget->allocated_amount ?? 0) : floatval($project->budget);
            }

            Budget::create([
                'project_id'       => $project->id,
                'allocated_amount' => $allocated > 0 ? $allocated : 0,
                'spent_amount'     => $inputBudget,
            ]);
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
            // Hapa tunapakia upya data zote pamoja na budget ili React iisome mara moja bila makosa
            'project' => $project->fresh()->load(['facility', 'coordinator', 'budget']),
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
