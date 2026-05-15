<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\HealthProject; // Hakikisha Model yako inaitwa hivi
use Illuminate\Support\Facades\Auth;

class ProjectController extends Controller
{
    // 1. Inaleta miradi kulingana na Role (Admin anaona yote, Coordinator ya kwake)
    public function index(Request $request)
    {
        $user = $request->user();

        if ($user->role === 'admin') {
            return response()->json(HealthProject::all(), 200);
        }

        if ($user->role === 'health_coordinator') {
            return response()->json(HealthProject::where('coordinator_id', $user->id)->get(), 200);
        }

        return response()->json(['message' => 'Huna ruhusa'], 403);
    }

    // 2. Admin anasave mradi mpya
    public function store(Request $request)
    {
        $validated = $request->validate([
            'project_name' => 'required|string',
            'project_type' => 'required|string',
            'ward' => 'required|string',
            'coordinator_id' => 'required|exists:users,id',
            'budget' => 'required|numeric',
            'start_date' => 'required|date',
            'end_date' => 'required|date',
            'status' => 'required|string'
        ]);

        $project = HealthProject::create($validated);

        return response()->json([
            'message' => 'Mradi umesajiliwa!',
            'project' => $project
        ], 201);
    }

    // 3. Inaleta miradi yote kwa ajili ya Wananchi (Haitaji Login)
    public function publicProjects()
    {
        return response()->json(HealthProject::all(), 200);
    }
}
