import path from "node:path";
import { assets, readAsset } from "@/lib/content";

export const dynamic = "force-static";
export const dynamicParams = false;

const TYPES: Record<string, string> = {
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".gif": "image/gif",
    ".html": "text/html; charset=utf-8",
};

export const generateStaticParams = () =>
    assets.map((file) => ({ path: file.split("/") }));

export async function GET(
    _request: Request,
    { params }: { params: Promise<{ path: string[] }> },
) {
    const file = (await params).path.map(decodeURIComponent).join("/");
    if (!assets.includes(file)) return new Response(null, { status: 404 });
    return new Response(new Uint8Array(readAsset(file)), {
        headers: {
            "Content-Type": TYPES[path.extname(file).toLowerCase()],
        },
    });
}
