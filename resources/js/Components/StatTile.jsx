import FigureTag from '@/Components/FigureTag';

export default function StatTile({ label, value, tag, positive = false }) {
    return (
        <div className="border-t border-ink pt-3">
            <p className="text-[13px] text-ink-3">{label}</p>
            <p className={`figure mt-1 text-[28px] leading-tight ${positive ? 'text-pos' : 'text-ink'}`}>{value}</p>
            {tag && <FigureTag type={tag} className="mt-2" />}
        </div>
    );
}
