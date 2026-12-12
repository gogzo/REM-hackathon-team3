/** Project photo with its credit tag (demo images are royalty-free Unsplash photos). */
export default function ProjectImage({ project, className = 'aspect-[16/10]', eager = false }) {
    return (
        <div className={`relative overflow-hidden bg-ivory-200 ${className}`}>
            <img
                src={project.image_url}
                alt=""
                loading={eager ? 'eager' : 'lazy'}
                decoding="async"
                referrerPolicy="no-referrer"
                className="size-full object-cover"
            />
            {project.image_credit && (
                <span className="absolute right-2 bottom-2 rounded bg-navy-950/70 px-1.5 py-0.5 text-[10px] text-ivory-50">
                    {project.image_credit}
                </span>
            )}
        </div>
    );
}
