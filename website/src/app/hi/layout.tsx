import { Shell } from "@/components/shell";
import { navFor } from "@/lib/content";

export default function HindiLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <Shell lang="hi" nav={navFor.hi}>
            {children}
        </Shell>
    );
}
