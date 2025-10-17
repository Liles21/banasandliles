<?php
require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\DB;
use App\Models\User;

echo "DB default connection: " . config('database.default') . PHP_EOL;
echo "DB database: " . config('database.connections.' . config('database.default') . '.database') . PHP_EOL;

try {
    $tables = DB::select('SHOW TABLES');
    echo "Tables count: " . count($tables) . PHP_EOL;
} catch (\Exception $e) {
    echo "DB query failed: " . $e->getMessage() . PHP_EOL;
}

try {
    echo "Users count: " . User::count() . PHP_EOL;
} catch (\Exception $e) {
    echo "User query failed: " . $e->getMessage() . PHP_EOL;
}
