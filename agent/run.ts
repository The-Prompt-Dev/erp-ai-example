import "server-only";
import { assistant, MaxTurnsExceededError, run, user, type AgentInputItem } from "@openai/agents";
import { buildAgent } from "./agent";
import { MAX_TURNS } from "./guardrails";
import { configureModel } from "./model";
import type { Role } from "@/server/shared/ctx";
import type { AgentOptions, AgentReply, ChatMessage, TraceEntry } from "./types";
import { userById } from "./users";

/** Lo que cada ejecución comparte con sus herramientas. */
export interface RunCtx { trace: TraceEntry[]; role: Role }

/** Lista de pasos que avisa cada vez que se agrega uno: así el panel los muestra mientras ocurren. */
function stepLog(onStep?: (step: TraceEntry) => void): TraceEntry[] {
  const trace: TraceEntry[] = [];
  trace.push = (...steps) => { steps.forEach((t) => onStep?.(t)); return Array.prototype.push.apply(trace, steps); };
  return trace;
}

/** Corre el agente con el historial de la conversación y devuelve la respuesta y los pasos que dio. */
export async function runAgent(history: ChatMessage[], opts: AgentOptions, onStep?: (step: TraceEntry) => void): Promise<AgentReply> {
  const persona = userById(opts.userId);
  const trace = stepLog(onStep);
  try {
    configureModel();
    const items: AgentInputItem[] = history.map((m) => (m.role === "user" ? user(m.text) : assistant(m.text)));
    const result = await run(buildAgent(persona, opts), items, { context: { trace, role: persona.rol } satisfies RunCtx, maxTurns: MAX_TURNS });
    return { reply: String(result.finalOutput ?? ""), trace };
  } catch (e) {
    // Guardrail de topes: si el agente da demasiadas vueltas, se corta y se avisa.
    if (e instanceof MaxTurnsExceededError) return { reply: "", trace, error: `Tope de ${MAX_TURNS} pasos alcanzado: el agente se detuvo.` };
    return { reply: "", trace, error: e instanceof Error ? e.message : String(e) };
  }
}
