<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Kutengeneza Admin
        User::factory()->create([
            'name' => 'System Admin',
            'email' => 'admin@gmail.com',
            'password' => Hash::make('admin123'),
            'role' => 'admin',
        ]);

        // Kutengeneza Coordinator
        User::factory()->create([
            'name' => 'Health Coordinator',
            'email' => 'coord@atc.ac.tz',
            'password' => Hash::make('password123'),
            'role' => 'healthcoordinator',
        ]);
    }
}
