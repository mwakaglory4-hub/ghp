<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\FacilityController;
use App\Http\Controllers\FacilityNeedController;
use App\Http\Controllers\FeedbackController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\ProjectUpdateController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\FunderController;
use App\Http\Controllers\FundingSourceController;
use Illuminate\Support\Facades\Route;

// ============================================================
// PUBLIC ROUTES (No Authentication Required - For Home Portal)
// ============================================================

// Authentication
Route::post('/auth/login', [AuthController::class, 'login']);

// Funder Login & Portal (No auth needed for login)
Route::post('/funders/login', [FunderController::class, 'login']);
Route::get('/funders/{funderId}/projects', [FunderController::class, 'getProjects']);
Route::get('/funders/list', [FunderController::class, 'publicIndex']); // Get list of all funders for admin

// Public Projects & Stats (Citizens can view on Home Portal)
Route::get('/projects/public', [ProjectController::class, 'publicIndex']);
Route::get('/projects/stats/public', [ProjectController::class, 'publicStats']); // Imetolewa kwenye ulinzi na kubadilishwa jina kidogo isigongane

// Public Feedback Submit (Citizens can submit from Home Portal)
Route::post('/feedback/public', [FeedbackController::class, 'adduser']); // Imepewa jina la kipekee kuzuia mgongano


// ============================================================
// PROTECTED ROUTES (Authentication Required)
// ============================================================

Route::middleware('auth:sanctum')->group(function () {

    // ── AUTH ──────────────────────────────────────────
    Route::post('/auth/logout',          [AuthController::class, 'logout']);
    Route::get('/auth/me',               [AuthController::class, 'me']);
    Route::post('/auth/change-password', [AuthController::class, 'changePassword']);

    // ── PROJECTS ──────────────────────────────────────
    Route::get('/projects/stats',        [ProjectController::class, 'stats']); // Hii ni stats za ndani (Admin/Staff)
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

    // ── FUNDERS — Management (Admin only, auth required) ──
    // ── ROUTES ZA WAZI (PUBLIC) ──
    // Njia ya kuona majina ya wafadhili tu
    Route::get('/public/funders', [FunderController::class, 'publicIndex']);
    // Njia ya kuhakiki PIN ya mradi
    Route::post('/funders/verify-pin', [FunderController::class, 'verifyPin']);

    // ── ROUTES ZA ADMIN (Hapa unaweza kuziweka ndani ya Middleware ya Admin kama unayo) ──
    Route::apiResource('/admin/funders', FunderController::class);

    

    // ── FEEDBACK (Authenticated Users / Admins) ───────
    Route::post('/feedback',             [FeedbackController::class, 'store']); // Hii ni ya ndani ya mfumo
    Route::get('/feedback/stats',        [FeedbackController::class, 'stats']);
    Route::put('/feedback/{id}/respond', [FeedbackController::class, 'respond']);
    Route::get('/feedback',              [FeedbackController::class, 'index']);
    Route::get('/feedback/{id}',         [FeedbackController::class, 'show']);
    Route::delete('/feedback/{id}',      [FeedbackController::class, 'destroy']);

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
