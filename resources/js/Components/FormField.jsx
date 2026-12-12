import { useId } from 'react';

/** Label + control + error, wired with ids so screen readers announce the error with the field. */
export default function FormField({ label, error, hint, children, className = '' }) {
    const id = useId();
    const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined;

    return (
        <div className={className}>
            <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-navy-900">
                {label}
            </label>
            {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy })}
            {hint && (
                <p id={`${id}-hint`} className="mt-1 text-xs text-navy-600">
                    {hint}
                </p>
            )}
            {error && (
                <p id={`${id}-error`} className="mt-1 text-sm text-loss-600">
                    {error}
                </p>
            )}
        </div>
    );
}
