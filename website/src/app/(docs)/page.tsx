import type { Metadata } from "next";
import { HomePage } from "@/components/home-page";
import { alternatesFor } from "@/lib/i18n";

export const metadata: Metadata = { alternates: alternatesFor("/", "en") };

export default function Page() {
    return <HomePage lang="en" />;
}
