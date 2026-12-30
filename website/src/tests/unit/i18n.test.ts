import { describe, expect, it } from "vitest";
import {
    assets,
    docsFor,
    linkedImages,
    navFor,
    readAsset,
    resolveLink,
} from "@/lib/content";
import { alternatesFor, localePath } from "@/lib/i18n";
import { matchAllWords } from "@/lib/search";

const HINDI = /[\u0900-\u097F]/;
const count = (text: string, pattern: RegExp) =>
    (text.match(pattern) ?? []).length;
/** Code samples, without the text versions of diagrams, which are translated. */
const codeBlocks = (body: string) =>
    [...body.matchAll(/^```[\s\S]*?^```$/gm)]
        .map(([block]) => block)
        .filter((block) => !/→/.test(block));

describe("Hindi", () => {
    it("exists for every note, with the same structure and code", () => {
        docsFor.en.forEach((en, i) => {
            const hi = docsFor.hi[i];
            expect(hi.file).toBe(`hi/${en.file}`);
            expect(hi.slug).toBe(en.slug);
            expect(hi.href).toBe(`/hi${en.href}`);
            expect(hi.description).toMatch(HINDI);
            expect(hi.description.length).toBeLessThanOrEqual(160);
            for (const part of [/^## /gm, /<details>/g, /^\|/gm])
                expect(count(hi.body, part), hi.file).toBe(
                    count(en.body, part),
                );
            expect(codeBlocks(hi.body)).toEqual(codeBlocks(en.body));
        });
    });

    it("links stay in Hindi and images exist", () => {
        for (const doc of docsFor.hi) {
            for (const [, href] of doc.body.matchAll(
                /(?<!!)\[[^\]]+\]\(([^)\s]+)\)/g,
            )) {
                const url = resolveLink(doc.dir, href, "hi");
                expect(url, `${doc.file}: ${href}`).toMatch(
                    /^(https:|\/hi\/docs\/)/,
                );
            }
            for (const image of linkedImages(doc))
                expect(assets, doc.file).toContain(image);
        }
    });

    it("covers section names, interactive pages and the mind map", () => {
        for (const { title, slug } of navFor.hi) {
            expect(title).toMatch(HINDI);
            for (const theme of ["light", "dark"])
                expect(
                    readAsset(
                        `diagrams/svg/hi/mind-map-${theme}.svg`,
                    ).toString(),
                ).toContain(`href="/hi/docs/${slug}"`);
        }
        docsFor.en.forEach((en, i) =>
            expect(docsFor.hi[i].visualizations).toEqual(
                en.visualizations.map((file) => `hi/${file}`),
            ),
        );
    });

    it("can be searched in Hindi and in English", () => {
        const doc = docsFor.hi.find(({ slug }) => slug.endsWith("sampling"))!;
        const search = (words: string) =>
            matchAllWords(doc.href, words, [doc.title, doc.category]);
        expect(search("sampling")).toBe(1);
        expect(search("खुद")).toBe(1);
    });
});

it("switches a path between languages", () => {
    expect(localePath("/", "hi")).toBe("/hi");
    expect(localePath("/hi", "en")).toBe("/");
    expect(localePath("/docs/a", "hi")).toBe("/hi/docs/a");
    expect(localePath("/hi/docs/a", "hi")).toBe("/hi/docs/a");
    expect(localePath("/hi/docs/a", "en")).toBe("/docs/a");
    expect(localePath("/history", "en")).toBe("/history");
    expect(alternatesFor("/hi/docs/a", "hi").canonical).toBe("/hi/docs/a");
});
