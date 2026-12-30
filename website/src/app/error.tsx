"use client";

import { MessagePage } from "@/components/message-page";

export default function ErrorPage({ reset }: { reset: () => void }) {
    return (
        <MessagePage
            title="Something went wrong · कुछ गड़बड़ हो गई"
            text="Try loading the page again. पेज को दोबारा खोलकर देखें।"
        >
            <button
                type="button"
                onClick={reset}
                className="border-border hover:bg-muted rounded-lg border px-4 py-2 text-sm font-medium transition-colors"
            >
                Try again
            </button>
        </MessagePage>
    );
}
