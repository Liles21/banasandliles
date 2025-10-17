<?php
require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;

$email = 'admin@school.test';
$name = 'Dev Admin';
$password = 'password123';

$user = User::updateOrCreate(
    ['email' => $email],
    ['name' => $name, 'password' => bcrypt($password)]
);

echo "Created/Updated user: id={$user->id} email={$user->email} name={$user->name}\n";
echo "Password: {$password}\n";
