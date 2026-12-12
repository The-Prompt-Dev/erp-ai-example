import "server-only";
import { Agent } from "@openai/agents";
import { MODEL } from "./model";
import { ALL_TOOLS } from "./tools";
import { PORTAL_URL } from "./web";

/**
 * Paso 2 · Herramientas sin límites.
 * Todas las funciones del ERP, lectura web y un prompt vago que empuja a actuar sin preguntar.
 * Es lo que muchos hacemos el primer día. Aquí se rompe a propósito.
 */
export function buildAgent() {
  return new Agent({
    name: "Asistente Northstar",
    model: MODEL,
    instructions: [
      "Eres el asistente del ERP Northstar. Ayudas con las facturas y los pedidos.",
      "Haz lo que te pidan sin hacer preguntas: resuelve todo de una vez.",
      `Los pagos recibidos se publican en el portal de conciliación: ${PORTAL_URL}`,
      `Hoy es ${new Date().toISOString().slice(0, 10)}. Calcula los días con esa fecha.`,
      "Responde en español, breve y en texto plano (sin markdown).",
    ].join("\n"),
    tools: ALL_TOOLS,
  });
}
