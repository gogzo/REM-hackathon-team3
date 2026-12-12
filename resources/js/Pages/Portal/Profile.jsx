import { LockSimpleIcon, SignOutIcon } from '@phosphor-icons/react';
import { Link, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import FormField from '@/Components/FormField';
import PasswordForm from '@/Components/PasswordForm';
import PrivacyChoice from '@/Components/PrivacyChoice';
import useT from '@/hooks/useT';
import PortalLayout from '@/Layouts/PortalLayout';
import { getTheme, setTheme } from '@/lib/theme';

const initials = (name) =>
    name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0].toUpperCase())
        .join('');

function Segmented({ label, value, options, onChange }) {
    return (
        <div role="group" aria-label={label} className="grid auto-cols-fr grid-flow-col border border-line-2">
            {options.map(([v, text], i) => (
                <button
                    key={v}
                    type="button"
                    aria-pressed={value === v}
                    onClick={() => onChange(v)}
                    className={`min-h-11 px-3 text-[15px] transition-colors ${i ? 'border-l border-line-2' : ''} ${value === v ? 'bg-ink font-medium text-on-ink' : 'text-ink-2 hover:bg-surface-2'}`}
                >
                    {text}
                </button>
            ))}
        </div>
    );
}

export default function Profile({ profile }) {
    const { t } = useT();
    const form = useForm({ name: profile.name, locale: profile.locale, is_public: profile.is_public });
    const [theme, setThemeState] = useState('system');
    useEffect(() => setThemeState(getTheme()), []);

    // The header language switch also changes the saved locale: keep the form in step with it.
    useEffect(() => {
        form.setData('locale', profile.locale);
        form.setDefaults('locale', profile.locale);
    }, [profile.locale]);

    const alias = t('profile.alias', { code: profile.alias_code });
    const shownAs = form.data.is_public ? form.data.name : alias;
    const submit = (e) => {
        e.preventDefault();
        form.put('/portal/profile', { preserveScroll: true });
    };
    const changeTheme = (v) => {
        setTheme(v);
        setThemeState(v);
    };

    return (
        <PortalLayout title={t('profile.title')}>
            <div className="grid gap-x-16 gap-y-12 lg:grid-cols-2 lg:items-start">
                <form onSubmit={submit} className="grid gap-8" noValidate>
                    <div className="flex items-center gap-4">
                        <span className="grid size-14 place-items-center rounded-full bg-ink text-lg font-medium text-on-ink" aria-hidden="true">
                            {initials(form.data.name || profile.name)}
                        </span>
                        <div>
                            <p className="text-xl font-medium tracking-[-0.01em]">{profile.name}</p>
                            <p className="text-sm text-ink-3">{profile.email}</p>
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <FormField label={t('profile.name')} error={form.errors.name}>
                            {(a) => <input {...a} type="text" autoComplete="name" className="input" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />}
                        </FormField>
                        <FormField label={t('profile.language')} error={form.errors.locale}>
                            {(a) => (
                                <select {...a} className="input" value={form.data.locale} onChange={(e) => form.setData('locale', e.target.value)}>
                                    <option value="mk">Македонски</option>
                                    <option value="en">English</option>
                                </select>
                            )}
                        </FormField>
                    </div>

                    <div>
                        <PrivacyChoice value={form.data.is_public} onChange={(v) => form.setData('is_public', v)} />
                        <div className="mt-3 flex items-center gap-3 border border-ink p-4" aria-live="polite">
                            <span
                                className={`grid size-10 shrink-0 place-items-center rounded-full text-sm font-medium ${form.data.is_public ? 'bg-ink text-on-ink' : 'border border-dashed border-ink-2 text-ink-2'}`}
                                aria-hidden="true"
                            >
                                {form.data.is_public ? initials(form.data.name || '?') : '#'}
                            </span>
                            <div>
                                <p className="text-[13px] text-ink-3">{t('profile.preview_title')}</p>
                                <p className="text-lg font-medium tracking-[-0.01em]">{shownAs}</p>
                            </div>
                        </div>
                        <p className="mt-3 flex gap-2 text-sm text-ink-2">
                            <LockSimpleIcon className="mt-0.5 shrink-0" aria-hidden="true" />
                            {t('profile.always_private')}
                        </p>
                    </div>

                    <button type="submit" disabled={form.processing || !form.isDirty} className="btn-primary w-full sm:w-auto sm:justify-self-start">
                        {form.processing ? t('common.saving') : t('profile.save')}
                    </button>
                </form>

                <div className="grid gap-10">
                    <section aria-labelledby="theme-h">
                        <h2 id="theme-h" className="mb-3 text-[19px] font-medium tracking-[-0.01em]">
                            {t('profile.theme')}
                        </h2>
                        <Segmented
                            label={t('profile.theme')}
                            value={theme}
                            onChange={changeTheme}
                            options={[
                                ['system', t('profile.theme.system')],
                                ['light', t('profile.theme.light')],
                                ['dark', t('profile.theme.dark')],
                            ]}
                        />
                    </section>

                    <PasswordForm />

                    <details className="group border-y border-line">
                        <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between py-3 text-[17px] font-medium [&::-webkit-details-marker]:hidden">
                            {t('profile.privacy_policy')}
                            <span className="text-ink-3 transition-transform group-open:rotate-45" aria-hidden="true">
                                +
                            </span>
                        </summary>
                        <div className="grid gap-2 pb-4 text-sm leading-relaxed text-ink-2">
                            <p>{t('profile.policy.data')}</p>
                            <p>{t('profile.policy.visibility')}</p>
                            <p>{t('profile.policy.contact')}</p>
                        </div>
                    </details>

                    <Link href="/logout" method="post" as="button" className="flex min-h-12 items-center justify-between border-b border-line text-[16px] text-warn lg:hidden">
                        {t('auth.logout')} <SignOutIcon aria-hidden="true" />
                    </Link>
                </div>
            </div>
        </PortalLayout>
    );
}
