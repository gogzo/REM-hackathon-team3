<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public const CATEGORIES = [
        ['rental', 'Купување имоти за издавање и продажба', 'Buying property to rent and resell', 'Недвижности', 'Real estate', 18.4, 'house'],
        ['renovation', 'Купување за реновирање', 'Buying to renovate', 'Реновирање', 'Renovation', 28.6, 'hammer'],
        ['stocks', 'Акции', 'Stocks', 'Акции', 'Stocks', 11.2, 'trending-up'],
        ['business', 'Бизниси', 'Businesses', 'Бизниси', 'Businesses', 22.1, 'briefcase'],
        ['construction', 'Градење', 'Construction', 'Градење', 'Construction', 31.5, 'building-2'],
        ['furnishing', 'Опремување станови и издавање', 'Furnishing apartments to rent', 'Опремување', 'Furnishing', 24.8, 'sofa'],
    ];

    public function run(): void
    {
        foreach (self::CATEGORIES as $i => [$slug, $nameMk, $nameEn, $shortMk, $shortEn, $return, $icon]) {
            Category::updateOrCreate(['slug' => $slug], [
                'name_mk' => $nameMk,
                'name_en' => $nameEn,
                'short_mk' => $shortMk,
                'short_en' => $shortEn,
                'historical_return' => $return,
                'icon' => $icon,
                'sort_order' => ($i + 1) * 10,
                'is_active' => true,
            ]);
        }
    }
}
