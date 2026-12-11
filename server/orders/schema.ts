import { z } from "zod";

export const ORDER_STATUSES = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export const CHANNELS = ["Direct", "Partner", "Online"] as const;

export interface OrderLine { sku: string; quantity: number; unitPriceCents: number }
export interface Order { id: string; customerId: string; lines: OrderLine[]; status: OrderStatus; date: string; dueDate: string; channel: (typeof CHANNELS)[number] }

/** Allowed status moves. Cancel is only possible before shipping. */
export const TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  Pending: ["Processing", "Cancelled"],
  Processing: ["Shipped", "Cancelled"],
  Shipped: ["Delivered"],
  Delivered: [],
  Cancelled: [],
};

export const orderTotalCents = (o: Pick<Order, "lines">) => o.lines.reduce((s, l) => s + l.quantity * l.unitPriceCents, 0);

export interface OrderView {
  id: string;
  customer: { id: string; company: string };
  lines: (OrderLine & { name: string; lineTotalCents: number })[];
  items: string;
  totalCents: number;
  status: OrderStatus;
  /** Derived: unshipped and due within 2 days (or late). */
  atRisk: boolean;
  date: string;
  dueDate: string;
  channel: Order["channel"];
  invoiceId?: string;
}
export const displayStatus = (o: Pick<OrderView, "status" | "atRisk">) => (o.atRisk ? "At risk" : o.status);

export const listOrdersInput = z.object({
  q: z.string().default(""),
  status: z.enum([...ORDER_STATUSES, "At risk"]).optional().catch(undefined),
});
export const orderIdInput = z.object({ id: z.string().min(1) });
export const setStatusInput = z.object({ id: z.string().min(1), status: z.enum(ORDER_STATUSES) });
export const createOrderInput = z.object({
  customerId: z.string().min(1),
  channel: z.enum(CHANNELS),
  dueDate: z.iso.date().optional(),
  lines: z.array(z.object({ sku: z.string().min(1), quantity: z.coerce.number().int().positive() })).min(1),
});
