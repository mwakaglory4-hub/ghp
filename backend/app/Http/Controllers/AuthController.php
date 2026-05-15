<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth; // Ongeza hii kwa ajili ya Login

class AuthController extends Controller
{
    // 1. Function ya Login (Kwa ajili ya watumiaji wote)
    public function login(Request $request)
    {
        $fields = $request->validate([
            'email' => 'required|string',
            'password' => 'required|string'
        ]);

        $user = User::where('email', $fields['email'])->first();

        if (!$user || !Hash::check($fields['password'], $user->password)) {
            return response(['message' => 'Email au Password si sahihi'], 401);
        }

        $token = $user->createToken('myapptoken')->plainTextToken;

        return response([
            'user' => $user,
            'access_token' => $token
        ], 200);
    }

    // 2. Function ya Admin kuongeza User mpya
    public function addUser(Request $request)
    {
        $fields = $request->validate([
            'name' => 'required|string',
            'email' => 'required|string|unique:users,email',
            'password' => 'required|string',
            'role' => 'required|string'
        ]);

        $user = User::create([
            'name' => $fields['name'],
            'email' => $fields['email'],
            'password' => Hash::make($fields['password']),
            'role' => $fields['role']
        ]);

        return response([
            'message' => 'Mtumiaji ameongezwa kikamilifu!',
            'user' => $user
        ], 201);
    }

    // 2.5 Function ya kuvuta orodha ya watumiaji wote (Iongeze hapa)
    public function index()
    {
        // Hapa tunachukua watumiaji wote na kuwatuma React kama JSON
        return response()->json(User::all(), 200);
    }

    // 3. Function ya Logout
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response(['message' => 'Umetoka kwenye mfumo']);
    }
}
