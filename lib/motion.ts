// Lee los tokens de movimiento desde CSS (app/tokens.css) para las cifras animadas.
// Así `--motion-scale` y las duraciones se cambian en un solo sitio.
const FALLBACK = { scale: 1.25, easeOut: "cubic-bezier(0.23,1,0.32,1)" };

function cssVar(name: string): string {
  if (typeof document === "undefined") return "";
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function ms(name: string, fallback: number): number {
  const raw = cssVar(name);
  const n = parseFloat(raw);
  if (Number.isNaN(n)) return fallback;
  return raw.endsWith("ms") ? n : raw.endsWith("s") ? n * 1000 : n;
}

export type NumberKind = "kpi" | "stock";

/** Temporización para NumberFlow: duración base (ms) × --motion-scale. */
export function numberTiming(kind: NumberKind) {
  const scaleRaw = parseFloat(cssVar("--motion-scale"));
  const scale = Number.isNaN(scaleRaw) ? FALLBACK.scale : scaleRaw;
  const base = kind === "kpi" ? ms("--dur-number", 400) : ms("--dur-stock", 250);
  const easing = cssVar("--ease-out") || FALLBACK.easeOut;
  const timing = { duration: Math.round(base * scale), easing };
  return { transformTiming: timing, spinTiming: timing, opacityTiming: { duration: Math.round(base * scale * 0.5), easing } };
}
