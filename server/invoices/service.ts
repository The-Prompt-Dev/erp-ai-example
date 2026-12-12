import "server-only";
import { recordActivity, type ActivityRepo } from "../activity/repository";
import type { CustomersRepo } from "../customers/repository";
import type { OrdersRepo } from "../orders/repository";
import { orderTotalCents } from "../orders/schema";
import { dayOffset, today, type Ctx } from "../shared/ctx";
import { ConflictError, NotFoundError } from "../shared/errors";
import { parse } from "../shared/parse";
import { authorize } from "../shared/permissions";
import type { InvoicesRepo } from "./repository";
import { createInvoiceInput, invoiceIdInput, invoiceStatus, listInvoicesInput, type Invoice, type InvoiceView } from "./schema";

interface Deps { invoices: InvoicesRepo; orders: OrdersRepo; customers: CustomersRepo; activity: ActivityRepo }

export function createInvoicesService(r: Deps) {
  async function toViews(list: Invoice[], ctx: Ctx): Promise<InvoiceView[]> {
    const company = new Map((await r.customers.list()).map((c) => [c.id, c.company]));
    return list.map((i) => ({
      id: i.id, orderId: i.orderId, amountCents: i.amountCents, issued: i.issued, due: i.due,
      customer: { id: i.customerId, company: company.get(i.customerId) ?? i.customerId },
      status: invoiceStatus(i, today(ctx)),
    }));
  }

  return {
    async list(ctx: Ctx, input: unknown = {}): Promise<InvoiceView[]> {
      const { status } = parse(listInvoicesInput, input);
      const rows = (await toViews(await r.invoices.list(), ctx)).filter((i) => !status || i.status === status);
      return rows.sort((a, b) => b.id.localeCompare(a.id));
    },

    async get(ctx: Ctx, input: unknown): Promise<InvoiceView> {
      const { id } = parse(invoiceIdInput, input);
      const inv = await r.invoices.get(id);
      if (!inv) throw new NotFoundError("Invoice", id);
      return (await toViews([inv], ctx))[0];
    },

    /** One invoice per order, for the order total, due in 14 days. Not for cancelled orders. */
    async create(ctx: Ctx, input: unknown): Promise<InvoiceView> {
      authorize(ctx, "invoices.create");
      const { orderId } = parse(createInvoiceInput, input);
      const order = await r.orders.get(orderId);
      if (!order) throw new NotFoundError("Order", orderId);
      if (order.status === "Cancelled") throw new ConflictError(`Order ${orderId} is cancelled and can't be invoiced`);
      const existing = await r.invoices.getByOrder(orderId);
      if (existing) throw new ConflictError(`Order ${orderId} already has invoice ${existing.id}`);
      const inv: Invoice = {
        id: r.invoices.nextId(), orderId, customerId: order.customerId,
        amountCents: orderTotalCents(order), issued: today(ctx), due: dayOffset(ctx, 14), status: "Pending",
      };
      await r.invoices.save(inv);
      await recordActivity(r.activity, ctx, "invoice.created", inv.id, `Invoice ${inv.id} created for order ${orderId}`);
      return (await toViews([inv], ctx))[0];
    },

    async markPaid(ctx: Ctx, input: unknown): Promise<InvoiceView> {
      authorize(ctx, "invoices.markPaid");
      const { id } = parse(invoiceIdInput, input);
      const inv = await r.invoices.get(id);
      if (!inv) throw new NotFoundError("Invoice", id);
      if (inv.status === "Paid") throw new ConflictError(`Invoice ${id} is already paid`);
      const next: Invoice = { ...inv, status: "Paid" };
      await r.invoices.save(next);
      await recordActivity(r.activity, ctx, "invoice.paid", id, `Invoice ${id} marked paid`);
      return (await toViews([next], ctx))[0];
    },
  };
}
