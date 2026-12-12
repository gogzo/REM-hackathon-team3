export default function EmptyState({ icon: Icon, title, text, action, className = '' }) {
    return (
        <div className={`flex flex-col items-center rounded-2xl border border-dashed border-ivory-200 bg-white px-6 py-10 text-center ${className}`}>
            {Icon && (
                <span className="flex size-12 items-center justify-center rounded-full bg-ivory-100 text-champagne-700">
                    <Icon className="size-6" aria-hidden="true" />
                </span>
            )}
            <h2 className="mt-4 font-display text-xl font-semibold text-navy-900">{title}</h2>
            {text && <p className="mt-1 max-w-sm text-sm text-navy-600">{text}</p>}
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}
