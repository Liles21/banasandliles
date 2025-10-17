<?php
require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;

$email = 'jeevy@gmail.com';
$user = User::where('email', $email)->first();
if (!$user) {
    echo "USER_NOT_FOUND\n";
    exit(1);
}

echo "email={$user->email}\npassword_hash={$user->password}\n";
