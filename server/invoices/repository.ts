import "server-only";
import { idSequence, memoryRepo, type Repo } from "../shared/memory";
import type { Invoice } from "./schema";

export type InvoicesRepo = Repo<Invoice> & { nextId(): string; getByOrder(orderId: string): Promise<Invoice | undefined> };
export function createInvoicesRepo(rows: Invoice[]): InvoicesRepo {
  const base = memoryRepo(rows, (i) => i.id);
  return {
    ...base,
    nextId: idSequence("INV-", rows.map((i) => i.id)),
    getByOrder: async (orderId) => (await base.list()).find((i) => i.orderId === orderId),
  };
}
