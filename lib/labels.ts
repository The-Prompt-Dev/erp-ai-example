// Etiquetas en español para valores internos. Los valores internos NO cambian
// ("At risk", "Overdue"...): la interfaz los traduce con estos mapas.
import type { InvoiceStatus, OrderStatus, Customer } from "./db";

export type Tone = "danger" | "warning" | "success" | "neutral" | "accent";
export interface ChipSpec { label: string; tone: Tone }

export const orderStatusChip: Record<OrderStatus, ChipSpec> = {
  Pending: { label: "Pendiente", tone: "neutral" },
  Processing: { label: "En proceso", tone: "accent" },
  Shipped: { label: "Enviado", tone: "accent" },
  Delivered: { label: "Entregado", tone: "success" },
  "At risk": { label: "En riesgo", tone: "warning" },
  Cancelled: { label: "Cancelado", tone: "neutral" },
};

export const invoiceStatusChip: Record<InvoiceStatus, ChipSpec> = {
  Paid: { label: "Pagada", tone: "success" },
  Pending: { label: "Pendiente", tone: "neutral" },
  Overdue: { label: "Vencida", tone: "danger" },
};

export type StockState = "low" | "ok";
export const stockChip: Record<StockState, ChipSpec> = {
  low: { label: "Stock bajo", tone: "warning" },
  ok: { label: "En stock", tone: "success" },
};

export const tierLabel: Record<Customer["tier"], string> = {
  Enterprise: "Corporativo",
  Growth: "En crecimiento",
  SMB: "Pyme",
};

export const countryLabel: Record<string, string> = {
  "United States": "Estados Unidos",
  Germany: "Alemania",
  India: "India",
  Mexico: "México",
  France: "Francia",
};

export const orderStatuses: OrderStatus[] = ["Pending", "Processing", "Shipped", "Delivered", "At risk", "Cancelled"];
export const invoiceStatuses: InvoiceStatus[] = ["Pending", "Overdue", "Paid"];

// Etiquetas de pestañas (plural / vista), distintas de la etiqueta del chip.
export const orderTabLabel: Record<OrderStatus, string> = {
  Pending: "Pendientes",
  Processing: "En proceso",
  Shipped: "Enviados",
  Delivered: "Entregados",
  "At risk": "En riesgo",
  Cancelled: "Cancelados",
};
export const invoiceTabLabel: Record<InvoiceStatus, string> = {
  Pending: "Pendientes",
  Overdue: "Vencidas",
  Paid: "Pagadas",
};
