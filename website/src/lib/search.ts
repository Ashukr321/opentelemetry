/** Every typed word must appear. cmdk's own fuzzy match is too generous. */
export function matchAllWords(
    value: string,
    search: string,
    keywords?: string[],
) {
    const text = [value, ...(keywords ?? [])]
        .join(" ")
        .normalize("NFC")
        .toLowerCase();
    return search
        .normalize("NFC")
        .toLowerCase()
        .split(/\s+/)
        .every((word) => text.includes(word))
        ? 1
        : 0;
}
