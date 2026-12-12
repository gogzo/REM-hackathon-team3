import { Link, useForm } from '@inertiajs/react';
import Card from '@/Components/Card';
import Field from '@/Components/Field';
import useT from '@/hooks/useT';
import AdminLayout from '@/Layouts/AdminLayout';

export default function InvestorForm({ investor }) {
    const { t } = useT();
    const form = useForm({ name: investor?.name ?? '', email: investor?.email ?? '', locale: investor?.locale ?? 'mk', capital: investor?.capital ?? '', password: '' });

    const submit = (e) => {
        e.preventDefault();
        investor ? form.put(`/admin/investors/${investor.id}`) : form.post('/admin/investors');
    };

    return (
        <AdminLayout title={investor ? investor.name : t('admin.investors.new')}>
            <Card className="max-w-2xl">
                <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
                    <Field form={form} name="name" label={t('profile.name')} autoComplete="off" />
                    <Field form={form} name="email" type="email" label={t('auth.email')} autoComplete="off" />
                    <Field form={form} name="locale" as="select" label={t('profile.language')}>
                        <option value="mk">Македонски</option>
                        <option value="en">English</option>
                    </Field>
                    <Field
                        form={form}
                        name="capital"
                        type="number"
                        min="1000"
                        step="1000"
                        inputMode="numeric"
                        label={t('admin.investors.capital')}
                        hint={t('admin.investors.capital_hint')}
                    />
                    <Field
                        form={form}
                        name="password"
                        type="password"
                        autoComplete="new-password"
                        label={investor ? t('admin.investors.new_password') : t('admin.investors.temp_password')}
                        hint={investor ? t('admin.investors.password_keep') : t('admin.investors.password_hint')}
                    />
                    <div className="flex gap-3 sm:col-span-2">
                        <button type="submit" disabled={form.processing} className="btn-primary">{t('common.save')}</button>
                        <Link href="/admin/investors" className="btn-secondary">{t('common.cancel')}</Link>
                    </div>
                </form>
            </Card>
        </AdminLayout>
    );
}
