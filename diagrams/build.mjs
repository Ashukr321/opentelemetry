// Turns every diagrams/*.txt into a light and a dark SVG in diagrams/svg.
// Hindi versions go from diagrams/hi to diagrams/svg/hi.
//
//   git clone https://github.com/tt-a1i/archify <temp folder>
//   node diagrams/build.mjs <temp folder>
//
// Needs Chrome, which Archify also uses. Last built with Archify 3.5.0 (4e9bcf3).
//
// Flow format:  "Step: short note" per line. Steps after "---" continue downwards.
// Map format:   "center: Name", then "Section: short note -> /page/url" per line.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const here = import.meta.dirname;
const cli = path.resolve(process.argv[2] ?? "", "archify/bin/archify.mjs");
if (!process.argv[2] || !fs.existsSync(cli))
    throw new Error(
        "Usage: node diagrams/build.mjs <path to an Archify clone>",
    );
const chrome = [
    process.env.ARCHIFY_CHROME,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
].find((file) => file && fs.existsSync(file));
if (!chrome)
    throw new Error("Chrome not found. Set ARCHIFY_CHROME to its path.");

const meta = (title) => ({
    title,
    output: "diagram.html",
    legend: { mode: "hidden" },
    feedback_links: false,
});
const split = (line) => {
    const [, label, sublabel] = line.match(/^(.*?)(?:: (.*))?$/);
    return sublabel ? { label, sublabel } : { label };
};

function flow(title, lines) {
    const rowBreak = lines.indexOf("---");
    const steps = lines.filter((line) => line !== "---");
    const ids = steps.map((_, i) => `s${i}`);
    return {
        schema_version: 3,
        diagram_type: "lifecycle",
        meta: meta(title),
        mainPath: rowBreak < 0 ? ids : ids.slice(0, rowBreak),
        states: steps.map((line, i) => ({
            id: ids[i],
            type:
                i === 0
                    ? "start"
                    : i === steps.length - 1
                      ? "success"
                      : "active",
            icon: "none",
            ...split(line),
        })),
        transitions: ids
            .slice(1)
            .map((to, i) => ({ from: ids[i], to, variant: "emphasis" })),
    };
}

// Sections go clockwise: one above the center, then down the right, up the left
const SPOTS = [
    [345, 24, "top"],
    [670, 124, "right"],
    [670, 244, "right"],
    [670, 364, "right"],
    [20, 364, "left"],
    [20, 244, "left"],
    [20, 124, "left"],
];
const OPPOSITE = { top: "bottom", left: "right", right: "left" };
const TONES = ["cyan", "emerald", "violet", "amber", "rose", "orange", "slate"];

function mindMap(title, lines) {
    const center = lines[0].replace("center: ", "");
    const sections = lines.slice(1).map((line) => line.split(" -> "));
    if (sections.length !== SPOTS.length)
        throw new Error(`Add or remove a spot: ${sections.length} sections`);
    const ids = sections.map((_, i) => `s${i}`);
    const diagram = {
        schema_version: 1,
        diagram_type: "architecture",
        meta: { ...meta(title), viewBox: [940, 464] },
        components: [
            {
                id: "hub",
                type: "cloud",
                label: center,
                pos: [370, 239],
                size: [200, 86],
            },
            ...sections.map(([text], i) => ({
                id: ids[i],
                type: "external",
                tone: TONES[i],
                ...split(text),
                pos: SPOTS[i].slice(0, 2),
                size: [250, 76],
            })),
        ],
        connections: ids.map((to, i) => ({
            from: "hub",
            to,
            fromSide: SPOTS[i][2],
            toSide: OPPOSITE[SPOTS[i][2]],
        })),
    };
    return [
        diagram,
        Object.fromEntries(sections.map(([, url], i) => [ids[i], url])),
    ];
}

/** Runs in Chrome: drops everything the static picture does not use. */
function clean(links) {
    const svg = document.querySelector("svg");
    // Archify adds viewer tooltips such as "Receivers · Lifecycle state"
    svg.querySelectorAll("metadata, [data-node-id] > title").forEach((node) =>
        node.remove(),
    );
    for (const node of svg.querySelectorAll("[data-node-id]")) {
        for (const name of ["tabindex", "role", "aria-label", "aria-pressed"])
            node.removeAttribute(name);
        const url = links[node.dataset.nodeId];
        if (!url) continue;
        const link = document.createElementNS(svg.namespaceURI, "a");
        link.setAttribute("href", url);
        link.setAttribute("target", "_top");
        node.replaceWith(link);
        link.append(node);
    }
    const used = (selector) => {
        try {
            return svg.matches(selector) || svg.querySelector(selector);
        } catch {
            return false;
        }
    };
    const rules = [...svg.querySelectorAll("style")].flatMap((style) =>
        [...style.sheet.cssRules].filter(
            (rule) =>
                rule instanceof CSSStyleRule &&
                (rule.selectorText.includes(":root") ||
                    used(rule.selectorText)),
        ),
    );
    // Drop CSS variables nothing reads, until none are left to drop
    for (let removed = true; removed;) {
        removed = false;
        const text =
            rules.map((rule) => rule.cssText).join() +
            svg.innerHTML.replace(/<style[\s\S]*?<\/style>/g, "");
        for (const { style } of rules)
            for (const name of [...style])
                if (name.startsWith("--") && !text.includes(`var(${name}`)) {
                    style.removeProperty(name);
                    removed = true;
                }
    }
    let css = rules
        .filter((rule) => rule.style.length)
        .map((rule) => rule.cssText)
        .join("\n");
    if (Object.keys(links).length)
        css +=
            "\na:hover rect, a:focus-visible rect { stroke-width: 3px !important; }\na:focus { outline: none; }";
    svg.querySelectorAll("style").forEach((node) => node.remove());
    const style = document.createElementNS(svg.namespaceURI, "style");
    style.textContent = `\n${css}\n`;
    svg.prepend(style);
    for (const node of [svg, ...svg.querySelectorAll("*")])
        for (const { name } of [...node.attributes])
            if (name.startsWith("data-") && !css.includes(name))
                node.removeAttribute(name);
    for (const def of svg.querySelectorAll("defs > [id]"))
        if (!svg.innerHTML.includes(`url(#${def.id})`)) def.remove();
    const walker = document.createTreeWalker(svg, NodeFilter.SHOW_COMMENT);
    const comments = [];
    while (walker.nextNode()) comments.push(walker.currentNode);
    comments.forEach((node) => node.remove());
    svg.prepend(
        document.createComment(
            " Drawn with Archify (Apache-2.0). See NOTICE. ",
        ),
    );
    const out = document.createElement("pre");
    out.id = "out";
    out.textContent = encodeURIComponent(
        new XMLSerializer().serializeToString(svg).replace(/\n\s*\n+/g, "\n"),
    );
    document.body.replaceChildren(out);
}

const temp = fs.mkdtempSync(path.join(os.tmpdir(), "diagrams-"));
try {
    const sources = ["", "hi/"].flatMap((dir) =>
        fs
            .readdirSync(path.join(here, dir))
            .filter((f) => f.endsWith(".txt"))
            .map((f) => dir + f),
    );
    for (const file of sources) {
        const name = file.replace(".txt", "");
        const [first, ...lines] = fs
            .readFileSync(path.join(here, file), "utf8")
            .split(/\r?\n/)
            .filter(Boolean);
        const title = first.replace("title: ", "");
        const [diagram, links] = lines[0].startsWith("center: ")
            ? mindMap(title, lines)
            : [flow(title, lines), {}];
        const input = path.join(temp, `${name}.json`);
        fs.mkdirSync(path.dirname(input), { recursive: true });
        fs.writeFileSync(input, JSON.stringify(diagram));
        const result = spawnSync(
            process.execPath,
            [
                cli,
                "export-svg",
                diagram.diagram_type,
                input,
                path.join(temp, name),
                "--theme",
                "both",
            ],
            { encoding: "utf8" },
        );
        if (result.status)
            throw new Error(`${file}: ${result.stderr || result.stdout}`);

        for (const theme of ["light", "dark"]) {
            const page = path.join(temp, `${name}-${theme}.html`);
            const svg = fs
                .readFileSync(path.join(temp, `${name}-${theme}.svg`), "utf8")
                .replace(/^<\?xml.*?\?>\s*/, "")
                .replace(/<!\[CDATA\[|\]\]>/g, "");
            fs.writeFileSync(
                page,
                `<!doctype html><meta charset="utf-8"><body>${svg}<script>(${clean})(${JSON.stringify(links)})</script>`,
            );
            const dom = spawnSync(
                chrome,
                [
                    "--headless=new",
                    `--user-data-dir=${path.join(temp, "chrome")}`,
                    "--dump-dom",
                    pathToFileURL(page).href,
                ],
                { encoding: "utf8", maxBuffer: 1e8 },
            ).stdout;
            const text = dom.match(/<pre id="out">([^<]+)/)?.[1];
            if (!text) throw new Error(`${file}: Chrome returned no SVG`);
            const target = path.join(here, "svg", `${name}-${theme}.svg`);
            fs.writeFileSync(target, `${decodeURIComponent(text)}\n`);
            console.log(
                `${name}-${theme}.svg ${Math.round(fs.statSync(target).size / 1024)} KB`,
            );
        }
    }
} finally {
    // Chrome can hold its profile open for a moment on Windows
    fs.rmSync(temp, {
        recursive: true,
        force: true,
        maxRetries: 10,
        retryDelay: 200,
    });
}
