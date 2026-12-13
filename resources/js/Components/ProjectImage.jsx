import { useLayoutEffect, useRef, useState } from 'react';
import Elevation from '@/Components/Elevation';
import { imageSrcSet, sizedImage } from '@/lib/images';

/**
 * Project photo, credit under it (not on it). If there is no photo or it fails to load, the technical drawing stands in.
 * The frame keeps its size while the photo loads (no jump), the photo fades in when it arrives, and the browser picks
 * a width that fits the slot (`sizes`).
 */
export default function ProjectImage({ project, className = 'aspect-[16/10]', eager = false, credit = true, sizes = '100vw' }) {
    const [failed, setFailed] = useState(!project.image_url);
    const [loaded, setLoaded] = useState(false);
    const img = useRef(null);

    // A photo already in the browser cache is complete before React attaches onLoad.
    useLayoutEffect(() => {
        if (img.current?.complete && img.current.naturalWidth > 0) setLoaded(true);
    }, []);

    return (
        <figure>
            <div className={`relative overflow-hidden bg-surface ${className}`}>
                {failed ? (
                    <Elevation project={project} label={project.name} className="size-full [&>svg]:size-full" />
                ) : (
                    <img
                        ref={img}
                        src={sizedImage(project.image_url, 800)}
                        srcSet={imageSrcSet(project.image_url)}
                        sizes={sizes}
                        alt=""
                        loading={eager ? 'eager' : 'lazy'}
                        fetchPriority={eager ? 'high' : undefined}
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onLoad={() => setLoaded(true)}
                        onError={() => setFailed(true)}
                        className={`size-full object-cover transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
                    />
                )}
            </div>
            {credit && project.image_credit && !failed && <figcaption className="mt-1 text-right text-sm text-ink-3">{project.image_credit}</figcaption>}
        </figure>
    );
}
