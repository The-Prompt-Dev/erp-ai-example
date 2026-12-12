// Etiquetas en español para valores internos. Los valores internos NO cambian
// ("Processing", "Overdue", nombres de producto de la semilla...): la interfaz los traduce aquí.
import type { CustomerView } from "@/server/customers/schema";
import type { InvoiceStatus } from "@/server/invoices/schema";
import type { OrderStatus } from "@/server/orders/schema";

export type Tone = "danger" | "warning" | "success" | "neutral" | "accent";
export interface ChipSpec { label: string; tone: Tone }

/** Estado que se muestra: "At risk" no se guarda, se deriva de la fecha (displayStatus). */
export type DisplayOrderStatus = OrderStatus | "At risk";

export const orderStatusChip: Record<DisplayOrderStatus, ChipSpec> = {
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

/** Verbo para el botón que lleva un pedido a ese estado. */
export const orderActionLabel: Record<OrderStatus, string> = {
  Pending: "Volver a pendiente",
  Processing: "Marcar en proceso",
  Shipped: "Marcar enviado",
  Delivered: "Marcar entregado",
  Cancelled: "Cancelar",
};

export const tierLabel: Record<CustomerView["tier"], string> = {
  Enterprise: "Corporativo",
  Growth: "En crecimiento",
  SMB: "Pyme",
};

export const channelLabel: Record<string, string> = {
  Direct: "Directo",
  Partner: "Aliado",
  Online: "En línea",
};

export const countryLabel: Record<string, string> = {
  "United States": "Estados Unidos",
  Germany: "Alemania",
  India: "India",
  Mexico: "México",
  France: "Francia",
};

// Nombres y categorías de la semilla (server/seed.ts, en inglés) traducidos para la pantalla.
const productNameEs: Record<string, string> = {
  "SKU-001": "Bomba industrial IP-200",
  "SKU-002": "Controlador CNC CX-4",
  "SKU-003": "Terminal POS PT-9",
  "SKU-004": "Kit de rastreo de flota FT-80",
  "SKU-005": "Paquete de sensores médicos MS-25",
  "SKU-006": "Escritorio ergonómico WD-18",
  "SKU-007": "Conjunto de válvula de repuesto VA-60",
  "SKU-008": "Lector de código de barras BS-120",
};
const categoryEs: Record<string, string> = {
  Machinery: "Maquinaria",
  Electronics: "Electrónica",
  Hardware: "Hardware",
  Health: "Salud",
  Furniture: "Mobiliario",
};
export const productLabel = (sku: string, name: string) => productNameEs[sku] ?? name;
export const categoryLabel = (c: string) => categoryEs[c] ?? c;
/** Artículos de un pedido: "Bomba industrial IP-200 ×12, …" */
export const itemsLabel = (lines: { sku: string; name: string; quantity: number }[]) =>
  lines.map((l) => `${productLabel(l.sku, l.name)} ×${l.quantity}`).join(", ");

/** Registro de actividad (server/activity): acción interna -> texto. */
export const activityLabel: Record<string, string> = {
  "order.created": "Pedido creado",
  "order.status_changed": "Cambio de estado",
  "order.cancelled": "Pedido cancelado",
  "invoice.created": "Factura creada",
  "invoice.paid": "Factura pagada",
  "invoice.voided": "Factura anulada",
  "stock.adjusted": "Ajuste de stock",
};
export const actorLabel: Record<string, string> = { user: "Usuario", agent: "Agente" };

/** Vistas (pestañas) de pedidos: estados guardados más "En riesgo", que es derivado. */
export const orderViews: DisplayOrderStatus[] = ["Pending", "Processing", "Shipped", "Delivered", "At risk", "Cancelled"];
export const invoiceStatuses: InvoiceStatus[] = ["Pending", "Overdue", "Paid"];

export const orderTabLabel: Record<DisplayOrderStatus, string> = {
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
