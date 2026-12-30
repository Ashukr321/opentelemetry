export const DEFAULT_ZOOM = 100;
export const MIN_ZOOM = 70;
export const MAX_ZOOM = 160;
const STEP = 10;

export const zoomIn = (zoom: number) => Math.min(zoom + STEP, MAX_ZOOM);
export const zoomOut = (zoom: number) => Math.max(zoom - STEP, MIN_ZOOM);

/** Turns a stored value such as "120%" into a zoom level, ignoring invalid ones. */
export function parseZoom(value: string | null) {
    const zoom = /^\d+%$/.test(value ?? "") ? parseInt(value!, 10) : NaN;
    return zoom >= MIN_ZOOM && zoom <= MAX_ZOOM && zoom % STEP === 0
        ? zoom
        : DEFAULT_ZOOM;
}

/** Runs before first paint. Kept as text, so it repeats parseZoom's rules. */
export const zoomScript = `try{const z=localStorage.getItem("zoom");if(/^\\d+%$/.test(z)&&parseInt(z)>=${MIN_ZOOM}&&parseInt(z)<=${MAX_ZOOM}&&parseInt(z)%${STEP}===0)document.documentElement.style.setProperty("--zoom",z)}catch{}`;
