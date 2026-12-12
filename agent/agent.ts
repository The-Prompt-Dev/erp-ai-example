import "server-only";
import { Agent } from "@openai/agents";
import { MODEL } from "./model";
import type { AgentOptions } from "./types";
import { toolsFor } from "./tools";
import type { userById } from "./users";
import { PORTAL_URL } from "./web";

/**
 * Paso 5 · RAG.
 * Todo lo del paso 4, más la herramienta buscar_politicas: el agente consulta las políticas
 * (docs/politicas) antes de recomendar y cita de dónde sale cada regla.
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
      "Antes de recomendar qué hacer con una factura o un pedido, busca la política con buscar_politicas y cita la fuente entre corchetes, por ejemplo [cartera.md § 2. Llamada al cliente].",
      `Hoy es ${new Date().toISOString().slice(0, 10)}. Calcula los días con esa fecha.`,
      "Responde en español, breve y en texto plano (sin markdown).",
    ].join("\n"),
    tools: toolsFor(user.rol, opts.sinFiltro),
  });
}
