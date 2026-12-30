"use client";

import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import type { NavCategory } from "@/lib/content";
import { ui, type Lang } from "@/lib/i18n";
import { matchAllWords } from "@/lib/search";

export function SearchDialog({
    lang,
    nav,
    open,
    onOpenChange,
    onNavigate,
}: {
    lang: Lang;
    nav: NavCategory[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onNavigate: () => void;
}) {
    const router = useRouter();
    return (
        <Command.Dialog
            open={open}
            onOpenChange={onOpenChange}
            label={ui[lang].searchTopics}
            filter={matchAllWords}
            loop
            overlayClassName="fixed inset-0 z-50 bg-black/60"
            contentClassName="bg-card border-border fixed top-[12vh] left-1/2 z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-xl border shadow-2xl"
        >
            <Command.Input
                placeholder={ui[lang].searchTopics}
                className="border-border placeholder:text-subtle w-full border-b bg-transparent px-4 py-3.5 outline-none"
            />
            <Command.List className="max-h-[60vh] overflow-y-auto p-2">
                <Command.Empty className="text-subtle p-6 text-center text-sm">
                    {ui[lang].noResults}
                </Command.Empty>
                {nav.map((category) => (
                    <Command.Group
                        key={category.slug}
                        heading={category.title}
                        className="[&_[cmdk-group-heading]]:text-subtle [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium"
                    >
                        {category.groups.flatMap((group) =>
                            group.docs.map((doc) => (
                                <Command.Item
                                    key={doc.href}
                                    value={doc.href}
                                    keywords={[
                                        doc.title,
                                        group.title ?? "",
                                        category.title,
                                    ]}
                                    onSelect={() => {
                                        onOpenChange(false);
                                        onNavigate();
                                        router.push(doc.href);
                                    }}
                                    className="data-[selected=true]:bg-muted flex cursor-pointer items-center justify-between gap-4 rounded-md px-2 py-2 text-sm"
                                >
                                    {doc.title}
                                    <span className="text-subtle shrink-0 text-xs">
                                        {group.title ?? category.title}
                                    </span>
                                </Command.Item>
                            )),
                        )}
                    </Command.Group>
                ))}
            </Command.List>
        </Command.Dialog>
    );
}
