<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\StockMovementController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\DashboardController;

// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index']);

    // Products
    Route::get('/products', [ProductController::class, 'index']);
    Route::get('/products/{product}', [ProductController::class, 'show']);
    Route::get('/products/alerts/all', [ProductController::class, 'alerts']);

    // Categories
    Route::get('/categories', [CategoryController::class, 'index']);

    // Stock Movements
    Route::get('/stock-movements', [StockMovementController::class, 'index']);

    // Reports
    Route::get('/reports/inventory', [ReportController::class, 'inventory']);
    Route::get('/reports/sales', [ReportController::class, 'sales']);
    Route::get('/reports/movements', [ReportController::class, 'movements']);

    // Admin only routes
    Route::middleware('admin')->group(function () {
        // Products (write operations)
        Route::post('/products', [ProductController::class, 'store']);
        Route::put('/products/{product}', [ProductController::class, 'update']);
        Route::delete('/products/{product}', [ProductController::class, 'destroy']);

        // Categories (write operations)
        Route::post('/categories', [CategoryController::class, 'store']);
        Route::put('/categories/{category}', [CategoryController::class, 'update']);
        Route::delete('/categories/{category}', [CategoryController::class, 'destroy']);

        // Stock Movements (write operations)
        Route::post('/stock-movements', [StockMovementController::class, 'store']);

        // Media
        Route::post('/products/{product}/media', [MediaController::class, 'upload']);
        Route::delete('/media/{media}', [MediaController::class, 'destroy']);
        Route::post('/media/{media}/set-primary', [MediaController::class, 'setPrimary']);

        Route::middleware('auth:sanctum')->group(function () {
    Route::get('/products', [ProductController::class, 'index']);
    Route::post('/products', [ProductController::class, 'store']);
    Route::put('/products/{id}', [ProductController::class, 'update']);
    Route::delete('/products/{id}', [ProductController::class, 'destroy']);
});
    });
});