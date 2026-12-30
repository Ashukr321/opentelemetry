"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function ServiceWorker() {
    const pathname = usePathname();

    useEffect(() => {
        if (process.env.NODE_ENV !== "production") return;
        if (!("serviceWorker" in navigator)) return;
        navigator.serviceWorker.register("/sw.js").catch(() => {});
        // Sidebar clicks load no document, so ask the worker to save the page
        navigator.serviceWorker.ready.then((registration) =>
            registration.active?.postMessage({ visited: pathname }),
        );
    }, [pathname]);

    return null;
}
