import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
    assets,
    docs,
    docsFor,
    getDoc,
    linkedImages,
    navFor,
    readAsset,
    resolveLink,
} from "@/lib/content";
import { matchAllWords } from "@/lib/search";

describe("the real notes", () => {
    it("have unique, URL-safe slugs and a title", () => {
        const slugs = docs.map((doc) => doc.slug);
        expect(new Set(slugs).size).toBe(slugs.length);
        for (const doc of docs) {
            expect(doc.slug).toMatch(/^[a-z0-9-]+(\/[a-z0-9-]+)*$/);
            expect(doc.title).not.toBe("");
            expect(doc.title).not.toBe("Concept");
            expect(doc.description.length).toBeLessThanOrEqual(160);
        }
    });

    it("map a README to its folder and miss unknown pages", () => {
        expect(getDoc("introduction")?.file).toBe("01_Introduction/README.md");
        expect(getDoc("introduction/overview")?.file).toBe("README.md");
        expect(getDoc("introduction/nope")).toBeUndefined();
    });

    it("show every image on at least one page", () => {
        const shown = new Set(
            [...docsFor.en, ...docsFor.hi].flatMap((doc) => [
                ...doc.images,
                ...linkedImages(doc),
            ]),
        );
        const images = assets.filter((file) => !file.endsWith(".html"));
        expect(images.length).toBeGreaterThan(0);
        expect(images.filter((file) => !shown.has(file))).toEqual([]);
    });

    it("have no broken links between notes", () => {
        const broken = docs.flatMap((doc) =>
            [...doc.body.matchAll(/(?<!!)\[[^\]]+\]\(([^)\s]+)\)/g)]
                .filter((match) => !resolveLink(doc.dir, match[1]))
                .map((match) => `${doc.file}: ${match[1]}`),
        );
        expect(broken).toEqual([]);
    });

    it("end every topic with interview questions", () => {
        const missing = docs.filter(
            (doc) =>
                !/(^## Interview questions|^## Beginner)[\s\S]*<details>/m.test(
                    doc.body,
                ),
        );
        expect(missing.map((doc) => doc.file)).toEqual([]);
    });

    it("use diagrams that have a light and a dark version", () => {
        const used = docs
            .flatMap(linkedImages)
            .filter((file) => file?.startsWith("diagrams/svg/"));
        expect(used.length).toBeGreaterThan(0);
        for (const file of used) {
            expect(assets).toContain(file);
            expect(used).toContain(
                file!.replace(/-(light|dark)\.svg$/, (_, theme) =>
                    theme === "light" ? "-dark.svg" : "-light.svg",
                ),
            );
        }
    });

    it("have every section in the mind map", () => {
        for (const theme of ["light", "dark"]) {
            const svg = readAsset(
                `diagrams/svg/mind-map-${theme}.svg`,
            ).toString();
            for (const { slug } of navFor.en)
                expect(svg).toContain(`href="/docs/${slug}"`);
        }
    });

    it("never serve files from tooling folders", () => {
        expect(
            assets.filter((file) =>
                /^(website|\.git|\.claude|node_modules)\//.test(file),
            ),
        ).toEqual([]);
    });
});

describe("a sample repo", () => {
    let root = "";
    afterEach(() => {
        vi.unstubAllEnvs();
        fs.rmSync(root, { recursive: true, force: true });
    });

    it("handles groups, image-only folders, loose images and dead links", async () => {
        root = fs.mkdtempSync(path.join(os.tmpdir(), "notes-"));
        const write = (file: string, text = "") => {
            fs.mkdirSync(path.dirname(path.join(root, file)), {
                recursive: true,
            });
            fs.writeFileSync(path.join(root, file), text);
        };
        write("README.md", "# Home");
        write("01_Web/b.md", '<img alt="x" src="my%20pic.png">');
        write("01_Web/my pic.png");
        write("01_Web/README.md", "[gone](missing.md) [b](b.md)");
        write("01_Web/02_XSS/concept.md");
        write("01_Web/02_XSS/validation-vs-escaping.md");
        write("01_Web/02_XSS/validation.svg");
        write("01_Web/02_XSS/loose.svg");
        write("01_Web/03_Diagrams/flow.svg");
        write("website/public/logo.png");
        write(".git/x.png");
        vi.stubEnv("CONTENT_DIR", root);
        vi.resetModules();
        const sample = await import("@/lib/content");
        const page = (slug: string) => sample.getDoc(slug);

        expect(sample.docs.map((doc) => doc.slug)).toEqual([
            "web/overview",
            "web",
            "web/b",
            "web/xss/concept",
            "web/xss/validation-vs-escaping",
            "web/diagrams",
        ]);
        expect(page("web/xss/concept")).toMatchObject({
            title: "XSS",
            group: "XSS",
            images: ["01_Web/02_XSS/loose.svg"],
        });
        expect(page("web/xss/validation-vs-escaping")?.images).toEqual([
            "01_Web/02_XSS/validation.svg",
        ]);
        expect(page("web/diagrams")?.images).toEqual([
            "01_Web/03_Diagrams/flow.svg",
        ]);
        expect(page("web/b")?.images).toEqual([]);
        expect(sample.resolveLink("01_Web", "missing.md")).toBeUndefined();
        expect(sample.resolveLink("01_Web", "b.md")).toBe("/docs/web/b");
        expect(sample.resolveLink("01_Web", "my%20pic.png")).toBe(
            "/content/01_Web/my%20pic.png",
        );
        expect(sample.assets.some((file) => /website|\.git/.test(file))).toBe(
            false,
        );
    });
});

it("search needs every word, not a fuzzy match", () => {
    expect(matchAllWords("/a", "span trace", ["Traces and Spans"])).toBe(1);
    expect(matchAllWords("/a", "cors", ["Web Security Overview"])).toBe(0);
});
