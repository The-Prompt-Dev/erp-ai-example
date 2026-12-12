import type { AgentReply, TraceEntry } from "@/agent/types";

/** Llama a POST /api/agent y entrega cada paso del agente apenas llega. Devuelve la respuesta final. */
export async function streamAgent(body: object, onStep: (step: TraceEntry) => void): Promise<AgentReply> {
  const res = await fetch("/api/agent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!res.ok || !res.body) return { reply: "", trace: [], error: `Error ${res.status} al llamar al agente.` };
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += value;
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? ""; // la última línea puede llegar incompleta
    for (const line of lines.filter(Boolean)) {
      const msg = JSON.parse(line) as { type: "step"; step: TraceEntry } | { type: "done"; reply: AgentReply };
      if (msg.type === "step") onStep(msg.step);
      else return msg.reply;
    }
  }
  return { reply: "", trace: [], error: "El agente cortó la conexión sin responder." };
}
