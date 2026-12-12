"use server";

import { revalidatePath } from "next/cache";
import { take } from "@/agent/approvals";
import { executeProposal } from "@/agent/tools";

/** Una persona aprueba o rechaza una acción que propuso el agente. Solo entonces se ejecuta. */
export async function decideProposal(id: string, approve: boolean): Promise<{ ok: boolean; detail: string }> {
  const p = take(id);
  if (!p) return { ok: false, detail: `La propuesta ${id} ya no existe.` };
  if (!approve) return { ok: true, detail: `${id} rechazada: no se ejecutó.` };
  const out = await executeProposal(p);
  revalidatePath("/", "layout");
  return out;
}
