"use client";

import { Moon, PanelLeft, Search, Sun, Telescope, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { NavCategory } from "@/lib/content";
import { localePath, ui, type Lang } from "@/lib/i18n";
import { site } from "@/lib/site";
import { LanguageSelect } from "./language-select";
import { SearchDialog } from "./search-dialog";
import { SidebarNav } from "./sidebar-nav";
import { ZoomControls } from "./zoom-controls";

const DESKTOP = "(min-width: 1024px)";
const iconButton =
    "hover:bg-muted inline-flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors";

const noSubscription = () => () => {};
const useModifierKey = () =>
    useSyncExternalStore(
        noSubscription,
        () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl"),
        () => "Ctrl",
    );

function toggleTheme() {
    const dark = document.documentElement.classList.toggle("dark");
    try {
        localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
        // Storage can be blocked. The theme still changes for this visit.
    }
}

export function Shell({
    lang,
    nav,
    children,
}: {
    lang: Lang;
    nav: NavCategory[];
    children: React.ReactNode;
}) {
    const [desktopOpen, setDesktopOpen] = useState(true);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const modifier = useModifierKey();
    const t = ui[lang];

    // The root layout is shared, so the page language is set here
    useEffect(() => {
        document.documentElement.lang = lang;
    }, [lang]);

    const toggleSidebar = () =>
        window.matchMedia(DESKTOP).matches
            ? setDesktopOpen((open) => !open)
            : setMobileOpen((open) => !open);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            const modified = event.ctrlKey || event.metaKey;
            const typing =
                event.target instanceof HTMLElement &&
                (event.target.isContentEditable ||
                    event.target.matches("input, textarea, select"));

            if (event.code === "Escape") setMobileOpen(false);
            else if (event.altKey) return;
            else if (modified && event.code === "KeyK") {
                event.preventDefault();
                setSearchOpen(true);
            } else if (modified && event.code === "KeyB") {
                event.preventDefault();
                toggleSidebar();
            } else if (!modified && !typing && event.code === "Slash") {
                event.preventDefault();
                if (event.shiftKey) toggleSidebar();
                else setSearchOpen(true);
            }
        };
        // An open drawer must not leave the page inert after widening the window
        const desktop = window.matchMedia(DESKTOP);
        const closeDrawer = () => setMobileOpen(false);
        window.addEventListener("keydown", onKeyDown);
        desktop.addEventListener("change", closeDrawer);
        return () => {
            window.removeEventListener("keydown", onKeyDown);
            desktop.removeEventListener("change", closeDrawer);
        };
    }, []);

    return (
        <div lang={lang} className="flex min-h-dvh">
            <div
                aria-hidden
                onClick={() => setMobileOpen(false)}
                className={`fixed inset-0 z-30 bg-black/60 transition-opacity duration-300 lg:hidden ${mobileOpen ? "" : "pointer-events-none opacity-0"}`}
            />
            <aside
                id="sidebar"
                aria-label={t.topics}
                className={`bg-sidebar fixed inset-y-0 left-0 z-40 h-dvh w-64 shrink-0 overflow-hidden transition-[width,translate,visibility] duration-300 lg:sticky lg:top-0 lg:translate-x-0 ${
                    mobileOpen
                        ? ""
                        : "max-lg:invisible max-lg:-translate-x-full"
                } ${desktopOpen ? "lg:w-64" : "lg:invisible lg:w-0"}`}
            >
                <div className="border-border flex h-full w-64 flex-col border-r">
                    <div className="flex h-14 shrink-0 items-center justify-between pr-2 pl-4">
                        <Link
                            href={localePath("/", lang)}
                            onClick={() => setMobileOpen(false)}
                            className="flex items-center gap-2 font-semibold"
                        >
                            <Telescope
                                className="text-accent size-5"
                                aria-hidden
                            />
                            {site.shortName}
                        </Link>
                        <button
                            type="button"
                            aria-label={t.closeSidebar}
                            onClick={() => setMobileOpen(false)}
                            className={`${iconButton} lg:hidden`}
                        >
                            <X className="size-4" />
                        </button>
                    </div>
                    <SidebarNav
                        nav={nav}
                        onNavigate={() => setMobileOpen(false)}
                    />
                </div>
            </aside>

            <div className="min-w-0 flex-1" inert={mobileOpen}>
                <header className="border-border bg-background/80 sticky top-0 z-20 flex h-14 items-center gap-2 border-b px-3 backdrop-blur sm:px-4">
                    <button
                        type="button"
                        aria-label={t.toggleSidebar}
                        aria-controls="sidebar"
                        title={`${t.toggleSidebar} (${modifier} B)`}
                        onClick={toggleSidebar}
                        className={iconButton}
                    >
                        <PanelLeft className="size-4" />
                    </button>
                    <button
                        type="button"
                        onClick={() => setSearchOpen(true)}
                        className="border-border bg-card text-subtle hover:text-foreground flex h-9 w-full max-w-64 items-center gap-2 rounded-lg border px-3 text-sm whitespace-nowrap transition-colors"
                    >
                        <Search className="size-4 shrink-0" aria-hidden />
                        <span className="sm:hidden">{t.search}</span>
                        <span className="max-sm:hidden">{t.searchTopics}</span>
                        <kbd className="bg-muted border-border ml-auto rounded border px-1.5 text-xs max-sm:hidden">
                            {modifier} K
                        </kbd>
                    </button>
                    <div className="ml-auto flex items-center gap-2">
                        <ZoomControls lang={lang} />
                        <LanguageSelect lang={lang} />
                        <button
                            type="button"
                            aria-label={t.toggleTheme}
                            onClick={toggleTheme}
                            className={iconButton}
                        >
                            <Moon className="hidden size-4 dark:block" />
                            <Sun className="size-4 dark:hidden" />
                        </button>
                    </div>
                </header>
                <main className="[zoom:var(--zoom,100%)]">{children}</main>
            </div>
            <SearchDialog
                lang={lang}
                nav={nav}
                open={searchOpen}
                onOpenChange={setSearchOpen}
                onNavigate={() => setMobileOpen(false)}
            />
        </div>
    );
}
