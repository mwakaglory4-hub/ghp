<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController; // Hakikisha huu mstari upo!

// 1. Njia ya Login (Haina ulinzi ili kila mtu apate nafasi ya kuingia)
Route::post('/login', [AuthController::class, 'login']);

// 2. Njia zinazohitaji ulinzi (Middleware)
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/add-user', [AuthController::class, 'addUser']);

    Route::get('/projects', [ProjectController::class, 'index']);
    Route::post('/projects', [ProjectController::class, 'store']);


    // Njia ya Admin kuongeza watumiaji wengine
    Route::post('/add-user', [AuthController::class, 'addUser']);

    // Njia ya Logout
    Route::post('/logout', [AuthController::class, 'logout']);

    // Njia ya kupata taarifa za user aliyelogin
    Route::get('/users', [AuthController::class, 'index']);
}
);

Route::get('/public-projects', [ProjectController::class, 'publicProjects']);
