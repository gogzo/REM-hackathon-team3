import { useForm } from '@inertiajs/react';
import FormField from '@/Components/FormField';
import GuestLayout from '@/Layouts/GuestLayout';
import useT from '@/hooks/useT';

export default function ResetPassword({ token, email }) {
    const { t } = useT();
    const form = useForm({ token, email, password: '', password_confirmation: '' });

    const submit = (e) => {
        e.preventDefault();
        form.post('/reset-password', { onFinish: () => form.reset('password', 'password_confirmation') });
    };

    return (
        <GuestLayout title={t('auth.reset_title')}>
            <h1 className="text-[40px] leading-[1.05] font-light tracking-[-0.035em]">{t('auth.reset_title')}</h1>
            <form onSubmit={submit} className="mt-8 grid gap-4" noValidate>
                <FormField label={t('auth.email')} error={form.errors.email}>
                    {(a) => <input {...a} type="email" autoComplete="username" className="input" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} />}
                </FormField>
                <FormField label={t('auth.new_password')} error={form.errors.password}>
                    {(a) => <input {...a} type="password" autoComplete="new-password" className="input" value={form.data.password} onChange={(e) => form.setData('password', e.target.value)} />}
                </FormField>
                <FormField label={t('auth.confirm_password')}>
                    {(a) => (
                        <input {...a} type="password" autoComplete="new-password" className="input" value={form.data.password_confirmation} onChange={(e) => form.setData('password_confirmation', e.target.value)} />
                    )}
                </FormField>
                <button type="submit" disabled={form.processing} className="btn-primary w-full">
                    {t('auth.reset_submit')}
                </button>
            </form>
        </GuestLayout>
    );
}
