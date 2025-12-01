<?php
namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            [
                'name' => 'E-Liquid',
                'description' => 'Flavored vape juices with various nicotine strengths',
            ],
            [
                'name' => 'Disposable',
                'description' => 'Single-use disposable vape devices',
            ],
            [
                'name' => 'Pod System',
                'description' => 'Refillable pod-based vaping systems',
            ],
            [
                'name' => 'Mod',
                'description' => 'Advanced vaping mods and devices',
            ],
            [
                'name' => 'Coil',
                'description' => 'Replacement coils for various devices',
            ],
            [
                'name' => 'Accessory',
                'description' => 'Vaping accessories including chargers, cases, cotton, and tools',
            ],
        ];

        foreach ($categories as $category) {
            Category::create($category);
        }
    }
}