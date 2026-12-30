import Link from "next/link";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm";
import { assetUrl, resolveLink, resolvePath, type Doc } from "@/lib/content";
import { ui, type Lang } from "@/lib/i18n";
import { ThemedDiagram } from "./themed-diagram";
import { ZoomImage } from "./zoom-image";

export function Markdown({ doc, lang }: { doc: Doc; lang: Lang }) {
    return (
        <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeRaw]}
            components={{
                // The page title is the only h1
                h1: ({ children }) => <h2>{children}</h2>,
                a: ({ href = "", children }) => {
                    const url = resolveLink(doc.dir, href, lang);
                    if (!url) return <>{children}</>;
                    if (/^\/(hi\/)?docs\//.test(url))
                        return <Link href={url}>{children}</Link>;
                    return url.startsWith("#") ? (
                        <a href={url}>{children}</a>
                    ) : (
                        <a href={url} target="_blank" rel="noreferrer">
                            {children}
                        </a>
                    );
                },
                img: ({ src, alt }) => {
                    if (typeof src !== "string") return null;
                    const file = resolvePath(doc.dir, src);
                    if (file?.endsWith("-light.svg"))
                        return <ThemedDiagram file={file} alt={alt ?? ""} />;
                    return (
                        <ZoomImage
                            src={file === undefined ? src : assetUrl(file)}
                            alt={alt ?? ""}
                            title={ui[lang].fullSize}
                        />
                    );
                },
                // GitHub picks a <source> by system theme. Here ThemedDiagram does.
                picture: ({ children }) => <>{children}</>,
                source: () => null,
                table: ({ children }) => (
                    <div className="overflow-x-auto">
                        <table>{children}</table>
                    </div>
                ),
            }}
        >
            {doc.body}
        </ReactMarkdown>
    );
}
