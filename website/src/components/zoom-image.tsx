/** Diagrams are dense, so each one links to its full-size file. */
export function ZoomImage({
    src,
    alt,
    title,
}: {
    src: string;
    alt: string;
    title: string;
}) {
    return (
        <a
            href={src}
            target="_blank"
            rel="noreferrer"
            title={title}
            className="block"
        >
            {/* eslint-disable-next-line @next/next/no-img-element -- size unknown for note images */}
            <img
                src={src}
                alt={alt}
                loading="lazy"
                className="border-border mx-auto rounded-lg border"
            />
        </a>
    );
}
