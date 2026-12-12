import "server-only";
import { fmtMoney } from "./format";

export type OrderStatus = "Pending" | "Processing" | "Shipped" | "Delivered" | "At risk" | "Cancelled";
export type InvoiceStatus = "Paid" | "Pending" | "Overdue";

export interface Customer { id: string; name: string; company: string; email: string; country: string; tier: "Enterprise" | "Growth" | "SMB"; }
export interface Order { id: string; customerId: string; item: string; quantity: number; total: number; status: OrderStatus; date: string; dueDate: string; channel: string; }
export interface Product { sku: string; name: string; category: string; stock: number; reorderAt: number; price: number; supplier: string; }
export interface Invoice { id: string; customerId: string; orderId: string; amount: number; issued: string; due: string; status: InvoiceStatus; }

export interface Db { customers: Customer[]; orders: Order[]; products: Product[]; invoices: Invoice[]; }

const seed: Db = {
  customers: [
    { id: "c1", name: "Maya Chen", company: "Northwind Traders", email: "maya@northwind.co", country: "United States", tier: "Enterprise" },
    { id: "c2", name: "Jonas Weber", company: "Weber Maschinen", email: "jonas@weber.de", country: "Germany", tier: "Enterprise" },
    { id: "c3", name: "Priya Nair", company: "Lotus Retail Group", email: "priya@lotusretail.in", country: "India", tier: "Growth" },
    { id: "c4", name: "Tomás Rivera", company: "Rivera Logistics", email: "tomas@rivera.mx", country: "Mexico", tier: "Growth" },
    { id: "c5", name: "Sarah Okafor", company: "Okafor Health", email: "sarah@okaforhealth.com", country: "United States", tier: "SMB" },
    { id: "c6", name: "Lucas Dubois", company: "Dubois Studio", email: "lucas@dubois.fr", country: "France", tier: "SMB" },
  ],
  orders: [
    { id: "ORD-1042", customerId: "c1", item: "Bombas industriales ×12", quantity: 12, total: 18400, status: "At risk", date: "2026-11-28", dueDate: "2026-12-10", channel: "Direct" },
    { id: "ORD-1041", customerId: "c2", item: "Unidades controladoras CNC ×4", quantity: 4, total: 32900, status: "Processing", date: "2026-12-02", dueDate: "2026-12-18", channel: "Direct" },
    { id: "ORD-1040", customerId: "c3", item: "Terminales POS ×40", quantity: 40, total: 26800, status: "Shipped", date: "2026-11-24", dueDate: "2026-12-12", channel: "Partner" },
    { id: "ORD-1039", customerId: "c4", item: "Kits de rastreo de flota ×80", quantity: 80, total: 15200, status: "Delivered", date: "2026-11-15", dueDate: "2026-11-29", channel: "Online" },
    { id: "ORD-1038", customerId: "c5", item: "Paquetes de sensores médicos ×25", quantity: 25, total: 21750, status: "Processing", date: "2026-12-05", dueDate: "2026-12-20", channel: "Direct" },
    { id: "ORD-1037", customerId: "c6", item: "Escritorios de oficina ×18", quantity: 18, total: 9900, status: "Pending", date: "2026-12-08", dueDate: "2026-12-22", channel: "Online" },
    { id: "ORD-1036", customerId: "c1", item: "Conjuntos de válvulas de repuesto ×60", quantity: 60, total: 7400, status: "Delivered", date: "2026-11-08", dueDate: "2026-11-20", channel: "Partner" },
    { id: "ORD-1035", customerId: "c3", item: "Lectores de código de barras ×120", quantity: 120, total: 18100, status: "Cancelled", date: "2026-11-20", dueDate: "2026-12-01", channel: "Online" },
  ],
  products: [
    { sku: "SKU-001", name: "Bomba industrial IP-200", category: "Maquinaria", stock: 8, reorderAt: 20, price: 1533, supplier: "HydroDynamics" },
    { sku: "SKU-002", name: "Controlador CNC CX-4", category: "Electrónica", stock: 42, reorderAt: 15, price: 8225, supplier: "PrecisionWorks" },
    { sku: "SKU-003", name: "Terminal POS PT-9", category: "Electrónica", stock: 3, reorderAt: 25, price: 670, supplier: "PayCore" },
    { sku: "SKU-004", name: "Kit de rastreo de flota FT-80", category: "Hardware", stock: 310, reorderAt: 100, price: 190, supplier: "Tracklabs" },
    { sku: "SKU-005", name: "Paquete de sensores médicos MS-25", category: "Salud", stock: 64, reorderAt: 30, price: 870, supplier: "MediSense" },
    { sku: "SKU-006", name: "Escritorio ergonómico WD-18", category: "Mobiliario", stock: 12, reorderAt: 20, price: 550, supplier: "Nordic Oak" },
    { sku: "SKU-007", name: "Conjunto de válvula de repuesto VA-60", category: "Maquinaria", stock: 480, reorderAt: 150, price: 123, supplier: "HydroDynamics" },
    { sku: "SKU-008", name: "Lector de código de barras BS-120", category: "Electrónica", stock: 19, reorderAt: 40, price: 151, supplier: "Scanline" },
  ],
  invoices: [
    { id: "INV-2041", customerId: "c1", orderId: "ORD-1036", amount: 7400, issued: "2026-11-21", due: "2026-12-05", status: "Overdue" },
    { id: "INV-2040", customerId: "c4", orderId: "ORD-1039", amount: 15200, issued: "2026-11-30", due: "2026-12-14", status: "Pending" },
    { id: "INV-2039", customerId: "c3", orderId: "ORD-1040", amount: 26800, issued: "2026-11-25", due: "2026-12-09", status: "Overdue" },
    { id: "INV-2038", customerId: "c5", orderId: "ORD-1038", amount: 21750, issued: "2026-12-06", due: "2026-12-20", status: "Pending" },
    { id: "INV-2037", customerId: "c2", orderId: "ORD-1041", amount: 16450, issued: "2026-12-03", due: "2026-12-17", status: "Pending" },
    { id: "INV-2036", customerId: "c1", orderId: "ORD-1036", amount: 9200, issued: "2026-10-28", due: "2026-11-11", status: "Paid" },
    { id: "INV-2035", customerId: "c6", orderId: "ORD-1037", amount: 9900, issued: "2026-12-09", due: "2026-12-23", status: "Pending" },
    { id: "INV-2034", customerId: "c3", orderId: "ORD-1035", amount: 18100, issued: "2026-11-01", due: "2026-11-15", status: "Overdue" },
  ],
};

declare global { var __erpDb: Db | undefined; }

export function db(): Db {
  if (!globalThis.__erpDb) globalThis.__erpDb = structuredClone(seed);
  return globalThis.__erpDb;
}

export function resetDb() { globalThis.__erpDb = structuredClone(seed); }

export const customerName = (id: string) => db().customers.find((c) => c.id === id);
export const money = fmtMoney; // formato es-CO (ver lib/format.ts); misma firma que antes
export const isLow = (p: Product) => p.stock <= p.reorderAt;

export function stats() {
  const d = db();
  return {
    revenue: d.invoices.filter((i) => i.status === "Paid").reduce((s, i) => s + i.amount, 0),
    pipeline: d.orders.filter((o) => ["Pending", "Processing", "At risk"].includes(o.status)).reduce((s, o) => s + o.total, 0),
    activeOrders: d.orders.filter((o) => o.status !== "Delivered" && o.status !== "Cancelled").length,
    overdueAmount: d.invoices.filter((i) => i.status === "Overdue").reduce((s, i) => s + i.amount, 0),
    overdueCount: d.invoices.filter((i) => i.status === "Overdue").length,
    lowStock: d.products.filter(isLow).length,
    monthly: ["Jul", "Ago", "Sep", "Oct", "Nov", "Dic"].map((label, idx) => ({
      label,
      value: [42000, 58000, 51000, 69000, 64000, 82500][idx],
    })),
  };
}
