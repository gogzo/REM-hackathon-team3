import { Link, useForm } from '@inertiajs/react';
import Card from '@/Components/Card';
import Field from '@/Components/Field';
import ProjectUpdatesList from '@/Components/ProjectUpdatesList';
import useT from '@/hooks/useT';
import AdminLayout from '@/Layouts/AdminLayout';

const FIELDS = [
    'category_id', 'name', 'location_mk', 'location_en', 'status', 'invested', 'target_value', 'target_return', 'actual_return',
    'completed_at', 'progress', 'image_url', 'image_credit', 'description_mk', 'description_en', 'funds_in_use',
];

export default function ProjectForm({ project, categories }) {
    const { t, pick } = useT();
    const initial = Object.fromEntries(FIELDS.map((f) => [f, project?.[f] ?? '']));
    const form = useForm({
        ...initial,
        status: project?.status ?? 'active',
        category_id: project?.category_id ?? categories[0]?.id ?? '',
        progress: project?.progress ?? 0,
        funds_in_use: project?.funds_in_use ?? false,
    });
    const completed = form.data.status === 'completed';

    const submit = (e) => {
        e.preventDefault();
        // Active projects have no actual return or completion date.
        form.transform((d) => (completed ? d : { ...d, actual_return: null, completed_at: null }));
        project ? form.put(`/admin/projects/${project.id}`, { preserveScroll: true }) : form.post('/admin/projects');
    };

    return (
        <AdminLayout title={project ? project.name : t('admin.projects.new')}>
            <div className="space-y-5">
                <Card>
                    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" noValidate>
                        <Field form={form} name="name" label={t('admin.field.name')} />
                        <Field form={form} name="location_mk" label={t('admin.field.location_mk')} />
                        <Field form={form} name="location_en" label={t('admin.field.location_en')} />
                        <Field form={form} name="category_id" as="select" label={t('analytics.col.category')}>
                            {categories.map((c) => (
                                <option key={c.id} value={c.id}>{pick(c, 'name')}</option>
                            ))}
                        </Field>
                        <Field form={form} name="status" as="select" label={t('projects.status')}>
                            <option value="active">{t('projects.status.active')}</option>
                            <option value="completed">{t('projects.status.completed')}</option>
                        </Field>
                        <Field form={form} name="invested" type="number" label={t('projects.invested') + ' (€)'} />
                        <Field form={form} name="target_value" type="number" label={t('projects.target_value') + ' (€)'} />
                        <Field form={form} name="target_return" type="number" step="0.1" label={t('projects.target_return') + ' (%)'} />
                        <Field form={form} name="progress" type="number" min="0" max="100" label={t('projects.progress') + ' (%)'} />
                        {!completed && (
                            <div className="sm:col-span-2 lg:col-span-3">
                                <Field form={form} name="funds_in_use" type="checkbox" label={<b className="font-bold">{t('admin.field.funds_in_use')}</b>} />
                                <p className="-mt-1 ml-8 text-sm text-ink-2">{t('admin.field.funds_in_use_hint')}</p>
                            </div>
                        )}
                        {completed && (
                            <>
                                <Field form={form} name="actual_return" type="number" step="0.1" label={t('projects.actual_return') + ' (%)'} />
                                <Field form={form} name="completed_at" type="date" label={t('projects.completed_at')} />
                            </>
                        )}
                        <Field form={form} name="image_url" type="url" label={t('admin.field.image_url')} className="sm:col-span-2" />
                        <Field form={form} name="image_credit" label={t('admin.field.image_credit')} />
                        <Field form={form} name="description_mk" as="textarea" label={t('admin.field.description_mk')} className="sm:col-span-2 lg:col-span-3" />
                        <Field form={form} name="description_en" as="textarea" label={t('admin.field.description_en')} className="sm:col-span-2 lg:col-span-3" />
                        <div className="flex gap-3 sm:col-span-2 lg:col-span-3">
                            <button type="submit" disabled={form.processing} className="btn-primary">{t('common.save')}</button>
                            <Link href="/admin/projects" className="btn-secondary">{t('common.cancel')}</Link>
                        </div>
                    </form>
                </Card>
                {project && <ProjectUpdatesList project={project} />}
            </div>
        </AdminLayout>
    );
}
