import { Briefcase, Building2, Hammer, House, Landmark, Sofa, TrendingUp, Warehouse } from 'lucide-react';

/** Same names as App\Enums\CategoryIcon. */
export const ICONS = {
    house: House,
    hammer: Hammer,
    'trending-up': TrendingUp,
    briefcase: Briefcase,
    'building-2': Building2,
    sofa: Sofa,
    landmark: Landmark,
    warehouse: Warehouse,
};

export default function CategoryIcon({ name, className = 'size-5' }) {
    const Icon = ICONS[name] ?? House;
    return <Icon className={className} aria-hidden="true" />;
}
