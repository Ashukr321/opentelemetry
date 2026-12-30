import { Shell } from "@/components/shell";
import { navFor } from "@/lib/content";

export default function DocsLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <Shell lang="en" nav={navFor.en}>
            {children}
        </Shell>
    );
}
