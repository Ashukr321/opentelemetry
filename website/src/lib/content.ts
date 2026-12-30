import fs from "node:fs";
import path from "node:path";
import { localePath, ui, type Lang } from "./i18n";

export type Doc = {
    slug: string;
    href: string;
    title: string;
    description: string;
    category: string;
    group?: string;
    /** Repo-relative folder and file. An image-only page has no file. */
    dir: string;
    file?: string;
    body: string;
    /** Repo paths of images shown after the body because no markdown links them. */
    images: string[];
    visualizations: string[];
};
export type NavGroup = {
    title?: string;
    docs: { title: string; href: string }[];
};
export type NavCategory = { title: string; slug: string; groups: NavGroup[] };

const ROOT = path.resolve(
    /*turbopackIgnore: true*/ process.env.CONTENT_DIR ||
        path.join(/*turbopackIgnore: true*/ process.cwd(), ".."),
);
/** Repo paths of images that are not part of the notes. */
const IGNORED_IMAGES: string[] = [];

const CATEGORY = /^\d+[_-]/;
const IMAGE = /\.(svg|png|jpe?g|webp|gif)$/i;
const ACRONYMS = new Set(
    "ai api cncf cors csrf grpc html http https llm otel otlp sdk sql url xss".split(
        " ",
    ),
);

const dirOf = (file: string) => {
    const dir = path.posix.dirname(file);
    return dir === "." ? "" : dir;
};
const isReadme = (file: string) => /(^|\/)readme\.md$/i.test(file);
const stripName = (name: string) =>
    name.replace(/\.\w+$/, "").replace(/^\d+[_\-. ]+/, "");
const words = (name: string) =>
    stripName(name)
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter(Boolean);
const slugify = (name: string) => words(name).join("-");

function humanize(name: string) {
    return stripName(name)
        .split(/[_\-\s]+/)
        .map((word, i) => {
            if (ACRONYMS.has(word.toLowerCase())) return word.toUpperCase();
            return i > 0 && /^(and|or|of|the|vs|to|in|a)$/.test(word)
                ? word
                : word.charAt(0).toUpperCase() + word.slice(1);
        })
        .join(" ");
}

function walk(dir = ""): string[] {
    return fs
        .readdirSync(path.join(/*turbopackIgnore: true*/ ROOT, dir), {
            withFileTypes: true,
        })
        .sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }))
        .flatMap((entry) => {
            const rel = dir ? `${dir}/${entry.name}` : entry.name;
            if (entry.isFile()) return [rel];
            const skip =
                !entry.isDirectory() ||
                entry.name.startsWith(".") ||
                entry.name === "node_modules" ||
                rel === "website";
            return skip ? [] : walk(rel);
        });
}

const files = walk();
const images = files.filter(
    (file) => IMAGE.test(file) && !IGNORED_IMAGES.includes(file),
);

/** Every file the /content route may serve. */
export const assets = [
    ...images,
    ...files.filter((file) => /\.html$/i.test(file)),
];

export const readAsset = (file: string) =>
    fs.readFileSync(path.join(/*turbopackIgnore: true*/ ROOT, file));

export const assetUrl = (file: string) =>
    `/content/${file.split("/").map(encodeURIComponent).join("/")}`;

/** Resolves a relative link to a repo path, or undefined for external URLs. */
export function resolvePath(dir: string, href: string) {
    if (/^([a-z][a-z\d+.-]*:|\/|#)/i.test(href)) return undefined;
    let clean = href.replace(/[?#].*$/, "");
    try {
        clean = decodeURIComponent(clean);
    } catch {
        // A stray % is part of the file name
    }
    return path.posix.join(dir, clean).replace(/\/$/, "");
}

const withoutCode = (markdown: string) =>
    markdown.replace(/^(```|~~~)[\s\S]*?^\1/gm, "");

export function linkedImages(doc: Pick<Doc, "dir" | "body">) {
    const pattern =
        /!\[[^\]]*\]\(\s*(?:<([^>]+)>|([^)\s]+))|<(?:img|source)\b[^>]*?\ssrc(?:set)?=["']([^"']+)/gi;
    return [...withoutCode(doc.body).matchAll(pattern)].map((match) =>
        resolvePath(doc.dir, match[1] ?? match[2] ?? match[3]),
    );
}

function describe(markdown: string) {
    const paragraph =
        withoutCode(markdown)
            .split(/\n\s*\n/)
            .map((block) => block.trim())
            .find(
                (block) => block && !/^([#>|<!]|[-*+] |\d+\. )/.test(block),
            ) ?? "";
    const text = paragraph
        .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
        .replace(/[*_`]/g, "")
        .replace(/\s+/g, " ");
    return text.length <= 160
        ? text
        : `${text.slice(0, 159).replace(/\s+\S*$/, "")}…`;
}

/** Reads a note. A short first heading becomes its title and leaves the body. */
function readNote(file: string): { title?: string; body: string } {
    const body = fs
        .readFileSync(path.join(/*turbopackIgnore: true*/ ROOT, file), "utf8")
        .replace(/^\uFEFF/, "")
        .replace(/\r\n/g, "\n");
    const h1 = withoutCode(body).match(/^#\s+(.+?)\s*#*$/m);
    const title = h1?.[1].replace(/[*_`]/g, "");
    if (!h1 || !title || title.length > 60) return { body: body.trim() };
    return { title, body: body.replace(h1[0], "").trim() };
}

function makeDoc(dir: string, file: string | undefined, category: string): Doc {
    const [, ...subfolders] = dir.split("/");
    const name = file ? path.posix.basename(file) : "";
    const isIndex = !file || isReadme(file);
    const isOverview = file !== undefined && dir === "";
    const fallbackTitle = humanize(
        isIndex || /^concept\.md$/i.test(name)
            ? path.posix.basename(dir)
            : name,
    );
    const { title = isOverview ? "Overview" : fallbackTitle, body } = file
        ? readNote(file)
        : { body: "" };

    const slug = isOverview
        ? `${slugify(category)}/overview`
        : [...dir.split("/"), ...(isIndex ? [] : [name])]
              .map(slugify)
              .join("/");
    return {
        slug,
        href: `/docs/${slug}`,
        title,
        description: describe(body) || `${title}: ${humanize(category)} notes.`,
        category: humanize(category),
        group: subfolders.map(humanize).join(" / ") || undefined,
        dir,
        file,
        body,
        images: [],
        visualizations: [],
    };
}

function docsIn(dir: string, category: string): Doc[] {
    const here = files.filter((file) => dirOf(file) === dir);
    const notes = here
        .filter((file) => /\.md$/i.test(file))
        .sort((a, b) => Number(isReadme(b)) - Number(isReadme(a)));
    const subfolders = new Set(
        files
            .filter((file) => file.startsWith(`${dir}/`))
            .map((file) => file.slice(dir.length + 1).split("/"))
            .filter((parts) => parts.length > 1)
            .map((parts) => `${dir}/${parts[0]}`),
    );
    const own = notes.map((file) => makeDoc(dir, file, category));
    if (!own.length && here.some((file) => images.includes(file)))
        own.push(makeDoc(dir, undefined, category));
    return [...own, ...[...subfolders].flatMap((sub) => docsIn(sub, category))];
}

/** The closest page to a folder, looking upwards and preferring its README. */
function nearestDoc(all: Doc[], dir: string): Doc | undefined {
    const here = all.filter((doc) => doc.dir === dir);
    if (here.length)
        return here.find((doc) => !doc.file || isReadme(doc.file)) ?? here[0];
    return dir ? nearestDoc(all, dirOf(dir)) : all[0];
}

function loadDocs() {
    const categories = [
        ...new Set(
            files
                .filter((file) => file.includes("/"))
                .map((file) => file.split("/")[0]),
        ),
    ].filter((name) => CATEGORY.test(name));
    const all = categories.flatMap((name) => docsIn(name, name));
    const rootReadme = files.find(
        (file) => !file.includes("/") && isReadme(file),
    );
    if (rootReadme && categories[0])
        all.unshift(makeDoc("", rootReadme, categories[0]));

    const hindi = files
        .filter((file) => /^hi\/.*\.md$/i.test(file))
        .map((file) => ({ dir: dirOf(file), body: readNote(file).body }));
    const linked = new Set([...all, ...hindi].flatMap(linkedImages));
    for (const image of images.filter((file) => !linked.has(file))) {
        const imageWords = words(path.posix.basename(image));
        const named = all.filter((doc) => {
            const docWords = words(path.posix.basename(doc.file ?? ""));
            return (
                imageWords.length > 0 &&
                imageWords.every((word) => docWords.includes(word))
            );
        });
        const nearest = nearestDoc(all, dirOf(image));
        for (const doc of named.length ? named : nearest ? [nearest] : [])
            doc.images.push(image);
    }
    for (const file of files.filter((name) => /^(?!hi\/).*\.html$/i.test(name)))
        nearestDoc(all, dirOf(file))?.visualizations.push(file);
    return all;
}

export const docs = loadDocs();

/** Hindi lives in hi/<same path>. A topic without it shows the English text. */
function toHindi(doc: Doc): Doc {
    const hindi = (file: string) =>
        files.includes(`hi/${file}`) ? `hi/${file}` : file;
    const shared = {
        ...doc,
        href: localePath(doc.href, "hi"),
        category: ui.hi.categories[doc.slug.split("/")[0]] ?? doc.category,
        visualizations: doc.visualizations.map(hindi),
    };
    const file = doc.file && hindi(doc.file);
    if (!file || file === doc.file) return shared;
    const { title = doc.title, body } = readNote(file);
    return {
        ...shared,
        dir: dirOf(file),
        file,
        title,
        body,
        description: describe(body) || doc.description,
    };
}

export const docsFor: Record<Lang, Doc[]> = {
    en: docs,
    hi: docs.map(toHindi),
};

export const getDoc = (slug: string, lang: Lang = "en") =>
    docsFor[lang].find((doc) => doc.slug === slug);

/** The URL for a link written in a note, or undefined if its target is missing. */
export function resolveLink(dir: string, href: string, lang: Lang = "en") {
    const target = resolvePath(dir, href);
    if (target === undefined) return href;
    const bare = (file: string) => file.replace(/^hi(\/|$)/, "");
    const doc = docsFor[lang].find(
        ({ file }) =>
            file !== undefined &&
            (bare(file) === bare(target) ||
                (isReadme(file) && bare(dirOf(file)) === bare(target))),
    );
    if (doc) return doc.href + (href.match(/#.*$/)?.[0] ?? "");
    return assets.includes(target) ? assetUrl(target) : undefined;
}

function navOf(all: Doc[]): NavCategory[] {
    const categories: NavCategory[] = [];
    for (const doc of all) {
        const slug = doc.slug.split("/")[0];
        let category = categories.find((item) => item.slug === slug);
        if (!category)
            categories.push(
                (category = { title: doc.category, slug, groups: [] }),
            );
        let group = category.groups.find((item) => item.title === doc.group);
        if (!group)
            category.groups.push((group = { title: doc.group, docs: [] }));
        group.docs.push({ title: doc.title, href: doc.href });
    }
    return categories;
}

export const navFor: Record<Lang, NavCategory[]> = {
    en: navOf(docsFor.en),
    hi: navOf(docsFor.hi),
};

export const captionFor = (file: string) => humanize(path.posix.basename(file));

/** An interactive page's own <title>, which is translated with the page. */
export const visualizationTitle = (file: string) =>
    readAsset(file)
        .toString()
        .match(/<title>([^<]+)<\/title>/)?.[1] ?? captionFor(file);
