import { revalidatePath } from "next/cache";
import { runAgent } from "@/agent/run";
import type { AgentOptions, ChatMessage } from "@/agent/types";

/**
 * POST /api/agent: corre el agente y responde en streaming, una línea JSON por evento.
 * Cada paso (herramienta, argumentos, resultado) sale apenas ocurre; al final llega la respuesta completa.
 * Corre en el servidor: la API key nunca llega al navegador.
 */
export async function POST(req: Request) {
  const { history, opts } = (await req.json()) as { history: ChatMessage[]; opts: AgentOptions };
  const enc = new TextEncoder();
  const body = new ReadableStream({
    async start(out) {
      const send = (msg: object) => out.enqueue(enc.encode(JSON.stringify(msg) + "\n"));
      const reply = await runAgent(history.slice(-20), opts, (step) => send({ type: "step", step }));
      revalidatePath("/", "layout"); // si el agente cambió datos, las páginas se vuelven a renderizar
      send({ type: "done", reply });
      out.close();
    },
  });
  return new Response(body, { headers: { "Content-Type": "application/x-ndjson", "Cache-Control": "no-store" } });
}
