<?php

use App\Http\Controllers\LocaleController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::redirect('/', '/portal');
Route::post('/locale', LocaleController::class)->name('locale');

Route::get('/portal', fn () => Inertia::render('Portal/Dashboard'))->name('portal.dashboard');
