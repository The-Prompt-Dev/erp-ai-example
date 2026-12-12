/** Tipos compartidos entre el servidor y el panel. Sin dependencias de servidor. */

export interface ChatMessage { role: "user" | "assistant"; text: string }

/** Con qué usuario se habla y si se le muestran al modelo todas las herramientas (para la demo del paso 3). */
export interface AgentOptions { userId: string; sinFiltro: boolean }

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
