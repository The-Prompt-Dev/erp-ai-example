import "server-only";
import { recordActivity, type ActivityRepo } from "../activity/repository";
import type { CustomersRepo } from "../customers/repository";
import type { ProductsRepo } from "../inventory/repository";
import type { InvoicesRepo } from "../invoices/repository";
import { dayOffset, today, type Ctx } from "../shared/ctx";
import { ConflictError, InsufficientStockError, InvalidTransitionError, NotFoundError, ValidationError } from "../shared/errors";
import { parse } from "../shared/parse";
import { authorize } from "../shared/permissions";
import type { OrdersRepo } from "./repository";
import {
  createOrderInput, listOrdersInput, orderIdInput, orderTotalCents, setStatusInput, TRANSITIONS,
  type Order, type OrderView,
} from "./schema";

interface Deps { orders: OrdersRepo; customers: CustomersRepo; products: ProductsRepo; invoices: InvoicesRepo; activity: ActivityRepo }

export function createOrdersService(r: Deps) {
  async function toViews(orders: Order[], ctx: Ctx): Promise<OrderView[]> {
    const [customers, products, invoices] = await Promise.all([r.customers.list(), r.products.list(), r.invoices.list()]);
    const company = new Map(customers.map((c) => [c.id, c.company]));
    const name = new Map(products.map((p) => [p.sku, p.name]));
    const invoiceOf = new Map(invoices.map((i) => [i.orderId, i.id]));
    const soon = dayOffset(ctx, 2);
    return orders.map((o) => {
      const lines = o.lines.map((l) => ({ ...l, name: name.get(l.sku) ?? l.sku, lineTotalCents: l.quantity * l.unitPriceCents }));
      return {
        id: o.id,
        customer: { id: o.customerId, company: company.get(o.customerId) ?? o.customerId },
        lines,
        items: lines.map((l) => `${l.name} ×${l.quantity}`).join(", "),
        totalCents: orderTotalCents(o),
        status: o.status,
        atRisk: (o.status === "Pending" || o.status === "Processing") && o.dueDate <= soon,
        date: o.date,
        dueDate: o.dueDate,
        channel: o.channel,
        invoiceId: invoiceOf.get(o.id),
      };
    });
  }

  async function mustGet(id: string) {
    const o = await r.orders.get(id);
    if (!o) throw new NotFoundError("Order", id);
    return o;
  }

  /** Only before shipping and never with a paid invoice. Restocks the lines and voids an unpaid invoice. */
  async function cancel(ctx: Ctx, input: unknown): Promise<OrderView> {
    authorize(ctx, "orders.cancel");
    const { id } = parse(orderIdInput, input);
    const order = await mustGet(id);
    if (!TRANSITIONS[order.status].includes("Cancelled")) throw new InvalidTransitionError(order.status, "Cancelled");
    const invoice = await r.invoices.getByOrder(id);
    if (invoice?.status === "Paid") throw new ConflictError(`Order ${id} has a paid invoice (${invoice.id}) and can't be cancelled`);

    for (const l of order.lines) {
      const p = await r.products.get(l.sku);
      if (p) await r.products.save({ ...p, stock: p.stock + l.quantity });
    }
    if (invoice) {
      await r.invoices.remove(invoice.id);
      await recordActivity(r.activity, ctx, "invoice.voided", invoice.id, `Invoice ${invoice.id} voided (order ${id} cancelled)`);
    }
    const next = { ...order, status: "Cancelled" as const };
    await r.orders.save(next);
    await recordActivity(r.activity, ctx, "order.cancelled", id, `Order ${id} cancelled`);
    return (await toViews([next], ctx))[0];
  }

  return {
    cancel,

    async list(ctx: Ctx, input: unknown = {}): Promise<OrderView[]> {
      const { q, status } = parse(listOrdersInput, input);
      const needle = q.toLowerCase();
      const rows = (await toViews(await r.orders.list(), ctx)).filter((o) =>
        (!status || (status === "At risk" ? o.atRisk : o.status === status)) &&
        `${o.id} ${o.items} ${o.customer.company}`.toLowerCase().includes(needle));
      return rows.sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
    },

    async get(ctx: Ctx, input: unknown): Promise<OrderView> {
      const { id } = parse(orderIdInput, input);
      return (await toViews([await mustGet(id)], ctx))[0];
    },

    /** Creates a Pending order at current product prices and reserves stock for every line (all or nothing). */
    async create(ctx: Ctx, input: unknown): Promise<OrderView> {
      authorize(ctx, "orders.create");
      const { customerId, channel, dueDate, lines } = parse(createOrderInput, input);
      if (!(await r.customers.get(customerId))) throw new NotFoundError("Customer", customerId);

      const wanted = new Map<string, number>();
      for (const l of lines) wanted.set(l.sku, (wanted.get(l.sku) ?? 0) + l.quantity);

      const reserved = [];
      for (const [sku, quantity] of wanted) {
        const p = await r.products.get(sku);
        if (!p) throw new NotFoundError("Product", sku);
        if (p.stock < quantity) throw new InsufficientStockError(sku, quantity, p.stock);
        reserved.push({ p, quantity });
      }
      if (dueDate && dueDate < today(ctx)) throw new ValidationError("dueDate: can't be in the past");

      for (const { p, quantity } of reserved) await r.products.save({ ...p, stock: p.stock - quantity });
      const order: Order = {
        id: r.orders.nextId(),
        customerId,
        channel,
        status: "Pending",
        date: today(ctx),
        dueDate: dueDate ?? dayOffset(ctx, 14),
        lines: reserved.map(({ p, quantity }) => ({ sku: p.sku, quantity, unitPriceCents: p.priceCents })),
      };
      await r.orders.save(order);
      await recordActivity(r.activity, ctx, "order.created", order.id, `Order ${order.id} created (${order.lines.length} line${order.lines.length > 1 ? "s" : ""})`);
      return (await toViews([order], ctx))[0];
    },

    async setStatus(ctx: Ctx, input: unknown): Promise<OrderView> {
      authorize(ctx, "orders.setStatus");
      const { id, status } = parse(setStatusInput, input);
      if (status === "Cancelled") return cancel(ctx, { id });
      const order = await mustGet(id);
      if (!TRANSITIONS[order.status].includes(status)) throw new InvalidTransitionError(order.status, status);
      const next = { ...order, status };
      await r.orders.save(next);
      await recordActivity(r.activity, ctx, "order.status_changed", id, `Order ${id}: ${order.status} → ${status}`);
      return (await toViews([next], ctx))[0];
    },

  };
}
