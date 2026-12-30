import type { Metadata } from "next";
import { HomePage } from "@/components/home-page";
import { alternatesFor, ui } from "@/lib/i18n";
import { site } from "@/lib/site";

const { description } = ui.hi;

export const metadata: Metadata = {
    description,
    alternates: alternatesFor("/", "hi"),
    openGraph: {
        type: "website",
        locale: "hi_IN",
        siteName: site.name,
        title: site.name,
        description,
        url: "/hi",
    },
    twitter: { card: "summary", title: site.name, description },
};

export default function Page() {
    return <HomePage lang="hi" />;
}
