<?php

use App\Http\Controllers\Admin;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\NewPasswordController;
use App\Http\Controllers\Auth\PasswordResetLinkController;
use App\Http\Controllers\LocaleController;
use App\Http\Controllers\Portal;
use Illuminate\Support\Facades\Route;

Route::redirect('/', '/portal');
Route::post('/locale', LocaleController::class)->name('locale');

// No public registration: administrators create investor accounts.
Route::middleware('guest')->group(function () {
    Route::get('/login', [LoginController::class, 'create'])->name('login');
    Route::post('/login', [LoginController::class, 'store']);
    Route::get('/forgot-password', [PasswordResetLinkController::class, 'create'])->name('password.request');
    Route::post('/forgot-password', [PasswordResetLinkController::class, 'store'])->middleware('throttle:6,1')->name('password.email');
    Route::get('/reset-password/{token}', [NewPasswordController::class, 'create'])->name('password.reset');
    Route::post('/reset-password', [NewPasswordController::class, 'store'])->middleware('throttle:6,1')->name('password.store');
});

Route::post('/logout', [LoginController::class, 'destroy'])->middleware('auth')->name('logout');

// Investor portal. Every query is scoped to auth()->user(); no route takes a user or plan id.
Route::middleware(['auth', 'role:investor'])->prefix('portal')->name('portal.')->group(function () {
    Route::get('/', Portal\DashboardController::class)->name('dashboard');
    Route::get('/plan', [Portal\PlanController::class, 'edit'])->name('plan.edit');
    Route::put('/plan', [Portal\PlanController::class, 'update'])->name('plan.update');
    Route::get('/projects', [Portal\ProjectController::class, 'index'])->name('projects.index');
    Route::get('/projects/{project}', [Portal\ProjectController::class, 'show'])->name('projects.show');
    Route::get('/analytics', Portal\AnalyticsController::class)->name('analytics');
    Route::get('/profile', [Portal\ProfileController::class, 'edit'])->name('profile.edit');
    Route::put('/profile', [Portal\ProfileController::class, 'update'])->name('profile.update');
    Route::put('/profile/password', [Portal\ProfileController::class, 'password'])->middleware('throttle:6,1')->name('profile.password');

    // REM Помошник: the model runs on the server with tools scoped to the signed-in investor.
    Route::get('/assistant', [Portal\AssistantController::class, 'index'])->name('assistant.index');
    Route::post('/assistant', [Portal\AssistantController::class, 'store'])->middleware('throttle:20,1')->name('assistant.store');
    Route::delete('/assistant', [Portal\AssistantController::class, 'destroy'])->name('assistant.destroy');
});

// REM administration. Every write is validated by a FormRequest and written to the audit log.
Route::middleware(['auth', 'role:admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', Admin\OverviewController::class)->name('overview');

    Route::get('/plans', [Admin\PlanController::class, 'index'])->name('plans.index');
    Route::get('/plans/{plan}', [Admin\PlanController::class, 'show'])->name('plans.show');
    Route::put('/plans/{plan}/review', [Admin\PlanController::class, 'review'])->name('plans.review');

    Route::resource('investors', Admin\InvestorController::class)->except(['show', 'destroy'])->parameters(['investors' => 'investor']);
    Route::patch('/investors/{investor}/toggle', [Admin\InvestorController::class, 'toggle'])->name('investors.toggle');

    Route::resource('categories', Admin\CategoryController::class)->except('show');
    Route::resource('projects', Admin\ProjectController::class)->except('show');
    Route::resource('projects.updates', Admin\ProjectUpdateController::class)->except(['index', 'show'])->scoped();

    Route::get('/audit-log', [Admin\AuditLogController::class, 'index'])->name('audit.index');
});
