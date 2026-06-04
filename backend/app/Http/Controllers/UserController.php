<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class UserController extends Controller
{
    // 1. Leta watumiaji wote kwenye React Table bila kutafuta relationship ya facilities iliyofeli
    public function index(Request $request)
    {
        // Ondoa filter kwanza ili tuone kama data inatoka
        $users = User::all();

        // Rudisha data kama kawaida
        return response()->json($users, 200);
    }

    // 2. Kazi ya ku-add mtumiaji mpya kutoka kwenye fomu
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8',
            'role' => 'required|string|in:coordinator,medical_officer',
            'phone' => 'nullable|string|max:20',
            'facility' => 'nullable|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => 'Uhakiki umefeli. Kagua taarifa ulizojaza.',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $user = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'password' => Hash::make($request->password),
                'role' => $request->role,
                'phone' => $request->phone,
                'facility' => $request->role === 'medical_officer' ? $request->facility : '—',
                'status' => 'active',
            ]);

            return response()->json([
                'status' => 'success',
                'message' => 'Mtumiaji amesajiliwa kikamilifu kwenye Database!',
                'user' => $user
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Imeshindwa kusave kwenye database: ' . $e->getMessage()
            ], 500);
        }
    }

    // 3. Kazi ya kubadilisha hali ya mtumiaji (Active / Inactive)
    public function toggleStatus(Request $request, $id)
    {
        $request->validate(['status' => 'required|in:active,inactive']);

        $user = User::findOrFail($id);
        $user->status = $request->status;
        $user->save();

        return response()->json(['message' => 'Hali ya mtumiaji imesasishwa kikamilifu!']);
    }

    // 4. Kazi ya kumfuta mtumiaji kabisa
    public function destroy($id)
    {
        $user = User::findOrFail($id);
        $user->delete();
        return response()->json(['message' => 'Mtumiaji amefutwa rasmi kutoka kwenye mfumo.']);
    }
}
