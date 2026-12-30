"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { NavCategory } from "@/lib/content";

type Props = { onNavigate: () => void };

export function SidebarNav({
    nav,
    onNavigate,
}: Props & { nav: NavCategory[] }) {
    const pathname = usePathname();
    return (
        <nav className="flex-1 overflow-y-auto pb-6">
            {nav.map((category) => (
                <Category
                    key={category.slug}
                    category={category}
                    pathname={pathname}
                    onNavigate={onNavigate}
                />
            ))}
        </nav>
    );
}

function Category({
    category,
    pathname,
    onNavigate,
}: Props & { category: NavCategory; pathname: string }) {
    const isActive = category.groups.some((group) =>
        group.docs.some((doc) => doc.href === pathname),
    );
    // A manual toggle lasts until the reader enters or leaves this category
    const [toggled, setToggled] = useState<{
        open: boolean;
        whileActive: boolean;
    }>();
    const open = toggled?.whileActive === isActive ? toggled.open : isActive;
    const listId = `nav-${category.slug}`;

    return (
        <div className="border-border border-b">
            <button
                type="button"
                aria-expanded={open}
                aria-controls={listId}
                onClick={() =>
                    setToggled({ open: !open, whileActive: isActive })
                }
                className="hover:bg-muted flex w-full items-center justify-between px-4 py-2.5 text-left text-sm font-medium transition-colors"
            >
                {category.title}
                <ChevronRight
                    aria-hidden
                    className={`size-4 shrink-0 transition-transform duration-300 ${open ? "rotate-90" : ""}`}
                />
            </button>
            <div
                id={listId}
                inert={!open}
                className={`grid transition-[grid-template-rows,opacity] duration-300 ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0"}`}
            >
                <div className="overflow-hidden">
                    <div className="border-border mb-2 ml-5 border-l pl-2">
                        {category.groups.map((group) => (
                            <div key={group.title ?? ""}>
                                {group.title && (
                                    <p className="text-subtle px-2 pt-3 pb-1 text-xs font-semibold tracking-wide [font-variant-caps:all-small-caps]">
                                        {group.title}
                                    </p>
                                )}
                                {group.docs.map((doc) => (
                                    <Link
                                        key={doc.href}
                                        href={doc.href}
                                        onClick={onNavigate}
                                        aria-current={
                                            doc.href === pathname
                                                ? "page"
                                                : undefined
                                        }
                                        className="text-subtle hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:text-foreground block rounded-l-md px-2 py-1.5 text-sm transition-colors aria-[current=page]:font-medium"
                                    >
                                        {doc.title}
                                    </Link>
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
