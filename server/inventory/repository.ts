import "server-only";
import { memoryRepo, type Repo } from "../shared/memory";
import type { Product } from "./schema";

export type ProductsRepo = Repo<Product>;
export const createProductsRepo = (rows: Product[]): ProductsRepo => memoryRepo(rows, (p) => p.sku);
