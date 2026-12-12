// Formato con Intl en es-CO. Importable desde servidor y cliente.
export const LOCALE = "es-CO";
export const TIME_ZONE = "America/Bogota";

// La semilla está en USD: se conserva la moneda y las cifras, solo cambia el formato.
// Sin anotación de tipo a propósito: NumberFlow acepta un subconjunto de Intl.NumberFormatOptions.
export const MONEY_FORMAT = {
  style: "currency" as const,
  currency: "USD",
  maximumFractionDigits: 0,
};

const moneyFmt = new Intl.NumberFormat(LOCALE, MONEY_FORMAT);
const numberFmt = new Intl.NumberFormat(LOCALE);

export const fmtMoney = (n: number) => moneyFmt.format(n);
export const fmtNumber = (n: number) => numberFmt.format(n);

// es-CO entrega "10 de dic de 2026"; se arma "10 dic 2026" a partir de las partes.
function dateParts(d: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "short", year: "numeric", timeZone }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("day")} ${get("month")} ${get("year")}`;
}

/** Fecha ISO "2026-12-10" -> "10 dic 2026" (sin desfase de zona horaria). */
export function fmtDate(iso: string): string {
  return dateParts(new Date(`${iso}T12:00:00Z`), "UTC");
}

/** Instante ISO -> "11 dic 2026, 18:13" en hora de Colombia. */
export function fmtDateTime(iso: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  const time = new Intl.DateTimeFormat(LOCALE, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: TIME_ZONE }).format(d);
  return `${dateParts(d, TIME_ZONE)}, ${time}`;
}

/** "viernes, 11 de diciembre de 2026" */
export function fmtLongToday(d = new Date()): string {
  return new Intl.DateTimeFormat(LOCALE, { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: TIME_ZONE }).format(d);
}

/** Dinero en centavos enteros (como lo guardan los servicios) -> "US$ 9.200". */
export const fmtCents = (cents: number) => fmtMoney(cents / 100);
/** Alias de la capa de servicios (antes en-US). Mismo formato que el resto de la interfaz. */
export const money = fmtCents;
