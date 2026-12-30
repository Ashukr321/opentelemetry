import { ArrowLeft, ArrowRight, ChevronRight, Maximize2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
    assetUrl,
    captionFor,
    docsFor,
    getDoc,
    visualizationTitle,
} from "@/lib/content";
import { alternatesFor, localePath, ui, type Lang } from "@/lib/i18n";
import { site } from "@/lib/site";
import { Markdown } from "./markdown";
import { ZoomImage } from "./zoom-image";

export type DocParams = { params: Promise<{ slug: string[] }> };

export const docParams = () =>
    docsFor.en.map((doc) => ({ slug: doc.slug.split("/") }));

export async function docMetadata(
    { params }: DocParams,
    lang: Lang,
): Promise<Metadata> {
    const doc = getDoc((await params).slug.join("/"), lang);
    if (!doc) return {};
    const title = `${doc.title} — ${doc.category}`;
    return {
        title,
        description: doc.description,
        alternates: alternatesFor(doc.href, lang),
        openGraph: {
            type: "article",
            locale: lang === "hi" ? "hi_IN" : "en_US",
            siteName: site.name,
            title,
            description: doc.description,
            url: doc.href,
        },
        twitter: { card: "summary", title, description: doc.description },
    };
}

export async function DocPage({ params, lang }: DocParams & { lang: Lang }) {
    const doc = getDoc((await params).slug.join("/"), lang);
    if (!doc) notFound();
    const t = ui[lang];
    const docs = docsFor[lang];
    const index = docs.indexOf(doc);
    const previous = docs[index - 1];
    const next = docs[index + 1];
    const isEmpty =
        !doc.body && !doc.images.length && !doc.visualizations.length;

    return (
        <article className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
            <nav aria-label={t.breadcrumb}>
                <ol className="text-subtle flex flex-wrap items-center gap-1.5 text-sm">
                    <li>
                        <Link
                            href={localePath("/", lang)}
                            className="hover:text-foreground"
                        >
                            {site.name}
                        </Link>
                    </li>
                    {[doc.category, doc.group, doc.title]
                        .filter((item) => item !== undefined)
                        .map((item, i, all) => (
                            <li
                                key={i}
                                className="flex items-center gap-1.5"
                                aria-current={
                                    i === all.length - 1 ? "page" : undefined
                                }
                            >
                                <ChevronRight
                                    className="size-3.5"
                                    aria-hidden
                                />
                                <span
                                    className={
                                        i === all.length - 1
                                            ? "text-foreground"
                                            : ""
                                    }
                                >
                                    {item}
                                </span>
                            </li>
                        ))}
                </ol>
            </nav>
            <h1 className="mt-4 text-3xl font-bold tracking-tight">
                {doc.title}
            </h1>

            <div className="prose dark:prose-invert mt-6 max-w-none">
                {isEmpty ? (
                    <p>{t.unwritten}</p>
                ) : (
                    <Markdown doc={doc} lang={lang} />
                )}
            </div>

            {doc.images.map((image) => (
                <figure key={image} className="mt-8">
                    <ZoomImage
                        src={assetUrl(image)}
                        alt={captionFor(image)}
                        title={t.fullSize}
                    />
                    <figcaption className="text-subtle mt-2 text-center text-sm">
                        {captionFor(image)}
                    </figcaption>
                </figure>
            ))}

            {doc.visualizations.map((file) => (
                <section key={file} className="mt-10">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-xl font-semibold">
                            {t.tryIt}: {visualizationTitle(file)}
                        </h2>
                        <a
                            href={assetUrl(file)}
                            target="_blank"
                            rel="noreferrer"
                            className="text-accent inline-flex items-center gap-1.5 text-sm hover:underline"
                        >
                            <Maximize2 className="size-3.5" aria-hidden />
                            {t.fullScreen}
                        </a>
                    </div>
                    <iframe
                        src={assetUrl(file)}
                        title={visualizationTitle(file)}
                        sandbox="allow-scripts"
                        loading="lazy"
                        className="border-border h-[600px] w-full rounded-xl border"
                    />
                </section>
            ))}

            <nav
                aria-label={t.pager}
                className="border-border mt-12 grid gap-4 border-t pt-6 sm:grid-cols-2"
            >
                {previous && (
                    <Link
                        href={previous.href}
                        className="bg-card border-border hover:border-accent/50 rounded-xl border p-4 transition-colors"
                    >
                        <span className="text-subtle flex items-center gap-1 text-xs">
                            <ArrowLeft className="size-3" aria-hidden />{" "}
                            {t.previous}
                        </span>
                        <span className="mt-1 block font-medium">
                            {previous.title}
                        </span>
                    </Link>
                )}
                {next && (
                    <Link
                        href={next.href}
                        className="bg-card border-border hover:border-accent/50 rounded-xl border p-4 text-right transition-colors sm:col-start-2"
                    >
                        <span className="text-subtle flex items-center justify-end gap-1 text-xs">
                            {t.next}{" "}
                            <ArrowRight className="size-3" aria-hidden />
                        </span>
                        <span className="mt-1 block font-medium">
                            {next.title}
                        </span>
                    </Link>
                )}
            </nav>
        </article>
    );
}
