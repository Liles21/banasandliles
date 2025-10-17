<?php
// One-off script to reset a user's password. Development use only.
require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;

$email = 'jeevy@gmail.com';
$new = 'password123';

$user = User::where('email', $email)->first();
if (!$user) {
    echo "User not found: $email\n";
    exit(1);
}

$user->password = bcrypt($new);
$user->save();

echo "Password for {$email} reset to '{$new}'.\n";
echo "Please remove scripts/reset_password.php after use.\n";
