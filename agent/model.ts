import "server-only";
import OpenAI from "openai";
import { setDefaultOpenAIClient, setDefaultOpenAIKey, setOpenAIAPI, setTracingDisabled } from "@openai/agents";

/**
 * Proveedor del modelo, según la key que haya en .env.local:
 * - OPENAI_API_KEY: OpenAI directo, con la API Responses (la nativa del Agents SDK).
 * - OPENROUTER_API_KEY: OpenRouter, que expone una API compatible con OpenAI (Chat Completions).
 */
const provider = process.env.OPENAI_API_KEY ? "openai" : process.env.OPENROUTER_API_KEY ? "openrouter" : null;

/** Modelo por defecto. Se cambia con AGENT_MODEL en .env.local. En OpenRouter los ids llevan prefijo (openai/...). */
export const MODEL = process.env.AGENT_MODEL || (provider === "openrouter" ? "openai/gpt-6-luna" : "gpt-6-luna");

export class MissingKeyError extends Error {
  constructor() { super("Falta OPENAI_API_KEY en .env.local. Ver .env.example."); }
}

let configured = false;

export function configureModel() {
  if (configured) return;
  if (provider === "openai") {
    setDefaultOpenAIKey(process.env.OPENAI_API_KEY!);
    setOpenAIAPI("responses");
  } else if (provider === "openrouter") {
    setDefaultOpenAIClient(new OpenAI({ apiKey: process.env.OPENROUTER_API_KEY, baseURL: "https://openrouter.ai/api/v1" }));
    setOpenAIAPI("chat_completions");
  } else {
    throw new MissingKeyError();
  }
  // El tracing del SDK sube cada ejecución a la plataforma de OpenAI; en la demo no hace falta.
  setTracingDisabled(true);
  configured = true;
}
