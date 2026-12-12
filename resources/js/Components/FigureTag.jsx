import useT from '@/hooks/useT';

/**
 * Mandatory label on every performance figure. The text says the kind; the mark repeats it in the line grammar:
 * actual = solid square, historical = outline, target = dashed, simulated = hatched.
 */
export default function FigureTag({ type, className = '' }) {
    const { t } = useT();
    return (
        <span className={`tag tag--${type} ${className}`} title={t(`figure.${type}.hint`)}>
            {t(`figure.${type}`)}
        </span>
    );
}
