<?php
require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;

$users = User::all(['id','name','email','created_at']);
foreach ($users as $u) {
    echo "id={$u->id} name={$u->name} email={$u->email} created_at={$u->created_at}\n";
}
