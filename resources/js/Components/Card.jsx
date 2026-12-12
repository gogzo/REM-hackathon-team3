export default function Card({ as: Tag = 'section', title, action, className = '', children, ...rest }) {
    return (
        <Tag className={`rounded-2xl border border-ivory-200 bg-white p-5 sm:p-6 ${className}`} {...rest}>
            {(title || action) && (
                <div className="mb-4 flex items-center justify-between gap-3">
                    {title && <h2 className="font-display text-xl font-semibold text-navy-900">{title}</h2>}
                    {action}
                </div>
            )}
            {children}
        </Tag>
    );
}
