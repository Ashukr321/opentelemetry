import { expect, it } from "vitest";
import { DEFAULT_ZOOM, parseZoom, zoomIn, zoomOut } from "@/lib/zoom";

it("zoom steps by 10%, stops at both limits and resets to 100%", () => {
    expect(zoomIn(100)).toBe(110);
    expect(zoomOut(100)).toBe(90);
    expect(zoomIn(160)).toBe(160);
    expect(zoomOut(70)).toBe(70);
    expect(DEFAULT_ZOOM).toBe(100);
    expect(parseZoom("120%")).toBe(120);
    for (const invalid of [null, "", "abc", "500%", "10%", "115%", "120"])
        expect(parseZoom(invalid)).toBe(100);
});
