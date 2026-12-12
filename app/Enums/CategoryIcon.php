<?php

namespace App\Enums;

/** The lucide icons a category may use. The React side maps the same names in Components/CategoryIcon.jsx. */
enum CategoryIcon: string
{
    case House = 'house';
    case Hammer = 'hammer';
    case TrendingUp = 'trending-up';
    case Briefcase = 'briefcase';
    case Building = 'building-2';
    case Sofa = 'sofa';
    case Landmark = 'landmark';
    case Warehouse = 'warehouse';
}
