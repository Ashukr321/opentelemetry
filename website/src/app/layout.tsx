import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { ServiceWorker } from "@/components/service-worker";
import { languageScript, ui } from "@/lib/i18n";
import { site } from "@/lib/site";
import { zoomScript } from "@/lib/zoom";
import "./globals.css";

export const metadata: Metadata = {
    metadataBase: new URL(site.url),
    title: { default: site.name, template: `%s | ${site.name}` },
    description: ui.en.description,
    applicationName: site.name,
    keywords: [
        "OpenTelemetry",
        "OTel",
        "observability",
        "distributed tracing",
        "OTLP",
        "OpenTelemetry Collector",
        "OpenTelemetry interview questions",
    ],
    openGraph: {
        type: "website",
        siteName: site.name,
        title: site.name,
        description: ui.en.description,
        url: "/",
    },
    twitter: {
        card: "summary",
        title: site.name,
        description: ui.en.description,
    },
    appleWebApp: { capable: true, title: site.shortName },
};

export const viewport: Viewport = {
    themeColor: [
        { media: "(prefers-color-scheme: light)", color: "#ffffff" },
        { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
    ],
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" className="dark" suppressHydrationWarning>
            <body>
                <Script id="theme" strategy="beforeInteractive">
                    {`try{if(localStorage.getItem("theme")==="light")document.documentElement.classList.remove("dark")}catch{}`}
                </Script>
                <Script id="language" strategy="beforeInteractive">
                    {languageScript}
                </Script>
                <Script id="zoom" strategy="beforeInteractive">
                    {zoomScript}
                </Script>
                {children}
                <ServiceWorker />
            </body>
        </html>
    );
}
