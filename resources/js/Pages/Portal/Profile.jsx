import { Link, useForm } from '@inertiajs/react';
import { Lock, LogOut } from 'lucide-react';
import { useEffect } from 'react';
import Card from '@/Components/Card';
import FormField from '@/Components/FormField';
import PasswordForm from '@/Components/PasswordForm';
import PrivacyChoice from '@/Components/PrivacyChoice';
import useT from '@/hooks/useT';
import PortalLayout from '@/Layouts/PortalLayout';

const initials = (name) =>
    name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');

export default function Profile({ profile }) {
    const { t } = useT();
    const form = useForm({ name: profile.name, locale: profile.locale, is_public: profile.is_public });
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

    return (
        <PortalLayout title={t('profile.title')}>
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
                <form onSubmit={submit} className="space-y-5" noValidate>
                    <Card>
                        <div className="flex items-center gap-4">
                            <span className="flex size-16 items-center justify-center rounded-full bg-navy-900 font-display text-2xl text-champagne-400" aria-hidden="true">
                                {initials(form.data.name || profile.name)}
                            </span>
                            <div>
                                <p className="font-display text-2xl font-semibold">{profile.name}</p>
                                <p className="text-sm text-navy-600">{profile.email}</p>
                                <span className="mt-1 inline-block rounded-full border border-champagne-500/60 px-2.5 py-0.5 text-xs text-champagne-700">
                                    {profile.is_public ? t('profile.public_investor') : t('profile.anonymous_investor')}
                                </span>
                            </div>
                        </div>
                        <div className="mt-6 grid gap-4 sm:grid-cols-2">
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
                    </Card>

                    <Card>
                        <PrivacyChoice value={form.data.is_public} onChange={(v) => form.setData('is_public', v)} />
                        <p className="mt-4 flex gap-2 rounded-xl bg-ivory-100 p-3 text-sm text-navy-900">
                            <Lock className="mt-0.5 size-4 shrink-0 text-champagne-700" aria-hidden="true" />
                            {t('profile.always_private')}
                        </p>
                    </Card>

                    <button type="submit" disabled={form.processing || !form.isDirty} className="btn-primary w-full sm:w-auto">
                        {form.processing ? t('common.saving') : t('profile.save')}
                    </button>
                </form>

                <div className="space-y-5">
                    <Card title={t('profile.preview_title')}>
                        <div className="flex items-center gap-3 rounded-xl border border-ivory-200 p-4" aria-live="polite">
                            <span className="flex size-10 items-center justify-center rounded-full bg-ivory-100 text-sm font-semibold text-navy-800" aria-hidden="true">
                                {form.data.is_public ? initials(form.data.name || '?') : '#'}
                            </span>
                            <div>
                                <p className="font-medium text-navy-900">{shownAs}</p>
                                <p className="text-xs text-navy-600">{t('profile.preview_hint')}</p>
                            </div>
                        </div>
                    </Card>

                    <PasswordForm />

                    <details className="group rounded-2xl border border-ivory-200 bg-white p-5">
                        <summary className="flex min-h-11 cursor-pointer items-center justify-between font-display text-xl font-semibold">
                            {t('profile.privacy_policy')}
                            <span className="text-champagne-700 transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                        </summary>
                        <div className="mt-3 space-y-2 text-sm leading-relaxed text-navy-600">
                            <p>{t('profile.policy.data')}</p>
                            <p>{t('profile.policy.visibility')}</p>
                            <p>{t('profile.policy.contact')}</p>
                        </div>
                    </details>

                    <Link href="/logout" method="post" as="button" className="btn-secondary w-full lg:hidden">
                        <LogOut className="size-4" aria-hidden="true" /> {t('auth.logout')}
                    </Link>
                </div>
            </div>
        </PortalLayout>
    );
}
