import { EyeIcon, EyeSlashIcon } from '@phosphor-icons/react';
import { Link, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import FormField from '@/Components/FormField';
import GuestLayout from '@/Layouts/GuestLayout';
import useT from '@/hooks/useT';

export default function Login() {
    const { t } = useT();
    const { flash } = usePage().props;
    const form = useForm({ email: '', password: '', remember: false });
    const [show, setShow] = useState(false);

    const submit = (e) => {
        e.preventDefault();
        form.post('/login', { onFinish: () => form.reset('password') });
    };

    return (
        <GuestLayout title={t('auth.login')}>
            <h1 className="text-[40px] leading-[1.05] font-light tracking-[-0.035em]">{t('auth.login_title')}</h1>
            <p className="mt-3 max-w-[40ch] text-[15px] text-ink-2">{t('auth.login_intro')}</p>
            {flash?.status && <p className="mt-5 border border-line-2 px-3 py-2 text-sm">{flash.status}</p>}

            <form onSubmit={submit} className="mt-8 grid gap-4" noValidate>
                <FormField label={t('auth.email')} error={form.errors.email}>
                    {(a) => <input {...a} type="email" autoComplete="username" inputMode="email" required className="input" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} />}
                </FormField>
                <FormField label={t('auth.password')} error={form.errors.password}>
                    {(a) => (
                        <div className="relative">
                            <input
                                {...a}
                                type={show ? 'text' : 'password'}
                                autoComplete="current-password"
                                required
                                className="input pr-12"
                                value={form.data.password}
                                onChange={(e) => form.setData('password', e.target.value)}
                            />
                            <button
                                type="button"
                                onClick={() => setShow((v) => !v)}
                                aria-pressed={show}
                                aria-label={show ? t('auth.hide_password') : t('auth.show_password')}
                                className="absolute top-0.5 right-0.5 grid size-11 place-items-center text-ink-2"
                            >
                                {show ? <EyeSlashIcon aria-hidden="true" /> : <EyeIcon aria-hidden="true" />}
                            </button>
                        </div>
                    )}
                </FormField>
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="flex min-h-11 items-center gap-2.5 text-sm">
                        <input type="checkbox" className="size-5 accent-[var(--ink)]" checked={form.data.remember} onChange={(e) => form.setData('remember', e.target.checked)} />
                        {t('auth.remember')}
                    </label>
                    <Link href="/forgot-password" className="link text-sm">
                        {t('auth.forgot')}
                    </Link>
                </div>
                <button type="submit" disabled={form.processing} className="btn-primary w-full">
                    {t('auth.login')}
                </button>
            </form>
            <p className="mt-6 text-[13px] text-ink-3">{t('auth.no_registration')}</p>
        </GuestLayout>
    );
}
