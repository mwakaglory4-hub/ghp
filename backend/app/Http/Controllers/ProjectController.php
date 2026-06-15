<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Budget;
use App\Models\HealthProject;
use App\Models\Notification;
use App\Models\User;
use Illuminate\Http\Request;

class ProjectController extends Controller
{
    // ── GET ALL PROJECTS ──
    public function index(Request $request)
    {
        $query = HealthProject::with(['facility', 'coordinator', 'createdBy', 'budget']);

        // Filter by status
        if ($request->has('status') && $request->status !== '') {
            $query->where('status', $request->status);
        }

        // Filter by ward
        if ($request->has('ward') && $request->ward !== '') {
            $query->where('ward', $request->ward);
        }

        // Filter by type
        if ($request->has('type') && $request->type !== '') {
            $query->where('project_type', $request->type);
        }

        // Filter by facility
        if ($request->has('facility_id') && $request->facility_id !== '') {
            $query->where('facility_id', $request->facility_id);
        }

        // Search
        if ($request->has('search') && $request->search !== '') {
            $query->where(function ($q) use ($request) {
                $q->where('project_name', 'like', '%' . $request->search . '%')
                    ->orWhere('ward', 'like', '%' . $request->search . '%')
                    ->orWhere('description', 'like', '%' . $request->search . '%');
            });
        }

        // If coordinator — show only their projects
        if ($request->user()->role === 'coordinator') {
            $query->where('coordinator_id', $request->user()->id);
        }

        // If medical officer — show only their facility projects
        if ($request->user()->role === 'medical_officer') {
            $query->where('facility_id', $request->user()->facility_id);
        }

        $projects = $query->orderBy('created_at', 'desc')->get();

        // Auto check overdue for each project
        foreach ($projects as $project) {
            $project->checkOverdue();
        }

        return response()->json([
            'success'  => true,
            'projects' => $projects,
            'total'    => $projects->count(),
        ], 200);
    }

    // ── GET PUBLIC PROJECTS (No Auth — Citizen) ──
    // ✨ IMEREKEBISHWA: Kuondoa mgongano wa object kwenye budget
    public function publicIndex(Request $request)
    {
        $query = HealthProject::with(['facility', 'coordinator'])
            ->select(
                'id',
                'project_name',
                'project_type',
                'facility_id',
                'coordinator_id',
                'ward',
                'description',
                'funding_source',
                'start_date',
                'end_date',
                'budget', // Namba kutoka kwenye health_projects table
                'progress',
                'status'
            );

        if ($request->has('status') && $request->status !== '') {
            $query->where('status', $request->status);
        }

        if ($request->has('ward') && $request->ward !== '') {
            $query->where('ward', $request->ward);
        }

        if ($request->has('search') && $request->search !== '') {
            $query->where(function ($q) use ($request) {
                $q->where('project_name', 'like', '%' . $request->search . '%')
                    ->orWhere('ward', 'like', '%' . $request->search . '%');
            });
        }

        $projects = $query->orderBy('created_at', 'desc')->get();

        return response()->json([
            'success'  => true,
            'projects' => $projects,
            'total'    => $projects->count(),
        ], 200);
    }

    // ── GET SINGLE PROJECT ──
    public function show($id)
    {
        $project = HealthProject::with([
            'facility',
            'coordinator',
            'createdBy',
            'budget',
            'updates.updatedBy',
            'feedback',
        ])->findOrFail($id);

        return response()->json([
            'success' => true,
            'project' => $project,
        ], 200);
    }

    // ── CREATE PROJECT ──
    public function store(Request $request)
    {
        $request->validate([
            'project_name'   => 'required|string|max:255',
            'project_type'   => 'required|in:construction,equipment,campaign,renovation,other',
            'facility_id'    => 'required|exists:facilities,id',
            'ward'           => 'required|string|max:100',
            'start_date'     => 'required|date',
            'end_date'       => 'required|date|after:start_date',
            'budget'         => 'required|numeric|min:0',
            'status'         => 'required|in:planned,ongoing,completed,overdue',
            'description'    => 'nullable|string',
            'funding_source' => 'nullable|string|max:200',
            'coordinator_id' => 'nullable|exists:users,id',
            'progress'       => 'nullable|integer|min:0|max:100',
        ]);

        $project = HealthProject::create([
            'project_name'   => $request->project_name,
            'project_type'   => $request->project_type,
            'facility_id'    => $request->facility_id,
            'ward'           => $request->ward,
            'description'    => $request->description,
            'funding_source' => $request->funding_source,
            'start_date'     => $request->start_date,
            'end_date'       => $request->end_date,
            'budget'         => $request->budget,
            'progress'       => $request->progress ?? 0,
            'status'         => $request->status,
            'coordinator_id' => $request->coordinator_id,
            'created_by'     => $request->user()->id,
        ]);

        Budget::create([
            'project_id'       => $project->id,
            'allocated_amount' => $request->budget,
            'spent_amount'     => 0,
        ]);

        if ($request->coordinator_id) {
            Notification::send(
                $request->coordinator_id,
                'New Project Assigned',
                "You have been assigned as coordinator for: {$project->project_name}",
                'project',
                'green',
                $project->id,
                'project'
            );
        }

        return response()->json([
            'success' => true,
            'message' => 'Project created successfully.',
            'project' => $project->load(['facility', 'coordinator', 'budget']),
        ], 201);
    }

    // ── UPDATE PROJECT ──
    public function update(Request $request, $id)
    {
        $project = HealthProject::findOrFail($id);

        $request->validate([
            'project_name'   => 'sometimes|required|string|max:255',
            'project_type'   => 'sometimes|required|in:construction,equipment,campaign,renovation,other',
            'facility_id'    => 'sometimes|required|exists:facilities,id',
            'ward'           => 'sometimes|required|string|max:100',
            'start_date'     => 'sometimes|required|date',
            'end_date'       => 'sometimes|required|date|after:start_date',
            'budget'         => 'sometimes|required|numeric|min:0',
            'status'         => 'sometimes|required|in:planned,ongoing,completed,overdue',
            'description'    => 'nullable|string',
            'funding_source' => 'nullable|string|max:200',
            'coordinator_id' => 'nullable|exists:users,id',
            'progress'       => 'nullable|integer|min:0|max:100',
        ]);

        $oldCoordinatorId = $project->coordinator_id;

        $project->update($request->only([
            'project_name',
            'project_type',
            'facility_id',
            'ward',
            'description',
            'funding_source',
            'start_date',
            'end_date',
            'budget',
            'progress',
            'status',
            'coordinator_id',
        ]));

        if ($request->has('budget')) {
            $budget = $project->budget;
            if ($budget) {
                $budget->update(['allocated_amount' => $request->budget]);
            } else {
                Budget::create([
                    'project_id'       => $project->id,
                    'allocated_amount' => $request->budget,
                    'spent_amount'     => 0,
                ]);
            }
        }

        if ($request->coordinator_id && $request->coordinator_id !== $oldCoordinatorId) {
            Notification::send(
                $request->coordinator_id,
                'New Project Assigned',
                "You have been assigned as coordinator for: {$project->project_name}",
                'project',
                'green',
                $project->id,
                'project'
            );
        }

        return response()->json([
            'success' => true,
            'message' => 'Project updated successfully.',
            'project' => $project->load(['facility', 'coordinator', 'budget']),
        ], 200);
    }

    // ── DELETE PROJECT ──
    public function destroy($id)
    {
        $project = HealthProject::findOrFail($id);
        $project->delete();

        return response()->json([
            'success' => true,
            'message' => 'Project deleted successfully.',
        ], 200);
    }

    // ── GET PUBLIC STATS ──
    public function publicStats()
    {
        $projects = HealthProject::all();

        return response()->json([
            'success' => true,
            'stats'   => [
                'total'        => $projects->count(),
                'planned'      => $projects->where('status', 'planned')->count(),
                'ongoing'      => $projects->where('status', 'ongoing')->count(),
                'completed'    => $projects->where('status', 'completed')->count(),
                'overdue'      => $projects->where('status', 'overdue')->count(),
                'total_budget' => $projects->sum('budget'),
            ],
        ], 200);
    }

    // ── GET DASHBOARD STATS ──
    public function stats(Request $request)
    {
        $query = HealthProject::query();

        if ($request->user()->role === 'coordinator') {
            $query->where('coordinator_id', $request->user()->id);
        }

        if ($request->user()->role === 'medical_officer') {
            $query->where('facility_id', $request->user()->facility_id);
        }

        $projects = $query->get();

        return response()->json([
            'success' => true,
            'stats'   => [
                'total'     => $projects->count(),
                'planned'   => $projects->where('status', 'planned')->count(),
                'ongoing'   => $projects->where('status', 'ongoing')->count(),
                'completed' => $projects->where('status', 'completed')->count(),
                'overdue'   => $projects->where('status', 'overdue')->count(),
                'total_budget' => $projects->sum('budget'),
            ],
        ], 200);
    }
}
