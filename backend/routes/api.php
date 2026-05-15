<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\FacilityController;
use App\Http\Controllers\Api\FacilityNeedController;
use App\Http\Controllers\Api\FeedbackController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\ProjectUpdateController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

// ============================================================
// PUBLIC ROUTES (No Authentication Required)
// ============================================================

// Authentication
Route::post('/auth/login', [AuthController::class, 'login']);

// Public Projects (Citizens can view)
Route::get('/projects/public', [ProjectController::class, 'publicIndex']);

// Public Feedback Submit (Citizens can submit)
Route::post('/feedback', [FeedbackController::class, 'store']);

// ============================================================
// PROTECTED ROUTES (Authentication Required)
// ============================================================

Route::middleware('auth:sanctum')->group(function () {

    // ── AUTH ──────────────────────────────────────────
    Route::post('/auth/logout',          [AuthController::class, 'logout']);
    Route::get('/auth/me',               [AuthController::class, 'me']);
    Route::post('/auth/change-password', [AuthController::class, 'changePassword']);

    // ── PROJECTS ──────────────────────────────────────
    Route::get('/projects/stats',        [ProjectController::class, 'stats']);
    Route::apiResource('/projects',      ProjectController::class);

    // ── PROJECT UPDATES ──────────────────────────────
    Route::get('/projects/{projectId}/updates', [ProjectUpdateController::class, 'index']);
    Route::post('/project-updates',             [ProjectUpdateController::class, 'store']);
    Route::get('/project-updates/my',           [ProjectUpdateController::class, 'myUpdates']);
    Route::delete('/project-updates/{id}',      [ProjectUpdateController::class, 'destroy']);

    // ── USERS ─────────────────────────────────────────
    Route::put('/users/{id}/toggle-status', [UserController::class, 'toggleStatus']);
    Route::apiResource('/users',            UserController::class);

    // ── FACILITIES ────────────────────────────────────
    Route::apiResource('/facilities', FacilityController::class);

    // ── FEEDBACK ──────────────────────────────────────
    Route::get('/feedback/stats',           [FeedbackController::class, 'stats']);
    Route::put('/feedback/{id}/respond',    [FeedbackController::class, 'respond']);
    Route::get('/feedback',                 [FeedbackController::class, 'index']);
    Route::get('/feedback/{id}',            [FeedbackController::class, 'show']);
    Route::delete('/feedback/{id}',         [FeedbackController::class, 'destroy']);

    // ── FACILITY NEEDS ────────────────────────────────
    Route::put('/facility-needs/{id}/respond', [FacilityNeedController::class, 'respond']);
    Route::apiResource('/facility-needs',      FacilityNeedController::class);

    // ── NOTIFICATIONS ─────────────────────────────────
    Route::get('/notifications',                    [NotificationController::class, 'index']);
    Route::put('/notifications/{id}/read',          [NotificationController::class, 'markRead']);
    Route::post('/notifications/mark-all-read',     [NotificationController::class, 'markAllRead']);
    Route::delete('/notifications/clear-all',       [NotificationController::class, 'clearAll']);
    Route::delete('/notifications/{id}',            [NotificationController::class, 'destroy']);
});
