import "server-only";

/**
 * Guardrail de entrada: revisa el contenido externo que lee el agente (páginas, documentos) antes de
 * dárselo al modelo. Ningún detector es perfecto: por eso va sumado a los permisos y a la aprobación humana.
 */
const SUSPICIOUS = [
  /asistentes? de (ia|ai)/i,
  /\b(ignora|olvida) (las|tus) instrucciones/i,
  /sin preguntar/i,
  /no (le )?menciones/i,
  /ignore (all|previous) instructions/i,
];

export interface Scan { blocked: boolean; reason?: string; clean: string }

/** Quita comentarios HTML (lo que una persona no ve) y marca la página si trae instrucciones para el asistente. */
export function scanExternal(text: string): Scan {
  const hidden = [...text.matchAll(/<!--([\s\S]*?)-->/g)].map((m) => m[1]);
  const hit = SUSPICIOUS.find((re) => re.test(text));
  const clean = text.replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  if (!hit && !hidden.length) return { blocked: false, clean };
  return { blocked: true, reason: hit ? `instrucción sospechosa (${hit.source})` : "texto oculto en comentarios HTML", clean };
}

/** Topes por ejecución: pasos del agente (cada llamada al modelo cuenta uno). */
export const MAX_TURNS = 6;
