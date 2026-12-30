import Link from "next/link";

export function MessagePage({
    title,
    text,
    children,
}: {
    title: string;
    text: string;
    children?: React.ReactNode;
}) {
    return (
        <main className="flex min-h-dvh flex-col items-center justify-center px-4 text-center">
            <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
            <p className="text-subtle mt-3 max-w-md">{text}</p>
            <div className="mt-6 flex gap-3">
                {children}
                <Link
                    href="/"
                    className="bg-foreground text-background rounded-lg px-4 py-2 text-sm font-medium transition-opacity hover:opacity-85"
                >
                    Go to the home page
                </Link>
            </div>
        </main>
    );
}
