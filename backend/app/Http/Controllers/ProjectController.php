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
    // ── 1. GET ALL PROJECTS (Admin, Coordinator, Medical Officer) ──
    public function index(Request $request)
    {
        // Tumejumuisha 'funder' ili meza ya funders isomewe hapa otomatiki
        $query = HealthProject::with(['facility', 'coordinator', 'createdBy', 'budget', 'funder']);

        // Filters
        if ($request->has('status') && $request->status !== '') {
            $query->where('status', $request->status);
        }

        if ($request->has('ward') && $request->ward !== '') {
            $query->where('ward', $request->ward);
        }

        if ($request->has('type') && $request->type !== '') {
            $query->where('project_type', $request->type);
        }

        if ($request->has('facility_id') && $request->facility_id !== '') {
            $query->where('facility_id', $request->facility_id);
        }

        // Search ya maneno
        if ($request->has('search') && $request->search !== '') {
            $query->where(function ($q) use ($request) {
                $q->where('project_name', 'like', '%' . $request->search . '%')
                    ->orWhere('ward', 'like', '%' . $request->search . '%')
                    ->orWhere('description', 'like', '%' . $request->search . '%');
            });
        }

        // Kama anayeomba ni coordinator — aone miradi yake tu
        if ($request->user()->role === 'coordinator') {
            $query->where('coordinator_id', $request->user()->id);
        }

        // Kama ni medical officer — aone miradi ya kituo chake tu
        if ($request->user()->role === 'medical_officer') {
            $query->where('facility_id', $request->user()->facility_id);
        }

        $projects = $query->orderBy('created_at', 'desc')->get();

        // Kuchunguza kama mradi umepitiza muda (Overdue)
        foreach ($projects as $project) {
            $project->checkOverdue();
        }

        return response()->json([
            'success'  => true,
            'projects' => $projects,
            'total'    => $projects->count(),
        ], 200);
    }

    // ── 2. GET PUBLIC PROJECTS (Wananchi wa kawaida - No Auth) ──
    public function publicIndex(Request $request)
    {
        $query = HealthProject::with(['facility', 'coordinator', 'funder'])
            ->select(
                'id', 'project_name', 'project_type', 'facility_id',
                'coordinator_id', 'funder_id', 'ward', 'description',
                'funding_source', 'start_date', 'end_date', 'budget',
                'progress', 'status'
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

    // ── 3. GET SINGLE PROJECT (Mradi mmoja kwa ID) ──
    public function show($id)
    {
        $project = HealthProject::with([
            'facility',
            'coordinator',
            'createdBy',
            'budget',
            'updates.updatedBy', // Hapa tunavuta pia updates zake zote na aliyeweka
            'feedback',
            'funder',
        ])->findOrFail($id);

        return response()->json([
            'success' => true,
            'project' => $project,
        ], 200);
    }

    // ── 4. CREATE PROJECT (Kutengeneza mradi mpya - Admin) ──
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
            'status'         => 'required|string|in:planned,ongoing,completed,overdue',
            'description'    => 'nullable|string',
            'funding_source' => 'nullable|string|max:200',
            'coordinator_id' => 'nullable|exists:users,id',
            'funder_id'      => 'nullable|exists:funders,id', // Validating funder ID
            'progress'       => 'nullable|integer|min:0|max:100',
        ]);

        $project = HealthProject::create([
            'project_name'   => $request->project_name,
            'project_type'   => $request->project_type,
            'facility_id'    => $request->facility_id,
            'ward'           => $request->ward,
            'description'    => $request->description,
            'funding_source' => $request->funding_source,
            'funder_id'      => $request->funder_id, // Kusave ID ya funder aliyetumwa
            'start_date'     => $request->start_date,
            'end_date'       => $request->end_date,
            'budget'         => $request->budget,
            'progress'       => $request->progress ?? 0,
            'status'         => $request->status,
            'coordinator_id' => $request->coordinator_id,
            'created_by'     => $request->user()->id,
        ]);

        // Kutengeneza na Kujaza bajeti ya mradi huu otomatiki
        Budget::create([
            'project_id'       => $project->id,
            'allocated_amount' => $request->budget,
            'spent_amount'     => 0,
        ]);

        // Tuma taarifa (Notification) kwa Coordinator aliyetajwa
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
            'project' => $project->load(['facility', 'coordinator', 'budget', 'funder']),
        ], 201);
    }

    // ── 5. UPDATE PROJECT (Kuhariri mradi mzima) ──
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
            'status'         => 'sometimes|required|string|in:planned,ongoing,completed,overdue',
            'description'    => 'nullable|string',
            'funding_source' => 'nullable|string|max:200',
            'coordinator_id' => 'nullable|exists:users,id',
            'funder_id'      => 'nullable|exists:funders,id',
            'progress'       => 'nullable|integer|min:0|max:100',
        ]);

        $oldCoordinatorId = $project->coordinator_id;

        $project->update($request->only([
            'project_name', 'project_type', 'facility_id', 'ward',
            'description', 'funding_source', 'funder_id', 'start_date',
            'end_date', 'budget', 'progress', 'status', 'coordinator_id',
        ]));

        // Kama bajeti mpya imetumwa kwenye ku-update mradi
        if ($request->has('budget')) {
            $budgetRecord = Budget::where('project_id', $project->id)->first();
            if ($budgetRecord) {
                $budgetRecord->update(['allocated_amount' => $request->budget]);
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
            'project' => $project->load(['facility', 'coordinator', 'budget', 'funder']),
        ], 200);
    }

    // ── 6. DELETE PROJECT (Kufuta mradi) ──
    public function destroy($id)
    {
        $project = HealthProject::findOrFail($id);
        $project->delete();

        return response()->json([
            'success' => true,
            'message' => 'Project deleted successfully.',
        ], 200);
    }

    // ── 7. PUBLIC STATS (Takwimu za Wananchi) ──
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

    // ── 8. DASHBOARD STATS (Takwimu za Ndani ya Mfumo) ──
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
                'total'        => $projects->count(),
                'planned'      => $projects->where('status', 'planned')->count(),
                'ongoing'      => $projects->where('status', 'ongoing')->count(),
                'completed'    => $projects->where('status', 'completed')->count(),
                'overdue'      => $projects->where('status', 'overdue')->count(),
                'total_budget' => $projects->sum('budget'),
            ],
        ], 200);
    }
}
