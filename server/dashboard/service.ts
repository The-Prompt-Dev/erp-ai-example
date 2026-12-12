import "server-only";
import type { ActivityEntry, ActivityRepo } from "../activity/repository";
import type { createInventoryService } from "../inventory/service";
import type { ProductView } from "../inventory/schema";
import type { createInvoicesService } from "../invoices/service";
import type { InvoiceView } from "../invoices/schema";
import type { createOrdersService } from "../orders/service";
import type { OrderView } from "../orders/schema";
import type { Ctx } from "../shared/ctx";

interface Deps {
  orders: ReturnType<typeof createOrdersService>;
  invoices: ReturnType<typeof createInvoicesService>;
  inventory: ReturnType<typeof createInventoryService>;
  activity: ActivityRepo;
}

export interface Overview {
  kpis: { revenueCents: number; pipelineCents: number; activeOrders: number; overdueCents: number; overdueCount: number; lowStock: number };
  monthly: { label: string; valueCents: number }[];
  lowStock: ProductView[];
  overdue: InvoiceView[];
  recentOrders: OrderView[];
  activity: ActivityEntry[];
}

// ponytail: static demo series, replace with real monthly aggregation if history ever exists
const MONTHLY = [["Jul", 42000], ["Aug", 58000], ["Sep", 51000], ["Oct", 69000], ["Nov", 64000], ["Dec", 82500]] as const;

const sum = (xs: number[]) => xs.reduce((s, n) => s + n, 0);

/** Read-only, composes the other domains. */
export function createDashboardService({ orders, invoices, inventory, activity }: Deps) {
  return {
    async overview(ctx: Ctx): Promise<Overview> {
      const [allOrders, allInvoices, products, recent] = await Promise.all([
        orders.list(ctx), invoices.list(ctx), inventory.list(ctx), activity.recent(6),
      ]);
      const open = allOrders.filter((o) => o.status === "Pending" || o.status === "Processing");
      const overdue = allInvoices.filter((i) => i.status === "Overdue");
      const lowStock = products.filter((p) => p.low);
      return {
        kpis: {
          revenueCents: sum(allInvoices.filter((i) => i.status === "Paid").map((i) => i.amountCents)),
          pipelineCents: sum(open.map((o) => o.totalCents)),
          activeOrders: allOrders.filter((o) => o.status !== "Delivered" && o.status !== "Cancelled").length,
          overdueCents: sum(overdue.map((i) => i.amountCents)),
          overdueCount: overdue.length,
          lowStock: lowStock.length,
        },
        monthly: MONTHLY.map(([label, usd]) => ({ label, valueCents: usd * 100 })),
        lowStock,
        overdue,
        recentOrders: allOrders.slice(0, 5),
        activity: recent,
      };
    },
  };
}
