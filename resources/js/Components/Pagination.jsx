import { Link } from '@inertiajs/react';
import useT from '@/hooks/useT';

/** Prev / next for a Laravel paginator (resource collection "meta" + "links"). */
export default function Pagination({ meta, links }) {
    const { t } = useT();
    if (!meta || meta.last_page <= 1) return null;

    return (
        <nav aria-label={t('common.pagination')} className="mt-6 flex items-center justify-between gap-3 text-sm">
            <p className="text-ink-2">{t('common.page_of', { page: meta.current_page, last: meta.last_page, total: meta.total })}</p>
            <div className="flex gap-2">
                {links.prev ? (
                    <Link prefetch href={links.prev} preserveScroll className="btn-secondary min-h-10 px-4">
                        {t('common.previous')}
                    </Link>
                ) : null}
                {links.next ? (
                    <Link prefetch href={links.next} preserveScroll className="btn-secondary min-h-10 px-4">
                        {t('common.next')}
                    </Link>
                ) : null}
            </div>
        </nav>
    );
}
