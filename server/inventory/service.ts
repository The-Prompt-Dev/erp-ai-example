import "server-only";
import { recordActivity, type ActivityRepo } from "../activity/repository";
import type { Ctx } from "../shared/ctx";
import { InsufficientStockError, NotFoundError } from "../shared/errors";
import { parse } from "../shared/parse";
import { authorize } from "../shared/permissions";
import type { ProductsRepo } from "./repository";
import { adjustStockInput, isLow, listProductsInput, type Product, type ProductView } from "./schema";

const view = (p: Product): ProductView => ({ ...p, low: isLow(p) });

export function createInventoryService({ products, activity }: { products: ProductsRepo; activity: ActivityRepo }) {
  return {
    async list(_ctx: Ctx, input: unknown = {}): Promise<ProductView[]> {
      const { q, lowOnly } = parse(listProductsInput, input);
      const needle = q.toLowerCase();
      return (await products.list())
        .filter((p) => (!lowOnly || isLow(p)) && `${p.sku} ${p.name} ${p.category} ${p.supplier}`.toLowerCase().includes(needle))
        .map(view);
    },

    /** Receive (+) or remove (-) stock manually. Stock can't go below zero. */
    async adjustStock(ctx: Ctx, input: unknown): Promise<ProductView> {
      authorize(ctx, "inventory.adjustStock");
      const { sku, delta } = parse(adjustStockInput, input);
      const p = await products.get(sku);
      if (!p) throw new NotFoundError("Product", sku);
      if (p.stock + delta < 0) throw new InsufficientStockError(sku, -delta, p.stock);
      const next = { ...p, stock: p.stock + delta };
      await products.save(next);
      await recordActivity(activity, ctx, "stock.adjusted", sku, `${sku} stock ${delta > 0 ? "+" : ""}${delta} (now ${next.stock})`);
      return view(next);
    },
  };
}
