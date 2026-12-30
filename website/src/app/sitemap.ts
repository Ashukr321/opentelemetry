import type { MetadataRoute } from "next";
import { docsFor } from "@/lib/content";
import { alternatesFor, localePath, type Lang } from "@/lib/i18n";
import { site } from "@/lib/site";

const absolute = (path: string) => new URL(path, site.url).href;

export default function sitemap(): MetadataRoute.Sitemap {
    return (["en", "hi"] satisfies Lang[]).flatMap((lang) =>
        [localePath("/", lang), ...docsFor[lang].map((doc) => doc.href)].map(
            (href) => {
                const { en, hi } = alternatesFor(href, lang).languages;
                return {
                    url: absolute(href),
                    alternates: {
                        languages: { en: absolute(en), hi: absolute(hi) },
                    },
                };
            },
        ),
    );
}
