"use client";

import { RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { useSyncExternalStore } from "react";
import { ui, type Lang } from "@/lib/i18n";
import {
    DEFAULT_ZOOM,
    MAX_ZOOM,
    MIN_ZOOM,
    parseZoom,
    zoomIn,
    zoomOut,
} from "@/lib/zoom";

// The --zoom variable on <html> is the single source of truth
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};
const readZoom = () =>
    parseZoom(document.documentElement.style.getPropertyValue("--zoom"));

function setZoom(zoom: number) {
    document.documentElement.style.setProperty("--zoom", `${zoom}%`);
    try {
        localStorage.setItem("zoom", `${zoom}%`);
    } catch {
        // Storage can be blocked. The zoom still changes for this visit.
    }
    listeners.forEach((listener) => listener());
}

const button =
    "hover:bg-muted inline-flex h-full w-8 items-center justify-center transition-colors first:rounded-l-lg last:rounded-r-lg aria-disabled:cursor-not-allowed aria-disabled:opacity-40";

export function ZoomControls({ lang }: { lang: Lang }) {
    const t = ui[lang];
    const zoom = useSyncExternalStore(subscribe, readZoom, () => DEFAULT_ZOOM);
    return (
        <div
            role="group"
            aria-label={t.zoom}
            className="border-border bg-card flex h-9 shrink-0 items-center rounded-lg border max-[374px]:hidden"
        >
            <button
                type="button"
                aria-label={t.zoomOut}
                title={t.zoomOut}
                aria-disabled={zoom === MIN_ZOOM}
                onClick={() => setZoom(zoomOut(zoom))}
                className={button}
            >
                <ZoomOut className="size-4" />
            </button>
            <output className="w-12 text-center text-xs tabular-nums max-sm:hidden">
                {zoom}%
            </output>
            <button
                type="button"
                aria-label={t.zoomIn}
                title={t.zoomIn}
                aria-disabled={zoom === MAX_ZOOM}
                onClick={() => setZoom(zoomIn(zoom))}
                className={button}
            >
                <ZoomIn className="size-4" />
            </button>
            <button
                type="button"
                aria-label={t.zoomReset}
                title={t.zoomReset}
                onClick={() => setZoom(DEFAULT_ZOOM)}
                className={button}
            >
                <RotateCcw className="size-4" />
            </button>
        </div>
    );
}
