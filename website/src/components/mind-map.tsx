import { assetUrl } from "@/lib/content";
import { ui, type Lang } from "@/lib/i18n";

/** An <object>, not an <img>, so the links inside the SVG work. */
export function MindMap({ lang }: { lang: Lang }) {
    return (
        <div className="border-border overflow-x-auto rounded-xl border">
            {[
                { theme: "light", visibility: "dark:hidden" },
                { theme: "dark", visibility: "hidden dark:block" },
            ].map(({ theme, visibility }) => (
                <object
                    key={theme}
                    type="image/svg+xml"
                    data={assetUrl(
                        `diagrams/svg/${lang === "hi" ? "hi/" : ""}mind-map-${theme}.svg`,
                    )}
                    aria-label={ui[lang].mindMapLabel}
                    className={`${visibility} aspect-[940/464] w-full min-w-[940px]`}
                >
                    {ui[lang].mindMapFallback}
                </object>
            ))}
        </div>
    );
}
