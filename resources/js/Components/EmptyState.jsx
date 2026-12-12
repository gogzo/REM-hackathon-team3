export default function EmptyState({ icon: Icon, title, text, action, className = '' }) {
    return (
        <div className={`flex flex-col items-start gap-1 border border-dashed border-line-2 px-5 py-8 ${className}`}>
            {Icon && <Icon className="mb-2 text-[28px] text-ink-3" aria-hidden="true" />}
            <h2 className="text-xl font-bold text-ink">{title}</h2>
            {text && <p className="max-w-[46ch] text-base text-ink-2">{text}</p>}
            {action && <div className="mt-4">{action}</div>}
        </div>
    );
}
