import { Link, useForm, usePage } from '@inertiajs/react';
import FormField from '@/Components/FormField';
import GuestLayout from '@/Layouts/GuestLayout';
import useT from '@/hooks/useT';

export default function Login() {
    const { t } = useT();
    const { flash } = usePage().props;
    const form = useForm({ email: '', password: '', remember: false });

    const submit = (e) => {
        e.preventDefault();
        form.post('/login', { onFinish: () => form.reset('password') });
    };

    return (
        <GuestLayout title={t('auth.login')}>
            <h1 className="font-display text-3xl font-semibold">{t('auth.login')}</h1>
            <p className="mt-1 text-sm text-navy-600">{t('auth.login_intro')}</p>
            {flash?.status && <p className="mt-4 rounded-xl bg-ivory-100 px-3 py-2 text-sm text-navy-900">{flash.status}</p>}

            <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
                <FormField label={t('auth.email')} error={form.errors.email}>
                    {(a) => (
                        <input {...a} type="email" autoComplete="username" required className="input" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} />
                    )}
                </FormField>
                <FormField label={t('auth.password')} error={form.errors.password}>
                    {(a) => (
                        <input {...a} type="password" autoComplete="current-password" required className="input" value={form.data.password} onChange={(e) => form.setData('password', e.target.value)} />
                    )}
                </FormField>
                <div className="flex items-center justify-between gap-3">
                    <label className="flex min-h-11 items-center gap-2 text-sm">
                        <input type="checkbox" className="size-4 accent-navy-900" checked={form.data.remember} onChange={(e) => form.setData('remember', e.target.checked)} />
                        {t('auth.remember')}
                    </label>
                    <Link href="/forgot-password" className="text-sm text-champagne-700 underline-offset-4 hover:underline">
                        {t('auth.forgot')}
                    </Link>
                </div>
                <button type="submit" disabled={form.processing} className="btn-primary w-full">
                    {t('auth.login')}
                </button>
            </form>
            <p className="mt-6 text-xs text-navy-600">{t('auth.no_registration')}</p>
        </GuestLayout>
    );
}
