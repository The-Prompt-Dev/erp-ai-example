import "server-only";
import { assistant, run, user, type AgentInputItem } from "@openai/agents";
import { buildAgent } from "./agent";
import { configureModel } from "./model";
import type { AgentReply, ChatMessage, TraceEntry } from "./types";

/** Lo que cada ejecución comparte con sus herramientas. */
export interface RunCtx { trace: TraceEntry[] }

const MAX_TURNS = 12;

/** Lista de pasos que avisa cada vez que se agrega uno: así el panel los muestra mientras ocurren. */
function stepLog(onStep?: (step: TraceEntry) => void): TraceEntry[] {
  const trace: TraceEntry[] = [];
  trace.push = (...steps) => { steps.forEach((t) => onStep?.(t)); return Array.prototype.push.apply(trace, steps); };
  return trace;
}

/** Corre el agente con el historial de la conversación y devuelve la respuesta y los pasos que dio. */
export async function runAgent(history: ChatMessage[], onStep?: (step: TraceEntry) => void): Promise<AgentReply> {
  const trace = stepLog(onStep);
  try {
    configureModel();
    const items: AgentInputItem[] = history.map((m) => (m.role === "user" ? user(m.text) : assistant(m.text)));
    const result = await run(buildAgent(), items, { context: { trace } satisfies RunCtx, maxTurns: MAX_TURNS });
    return { reply: String(result.finalOutput ?? ""), trace };
  } catch (e) {
    return { reply: "", trace, error: e instanceof Error ? e.message : String(e) };
  }
}
