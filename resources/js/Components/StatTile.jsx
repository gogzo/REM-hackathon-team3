import FigureTag from '@/Components/FigureTag';

export default function StatTile({ label, value, tag, positive = false }) {
    return (
        <div className="rounded-2xl border border-ivory-200 bg-white p-4">
            <p className="text-xs text-navy-600">{label}</p>
            <p className={`figure mt-1 text-2xl sm:text-3xl ${positive ? 'text-emerald-700' : 'text-navy-900'}`}>{value}</p>
            {tag && <FigureTag type={tag} className="mt-2" />}
        </div>
    );
}
