import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { docsFor, navFor } from "@/lib/content";
import { ui, type Lang } from "@/lib/i18n";
import { site } from "@/lib/site";
import { MindMap } from "./mind-map";

export function HomePage({ lang }: { lang: Lang }) {
    const t = ui[lang];
    const docs = docsFor[lang];
    const nav = navFor[lang];
    return (
        <div className="px-4 py-10 sm:px-8 lg:py-12">
            <section className="border-border border-b pb-10">
                <p className="bg-muted inline-block rounded-full px-2.5 py-0.5 text-xs font-medium">
                    {t.count(docs.length, nav.length)}
                </p>
                <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
                    {site.name}
                </h1>
                <p className="text-subtle mt-4 max-w-2xl text-lg">
                    {t.description}
                </p>
                <Link
                    href={docs[0].href}
                    className="bg-foreground text-background mt-6 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-opacity hover:opacity-85"
                >
                    {t.start} <ArrowRight className="size-4" aria-hidden />
                </Link>
            </section>
            <section className="mt-10">
                <h2 className="text-xl font-semibold">{t.mindMap}</h2>
                <p className="text-subtle mt-1 mb-4 text-sm">{t.mindMapHint}</p>
                <MindMap lang={lang} />
            </section>
            <section className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {nav.map((category) => (
                    <div
                        key={category.slug}
                        className="bg-card border-border hover:border-accent/50 rounded-xl border p-4 transition-colors"
                    >
                        <h2 className="font-medium">{category.title}</h2>
                        <ul className="mt-3 space-y-1">
                            {category.groups
                                .flatMap((group) => group.docs)
                                .map((doc) => (
                                    <li key={doc.href}>
                                        <Link
                                            href={doc.href}
                                            className="text-subtle hover:text-accent text-sm transition-colors"
                                        >
                                            {doc.title}
                                        </Link>
                                    </li>
                                ))}
                        </ul>
                    </div>
                ))}
            </section>
        </div>
    );
}
