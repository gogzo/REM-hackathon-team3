import { useMemo } from 'react';
import { elevationSvg } from '@/lib/elevation';
import { drawingKind } from '@/lib/patterns';

/** A technical drawing of the project whose built part follows its progress. The label is for screen readers. */
export default function Elevation({ project, label, className = '', w = 640, h = 420 }) {
    const svg = useMemo(
        () =>
            elevationSvg(
                { id: `p${project.id}`, kind: drawingKind(project.category), progress: project.progress, completed: project.status === 'completed' },
                { w, h },
            ),
        [project.id, project.category?.slug, project.progress, project.status, w, h],
    );
    return <div role="img" aria-label={label} className={`text-ink ${className}`} dangerouslySetInnerHTML={{ __html: svg }} />;
}
