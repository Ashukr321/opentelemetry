export const LANGUAGES = { en: "English", hi: "हिन्दी" } as const;
export type Lang = keyof typeof LANGUAGES;

/** The same page in another language: "/docs/x" and "/hi/docs/x". */
export function localePath(path: string, lang: Lang) {
    const bare = path.replace(/^\/hi(?=\/|$)/, "") || "/";
    if (lang === "en") return bare;
    return bare === "/" ? "/hi" : `/hi${bare}`;
}

/** Links search engines to both versions of a page. */
export const alternatesFor = (path: string, lang: Lang) => ({
    canonical: localePath(path, lang),
    languages: {
        en: localePath(path, "en"),
        hi: localePath(path, "hi"),
        "x-default": localePath(path, "en"),
    },
});

/** Runs before first paint: the bare home page opens in the saved language. */
export const languageScript = `try{if(location.pathname==="/"&&localStorage.getItem("lang")==="hi")location.replace("/hi")}catch{}`;

const en = {
    description:
        "Learn OpenTelemetry from zero: traces, metrics, logs, the Collector and OTLP, with real-world scenarios, a hands-on lab and interview questions.",
    count: (topics: number, categories: number) =>
        `${topics} topics · ${categories} categories`,
    start: "Start reading",
    mindMap: "Mind map",
    mindMapHint: "Select a section to open it.",
    mindMapLabel: "Mind map of all sections",
    mindMapFallback: "The same sections are listed below.",
    topics: "Topics",
    language: "Language",
    search: "Search",
    searchTopics: "Search topics…",
    noResults: "No topics found.",
    toggleSidebar: "Toggle sidebar",
    closeSidebar: "Close sidebar",
    toggleTheme: "Toggle theme",
    zoom: "Page zoom",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    zoomReset: "Reset zoom",
    breadcrumb: "Breadcrumb",
    pager: "Previous and next topic",
    previous: "Previous",
    next: "Next",
    tryIt: "Try it",
    fullScreen: "Open full screen",
    fullSize: "Open full size",
    unwritten: "This topic is still being written.",
    /** Translated section names by slug. English uses the folder name. */
    categories: {} as Record<string, string>,
};

const hi: typeof en = {
    description:
        "OpenTelemetry शुरू से सीखें: traces, metrics, logs, Collector और OTLP, असली उदाहरणों, hands-on lab और इंटरव्यू के सवालों के साथ।",
    count: (topics, categories) => `${topics} विषय · ${categories} भाग`,
    start: "पढ़ना शुरू करें",
    mindMap: "माइंड मैप",
    mindMapHint: "किसी भाग को खोलने के लिए उसे चुनें।",
    mindMapLabel: "सभी भागों का माइंड मैप",
    mindMapFallback: "यही भाग नीचे सूची में भी हैं।",
    topics: "विषय",
    language: "भाषा",
    search: "खोजें",
    searchTopics: "विषय खोजें…",
    noResults: "कोई विषय नहीं मिला।",
    toggleSidebar: "साइडबार खोलें या बंद करें",
    closeSidebar: "साइडबार बंद करें",
    toggleTheme: "थीम बदलें",
    zoom: "पेज ज़ूम",
    zoomIn: "ज़ूम बढ़ाएँ",
    zoomOut: "ज़ूम घटाएँ",
    zoomReset: "ज़ूम रीसेट करें",
    breadcrumb: "आप यहाँ हैं",
    pager: "पिछला और अगला विषय",
    previous: "पिछला",
    next: "अगला",
    tryIt: "खुद आज़माएँ",
    fullScreen: "पूरी स्क्रीन पर खोलें",
    fullSize: "बड़े आकार में खोलें",
    unwritten: "यह विषय अभी लिखा जा रहा है।",
    categories: {
        introduction: "परिचय",
        "core-concepts": "मूल बातें",
        "key-components": "मुख्य हिस्से",
        "hands-on": "खुद करके सीखें",
        "real-world-scenarios": "असली उदाहरण",
        "ai-and-opentelemetry": "AI और OpenTelemetry",
        reference: "संदर्भ",
    },
};

export const ui: Record<Lang, typeof en> = { en, hi };
