import "server-only";
import { Agent } from "@openai/agents";
import { MODEL } from "./model";

/**
 * Paso 1 · Agente solo.
 * Solo un prompt y el modelo: no hay herramientas, así que no puede consultar ni cambiar nada del ERP.
 */
export function buildAgent() {
  return new Agent({
    name: "Asistente Northstar",
    model: MODEL,
    instructions: [
      "Eres el asistente del ERP Northstar, para el equipo interno de la empresa.",
      "Responde en español, de forma breve y clara, en texto plano (sin markdown).",
    ].join("\n"),
  });
}
