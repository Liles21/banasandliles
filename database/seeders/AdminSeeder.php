<?php
namespace Database\Seeders;
use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AdminSeeder extends Seeder
{
    public function run()
    {
        $email = env('ADMIN_EMAIL', 'admin@example.com');
        $name = env('ADMIN_NAME', 'Admin');
        $password = env('ADMIN_PASSWORD');

        // If no ADMIN_PASSWORD is set, generate a secure random password and show it in the console when seeding
        if (empty($password)) {
            $password = Str::random(12);
            if ($this->command) {
                $this->command->info("Generated admin password: {$password}");
            }
        }

        User::updateOrCreate(
            ['email' => $email],
            [
                'name' => $name,
                'password' => Hash::make($password), // hashed password
                'role' => 'admin'
            ]
        );
    }
}
