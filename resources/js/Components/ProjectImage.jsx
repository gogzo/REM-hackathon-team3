import { useState } from 'react';
import Elevation from '@/Components/Elevation';

/** Project photo, credit under it (not on it). If there is no photo or it fails to load, the technical drawing stands in. */
export default function ProjectImage({ project, className = 'aspect-[16/10]', eager = false, credit = true }) {
    const [failed, setFailed] = useState(!project.image_url);

    return (
        <figure>
            <div className={`relative overflow-hidden bg-surface ${className}`}>
                {failed ? (
                    <Elevation project={project} label={project.name} className="size-full [&>svg]:size-full" />
                ) : (
                    <img
                        src={project.image_url}
                        alt=""
                        loading={eager ? 'eager' : 'lazy'}
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() => setFailed(true)}
                        className="size-full object-cover"
                    />
                )}
            </div>
            {credit && project.image_credit && !failed && <figcaption className="mt-1 text-right text-sm text-ink-3">{project.image_credit}</figcaption>}
        </figure>
    );
}
