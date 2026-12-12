import FormField from '@/Components/FormField';

/**
 * A labelled input bound to an Inertia useForm field.
 * as = input | textarea | select (children are the <option>s); type for inputs.
 */
export default function Field({ form, name, label, as = 'input', type = 'text', hint, className, children, ...rest }) {
    const value = form.data[name] ?? '';
    const onChange = (e) => form.setData(name, type === 'checkbox' ? e.target.checked : e.target.value);

    if (type === 'checkbox') {
        return (
            <label className={`flex min-h-11 items-center gap-3 text-sm ${className ?? ''}`}>
                <input type="checkbox" checked={!!form.data[name]} onChange={onChange} className="size-5 accent-navy-900" {...rest} />
                {label}
                {form.errors[name] && <span className="text-loss-600">{form.errors[name]}</span>}
            </label>
        );
    }

    const Tag = as;
    return (
        <FormField label={label} error={form.errors[name]} hint={hint} className={className}>
            {(a) => (
                <Tag {...a} {...rest} type={as === 'input' ? type : undefined} value={value} onChange={onChange} className={`input ${as === 'textarea' ? 'min-h-28 py-2' : ''}`}>
                    {children}
                </Tag>
            )}
        </FormField>
    );
}
