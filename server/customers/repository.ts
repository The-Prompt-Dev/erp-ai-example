import "server-only";
import { memoryRepo, type Repo } from "../shared/memory";
import type { Customer } from "./schema";

export type CustomersRepo = Repo<Customer>;
export const createCustomersRepo = (rows: Customer[]): CustomersRepo => memoryRepo(rows, (c) => c.id);
