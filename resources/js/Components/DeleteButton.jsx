import { router } from '@inertiajs/react';
import { useState } from 'react';
import ConfirmDialog from '@/Components/ConfirmDialog';
import useT from '@/hooks/useT';

/** Delete with a confirm step. A refusal from the server (errors.delete) is shown by FormErrorBanner. */
export default function DeleteButton({ url, name, className = 'btn-secondary min-h-9 px-3 text-xs' }) {
    const { t } = useT();
    const [open, setOpen] = useState(false);
    const [processing, setProcessing] = useState(false);

    const confirm = () =>
        router.delete(url, {
            preserveScroll: true,
            onStart: () => setProcessing(true),
            onFinish: () => (setProcessing(false), setOpen(false)),
        });

    return (
        <>
            <button type="button" onClick={() => setOpen(true)} className={className}>
                {t('common.delete')}
                <span className="sr-only">: {name}</span>
            </button>
            <ConfirmDialog
                open={open}
                title={t('admin.delete_title', { name })}
                text={t('admin.delete_text')}
                onCancel={() => setOpen(false)}
                onConfirm={confirm}
                processing={processing}
            />
        </>
    );
}
