import { ArrowLeftIcon } from '@phosphor-icons/react';
import { Link, useForm, usePage } from '@inertiajs/react';
import FormField from '@/Components/FormField';
import GuestLayout from '@/Layouts/GuestLayout';
import useT from '@/hooks/useT';

export default function ForgotPassword() {
    const { t } = useT();
    const { flash } = usePage().props;
    const form = useForm({ email: '' });

    return (
        <GuestLayout title={t('auth.forgot_title')}>
            <h1 className="text-[40px] leading-[1.05] font-light tracking-[-0.035em]">{t('auth.forgot_title')}</h1>
            <p className="mt-3 max-w-[40ch] text-[15px] text-ink-2">{t('auth.forgot_intro')}</p>
            {flash?.status && (
                <p role="status" className="mt-5 border border-line-2 px-3 py-2 text-sm">
                    {flash.status}
                </p>
            )}
            <form onSubmit={(e) => (e.preventDefault(), form.post('/forgot-password'))} className="mt-8 grid gap-4" noValidate>
                <FormField label={t('auth.email')} error={form.errors.email}>
                    {(a) => <input {...a} type="email" autoComplete="email" required className="input" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} />}
                </FormField>
                <button type="submit" disabled={form.processing} className="btn-primary w-full">
                    {t('auth.send_link')}
                </button>
            </form>
            <Link href="/login" className="link mt-6 text-sm">
                <ArrowLeftIcon aria-hidden="true" /> {t('auth.back_to_login')}
            </Link>
        </GuestLayout>
    );
}
