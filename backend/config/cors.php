<?php

// ============================================================
// FILE 1: config/cors.php
// CORS Configuration for React Frontend
// ============================================================

return [
    'paths'                    => ['api/*', 'sanctum/csrf-cookie'],
    'allowed_methods'          => ['*'],
    'allowed_origins'          => ['http://localhost:5173'],
    'allowed_origins_patterns' => [],
    'allowed_headers'          => ['*'],
    'exposed_headers'          => [],
    'max_age'                  => 0,
    'supports_credentials'     => false,
];

// ============================================================
// FILE 2: app/Http/Kernel.php
// Add Sanctum middleware
// ============================================================
// Inside $middlewareGroups['api'] add:
// \Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful::class,

// ============================================================
// FILE 3: bootstrap/app.php (Laravel 11+)
// ============================================================
// use Illuminate\Foundation\Application;
// use Illuminate\Foundation\Configuration\Exceptions;
// use Illuminate\Foundation\Configuration\Middleware;
//
// return Application::configure(basePath: dirname(__DIR__))
//     ->withRouting(
//         web: __DIR__.'/../routes/web.php',
//         api: __DIR__.'/../routes/api.php',
//         commands: __DIR__.'/../routes/console.php',
//         health: '/up',
//     )
//     ->withMiddleware(function (Middleware $middleware) {
//         $middleware->api(prepend: [
//             \Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful::class,
//         ]);
//         $middleware->alias([
//             'verified' => \Illuminate\Auth\Middleware\EnsureEmailIsVerified::class,
//         ]);
//     })
//     ->withExceptions(function (Exceptions $exceptions) {
//         //
//     })->create();
