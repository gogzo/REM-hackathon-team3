/** A section with an optional title row. Hierarchy comes from lines and space, not shadows. */
export default function Card({ as: Tag = 'section', title, action, className = '', children, plain = false, ...rest }) {
    return (
        <Tag className={`${plain ? '' : 'border border-line bg-surface p-5 sm:p-6'} ${className}`} {...rest}>
            {(title || action) && (
                <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    {title && <h2 className="text-[19px] font-medium tracking-[-0.01em] text-ink">{title}</h2>}
                    {action}
                </div>
            )}
            {children}
        </Tag>
    );
}
