/** Tipos compartidos entre el servidor y el panel. Sin dependencias de servidor. */

export interface ChatMessage { role: "user" | "assistant"; text: string }

/** Un paso visible de la ejecución: qué herramienta pidió el modelo y qué pasó. */
export interface TraceEntry {
  tool: string;
  args: unknown;
  status: "ok" | "error";
  /** Resumen corto del resultado o del error, para mostrarlo en el panel. */
  detail: string;
}

export interface AgentReply {
  reply: string;
  trace: TraceEntry[];
  error?: string;
}
