import { usePage } from '@inertiajs/react';

/** Page-level errors that do not belong to a field (e.g. "category is in use"). */
export default function FormErrorBanner({ field = 'delete' }) {
    const { errors } = usePage().props;
    if (!errors?.[field]) return null;
    return (
        <p role="alert" className="mb-4 rounded-xl border border-loss-600/30 bg-loss-600/5 p-3 text-sm text-loss-600">
            {errors[field]}
        </p>
    );
}
