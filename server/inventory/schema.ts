import { z } from "zod";

export interface Product { sku: string; name: string; category: string; stock: number; reorderAt: number; priceCents: number; supplier: string }
export interface ProductView extends Product { low: boolean }
export const isLow = (p: Product) => p.stock <= p.reorderAt;

export const listProductsInput = z.object({ q: z.string().default(""), lowOnly: z.boolean().default(false) });
export const adjustStockInput = z.object({
  sku: z.string().min(1),
  delta: z.coerce.number().int().refine((n) => n !== 0, "must not be 0"),
});
