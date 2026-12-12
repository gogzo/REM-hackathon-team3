import { Link, useForm } from '@inertiajs/react';
import Card from '@/Components/Card';
import Field from '@/Components/Field';
import useT from '@/hooks/useT';
import AdminLayout from '@/Layouts/AdminLayout';

export default function ProjectUpdateForm({ project, update }) {
    const { t } = useT();
    const today = new Date().toISOString().slice(0, 10);
    const form = useForm({
        title_mk: update?.title_mk ?? '',
        title_en: update?.title_en ?? '',
        body_mk: update?.body_mk ?? '',
        body_en: update?.body_en ?? '',
        published_at: update?.published_at?.slice(0, 10) ?? today,
    });
    const base = `/admin/projects/${project.id}/updates`;

    const submit = (e) => {
        e.preventDefault();
        update ? form.put(`${base}/${update.id}`) : form.post(base);
    };

    return (
        <AdminLayout title={`${project.name} — ${update ? t('common.edit') : t('admin.updates.new')}`}>
            <Card className="max-w-3xl">
                <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
                    <Field form={form} name="title_mk" label={t('admin.field.title_mk')} />
                    <Field form={form} name="title_en" label={t('admin.field.title_en')} />
                    <Field form={form} name="body_mk" as="textarea" label={t('admin.field.body_mk')} />
                    <Field form={form} name="body_en" as="textarea" label={t('admin.field.body_en')} />
                    <Field form={form} name="published_at" type="date" label={t('admin.field.published_at')} />
                    <div className="flex gap-3 sm:col-span-2">
                        <button type="submit" disabled={form.processing} className="btn-primary">{t('common.save')}</button>
                        <Link href={`/admin/projects/${project.id}/edit`} className="btn-secondary">{t('common.cancel')}</Link>
                    </div>
                </form>
            </Card>
        </AdminLayout>
    );
}
