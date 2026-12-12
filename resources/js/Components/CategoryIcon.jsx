import { ArmchairIcon, BankIcon, BriefcaseIcon, BuildingsIcon, ChartLineUpIcon, HammerIcon, HouseIcon, WarehouseIcon } from '@phosphor-icons/react';

/** Same names as App\Enums\CategoryIcon (kept from the previous icon set), drawn with Phosphor. */
export const ICONS = {
    house: HouseIcon,
    hammer: HammerIcon,
    'trending-up': ChartLineUpIcon,
    briefcase: BriefcaseIcon,
    'building-2': BuildingsIcon,
    sofa: ArmchairIcon,
    landmark: BankIcon,
    warehouse: WarehouseIcon,
};

export default function CategoryIcon({ name, className = '' }) {
    const Icon = ICONS[name] ?? HouseIcon;
    return <Icon className={className} aria-hidden="true" />;
}
