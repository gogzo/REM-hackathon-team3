import { useForm } from '@inertiajs/react';
import FormField from '@/Components/FormField';
import useT from '@/hooks/useT';

export default function PasswordForm() {
    const { t } = useT();
    const form = useForm({ current_password: '', password: '', password_confirmation: '' });

    const submit = (e) => {
        e.preventDefault();
        form.put('/portal/profile/password', { preserveScroll: true, onSuccess: () => form.reset() });
    };

    const field = (name, label, autoComplete) => (
        <FormField label={label} error={form.errors[name]}>
            {(a) => <input {...a} type="password" autoComplete={autoComplete} className="input" value={form.data[name]} onChange={(e) => form.setData(name, e.target.value)} />}
        </FormField>
    );

    return (
        <section aria-labelledby="pw-h">
            <h2 id="pw-h" className="mb-3 text-[19px] font-medium tracking-[-0.01em]">
                {t('profile.change_password')}
            </h2>
            <form onSubmit={submit} className="grid gap-4" noValidate>
                {field('current_password', t('profile.current_password'), 'current-password')}
                {field('password', t('profile.new_password'), 'new-password')}
                {field('password_confirmation', t('auth.confirm_password'), 'new-password')}
                <button type="submit" disabled={form.processing} className="btn-secondary justify-self-start">
                    {t('profile.change_password')}
                </button>
            </form>
        </section>
    );
}
