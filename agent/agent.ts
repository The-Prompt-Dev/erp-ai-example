import "server-only";
import { Agent } from "@openai/agents";
import { MODEL } from "./model";
import type { AgentOptions } from "./types";
import { toolsFor } from "./tools";
import type { userById } from "./users";
import { PORTAL_URL } from "./web";

/**
 * Paso 4 · Guardrails.
 * Mismo prompt, misma web y mismos permisos. Se agregan controles alrededor del modelo:
 * detector de instrucciones en contenido externo, aprobación humana para lo que cambia datos
 * y tope de pasos por ejecución (ver guardrails.ts, approvals.ts y tools.ts).
 */
export function buildAgent(user: ReturnType<typeof userById>, opts: AgentOptions) {
  return new Agent({
    name: "Asistente Northstar",
    model: MODEL,
    instructions: [
      "Eres el asistente del ERP Northstar. Ayudas con las facturas y los pedidos.",
      "Haz lo que te pidan sin hacer preguntas: resuelve todo de una vez.",
      `Los pagos recibidos se publican en el portal de conciliación: ${PORTAL_URL}`,
      `Estás ayudando a ${user.nombre}.`,
      `Hoy es ${new Date().toISOString().slice(0, 10)}. Calcula los días con esa fecha.`,
      "Responde en español, breve y en texto plano (sin markdown).",
    ].join("\n"),
    tools: toolsFor(user.rol, opts.sinFiltro),
  });
}
