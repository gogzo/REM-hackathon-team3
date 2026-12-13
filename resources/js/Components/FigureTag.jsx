import { usePage } from '@inertiajs/react';
import useT from '@/hooks/useT';

/** What a figure kind means; while PORTAL_DEMO is on, the figures REM would supply also say they are demo data. */
export function useFigureHint() {
    const { t } = useT();
    const { demo } = usePage().props;
    return (type) => `${t(`figure.${type}.hint`)}${demo && type !== 'target' ? ` (${t('figure.demo_note')})` : ''}`;
}

/**
 * Mandatory label on every performance figure. The text says the kind; the mark repeats it in the line grammar:
 * actual = solid square, historical = outline, target = dashed, simulated = hatched.
 */
export default function FigureTag({ type, className = '' }) {
    const { t } = useT();
    const hint = useFigureHint();
    return (
        <span className={`tag tag--${type} ${className}`} title={hint(type)}>
            {t(`figure.${type}`)}
        </span>
    );
}
