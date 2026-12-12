import { Link, useForm } from '@inertiajs/react';
import Card from '@/Components/Card';
import Field from '@/Components/Field';
import useT from '@/hooks/useT';
import AdminLayout from '@/Layouts/AdminLayout';

const EMPTY = { slug: '', name_mk: '', name_en: '', short_mk: '', short_en: '', historical_return: '', icon: 'house', sort_order: 0, is_active: true };

export default function CategoryForm({ category, icons }) {
    const { t } = useT();
    const form = useForm(category ? { ...EMPTY, ...category } : EMPTY);

    const submit = (e) => {
        e.preventDefault();
        category ? form.put(`/admin/categories/${category.id}`) : form.post('/admin/categories');
    };

    return (
        <AdminLayout title={category ? category.name_mk : t('admin.categories.new')}>
            <Card className="max-w-3xl">
                <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
                    <Field form={form} name="name_mk" label={t('admin.field.name_mk')} />
                    <Field form={form} name="name_en" label={t('admin.field.name_en')} />
                    <Field form={form} name="short_mk" label={t('admin.field.short_mk')} />
                    <Field form={form} name="short_en" label={t('admin.field.short_en')} />
                    <Field form={form} name="slug" label={t('admin.field.slug')} hint={t('admin.field.slug_hint')} />
                    <Field form={form} name="historical_return" type="number" step="0.1" label={t('analytics.col.historical') + ' (%)'} />
                    <Field form={form} name="icon" as="select" label={t('admin.field.icon')}>
                        {icons.map((i) => (
                            <option key={i} value={i}>{i}</option>
                        ))}
                    </Field>
                    <Field form={form} name="sort_order" type="number" label={t('admin.categories.order')} />
                    <Field form={form} name="is_active" type="checkbox" label={t('admin.categories.active_hint')} className="sm:col-span-2" />
                    <div className="flex gap-3 sm:col-span-2">
                        <button type="submit" disabled={form.processing} className="btn-primary">{t('common.save')}</button>
                        <Link href="/admin/categories" className="btn-secondary">{t('common.cancel')}</Link>
                    </div>
                </form>
            </Card>
        </AdminLayout>
    );
}
