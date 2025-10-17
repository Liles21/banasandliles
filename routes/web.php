<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| contains the "web" middleware group. Now create something great!
|
*/

// Redirect root to the SPA login route so users see the login page first
Route::get('/', function () {
    return redirect('/login');
});

// Catch-all route to support client-side routing in the React SPA
Route::get('/{any}', function () {
    return view('app');
})->where('any', '.*');
