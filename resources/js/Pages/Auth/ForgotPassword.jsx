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
            <h1 className="font-display text-3xl font-semibold">{t('auth.forgot_title')}</h1>
            <p className="mt-1 text-sm text-navy-600">{t('auth.forgot_intro')}</p>
            {flash?.status && (
                <p role="status" className="mt-4 rounded-xl bg-ivory-100 px-3 py-2 text-sm">
                    {flash.status}
                </p>
            )}
            <form onSubmit={(e) => (e.preventDefault(), form.post('/forgot-password'))} className="mt-6 space-y-4" noValidate>
                <FormField label={t('auth.email')} error={form.errors.email}>
                    {(a) => <input {...a} type="email" autoComplete="email" required className="input" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} />}
                </FormField>
                <button type="submit" disabled={form.processing} className="btn-primary w-full">
                    {t('auth.send_link')}
                </button>
            </form>
            <Link href="/login" className="mt-6 inline-block text-sm text-champagne-700 underline-offset-4 hover:underline">
                ← {t('auth.back_to_login')}
            </Link>
        </GuestLayout>
    );
}
