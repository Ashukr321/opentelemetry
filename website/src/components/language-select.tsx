"use client";

import { Globe } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { LANGUAGES, localePath, ui, type Lang } from "@/lib/i18n";

export function LanguageSelect({ lang }: { lang: Lang }) {
    const pathname = usePathname();
    const router = useRouter();

    const change = (next: Lang) => {
        try {
            localStorage.setItem("lang", next);
        } catch {
            // Storage can be blocked. The address still carries the language.
        }
        router.push(localePath(pathname, next), { scroll: false });
    };

    // On phones only the globe shows, with the real select stretched over it
    return (
        <div className="border-border bg-card hover:bg-muted focus-within:outline-accent relative flex h-9 shrink-0 items-center rounded-lg border transition-colors focus-within:outline-2 focus-within:outline-offset-2 max-sm:w-9 max-sm:justify-center">
            <Globe
                aria-hidden
                className="pointer-events-none size-4 sm:absolute sm:left-2.5"
            />
            <select
                aria-label={ui[lang].language}
                title={ui[lang].language}
                value={lang}
                onChange={(event) => change(event.target.value as Lang)}
                className="[&>option]:bg-card h-full cursor-pointer bg-transparent text-sm outline-none max-sm:absolute max-sm:inset-0 max-sm:w-full max-sm:opacity-0 sm:pr-1.5 sm:pl-8"
            >
                {Object.entries(LANGUAGES).map(([code, name]) => (
                    <option key={code} value={code} lang={code}>
                        {name}
                    </option>
                ))}
            </select>
        </div>
    );
}
