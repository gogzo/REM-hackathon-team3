import { useEffect, useId, useRef } from 'react';
import useT from '@/hooks/useT';

/** Confirm-before-delete. Uses a native <dialog> (focus trap, Esc to cancel), never window.confirm(). */
export default function ConfirmDialog({ open, title, text, confirmLabel, onConfirm, onCancel, processing = false }) {
    const { t } = useT();
    const ref = useRef(null);
    const titleId = useId();

    useEffect(() => {
        const dialog = ref.current;
        if (!dialog) return;
        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
    }, [open]);

    return (
        <dialog
            ref={ref}
            onCancel={(e) => (e.preventDefault(), onCancel())}
            aria-labelledby={titleId}
            className="m-auto w-[min(92vw,420px)] rounded-2xl border border-ivory-200 bg-white p-6 text-navy-900 shadow-xl backdrop:bg-navy-950/50"
        >
            <h2 id={titleId} className="font-display text-2xl font-semibold">
                {title}
            </h2>
            {text && <p className="mt-2 text-sm text-navy-600">{text}</p>}
            <div className="mt-6 flex justify-end gap-3">
                <button type="button" onClick={onCancel} className="btn-secondary" autoFocus>
                    {t('common.cancel')}
                </button>
                <button type="button" onClick={onConfirm} disabled={processing} className="btn-danger">
                    {confirmLabel ?? t('common.delete')}
                </button>
            </div>
        </dialog>
    );
}
