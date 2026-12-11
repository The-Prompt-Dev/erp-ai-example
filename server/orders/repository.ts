import "server-only";
import { idSequence, memoryRepo, type Repo } from "../shared/memory";
import type { Order } from "./schema";

export type OrdersRepo = Repo<Order> & { nextId(): string };
export const createOrdersRepo = (rows: Order[]): OrdersRepo => ({
  ...memoryRepo(rows, (o) => o.id),
  nextId: idSequence("ORD-", rows.map((o) => o.id)),
});
