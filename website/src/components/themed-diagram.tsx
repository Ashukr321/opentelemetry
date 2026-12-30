import { assetUrl, readAsset } from "@/lib/content";

/** Shows the light or dark version of a diagram built by diagrams/build.mjs. */
export function ThemedDiagram({ file, alt }: { file: string; alt: string }) {
    // Never shrink below the drawn size, so labels stay readable on phones
    const minWidth = Number(
        readAsset(file)
            .toString()
            .match(/ width="(\d+)"/)?.[1],
    );
    return (
        <div className="border-border overflow-x-auto rounded-xl border">
            {[
                { src: file, theme: "dark:hidden" },
                {
                    src: file.replace("-light.svg", "-dark.svg"),
                    theme: "hidden dark:block",
                },
            ].map(({ src, theme }) => (
                // eslint-disable-next-line @next/next/no-img-element -- SVG needs no optimizing
                <img
                    key={src}
                    src={assetUrl(src)}
                    alt={alt}
                    loading="lazy"
                    style={{ minWidth }}
                    className={`${theme} m-0! w-full`}
                />
            ))}
        </div>
    );
}
