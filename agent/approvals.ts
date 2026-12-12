import "server-only";
import type { Role } from "@/server/shared/ctx";

/**
 * Acciones que el agente propone y una persona aprueba. Se guardan en memoria del servidor,
 * igual que los datos de la demo. Ninguna acción que cambia datos se ejecuta sin aprobación.
 */
export interface Proposal { id: string; tool: string; args: unknown; role: Role; createdAt: string }

declare global { var __agentProposals: Map<string, Proposal> | undefined; var __agentProposalSeq: number | undefined }

const store = () => (globalThis.__agentProposals ??= new Map());

export function propose(tool: string, args: unknown, role: Role): Proposal {
  globalThis.__agentProposalSeq = (globalThis.__agentProposalSeq ?? 0) + 1;
  const p = { id: `P-${globalThis.__agentProposalSeq}`, tool, args, role, createdAt: new Date().toISOString() };
  store().set(p.id, p);
  return p;
}

/** Saca la propuesta del almacén: cada una se aprueba o rechaza una sola vez. */
export function take(id: string): Proposal | undefined {
  const p = store().get(id);
  store().delete(id);
  return p;
}
