import { dayOffset } from "./shared/ctx";
import type { Customer } from "./customers/schema";
import type { Product } from "./inventory/schema";
import type { Invoice } from "./invoices/schema";
import type { Order } from "./orders/schema";

export interface Seed { customers: Customer[]; products: Product[]; orders: Order[]; invoices: Invoice[] }

/** Demo data. Dates are relative to `now` so the demo never goes stale: one at-risk order, three overdue invoices, four low-stock items. */
export function buildSeed(now: Date): Seed {
  const day = (n: number) => dayOffset({ actor: "user", now, role: "admin" }, n);
  const line = (sku: string, quantity: number, unitPriceCents: number) => ({ sku, quantity, unitPriceCents });
  const order = (id: string, customerId: string, lines: Order["lines"], status: Order["status"], date: number, due: number, channel: Order["channel"]): Order =>
    ({ id, customerId, lines, status, date: day(date), dueDate: day(due), channel });
  const invoice = (id: string, orderId: string, customerId: string, amountCents: number, issued: number, status: Invoice["status"]): Invoice =>
    ({ id, orderId, customerId, amountCents, issued: day(issued), due: day(issued + 14), status });

  return {
    customers: [
      { id: "c1", name: "Maya Chen", company: "Northwind Traders", email: "maya@northwind.co", country: "United States", tier: "Enterprise" },
      { id: "c2", name: "Jonas Weber", company: "Weber Maschinen", email: "jonas@weber.de", country: "Germany", tier: "Enterprise" },
      { id: "c3", name: "Priya Nair", company: "Lotus Retail Group", email: "priya@lotusretail.in", country: "India", tier: "Growth" },
      { id: "c4", name: "Tomás Rivera", company: "Rivera Logistics", email: "tomas@rivera.mx", country: "Mexico", tier: "Growth" },
      { id: "c5", name: "Sarah Okafor", company: "Okafor Health", email: "sarah@okaforhealth.com", country: "United States", tier: "SMB" },
      { id: "c6", name: "Lucas Dubois", company: "Dubois Studio", email: "lucas@dubois.fr", country: "France", tier: "SMB" },
    ],
    products: [
      { sku: "SKU-001", name: "Industrial pump IP-200", category: "Machinery", stock: 8, reorderAt: 20, priceCents: 153300, supplier: "HydroDynamics" },
      { sku: "SKU-002", name: "CNC controller CX-4", category: "Electronics", stock: 42, reorderAt: 15, priceCents: 822500, supplier: "PrecisionWorks" },
      { sku: "SKU-003", name: "POS terminal PT-9", category: "Electronics", stock: 3, reorderAt: 25, priceCents: 67000, supplier: "PayCore" },
      { sku: "SKU-004", name: "Fleet tracking kit FT-80", category: "Hardware", stock: 310, reorderAt: 100, priceCents: 19000, supplier: "Tracklabs" },
      { sku: "SKU-005", name: "Medical sensor bundle MS-25", category: "Health", stock: 64, reorderAt: 30, priceCents: 87000, supplier: "MediSense" },
      { sku: "SKU-006", name: "Ergonomic desk WD-18", category: "Furniture", stock: 12, reorderAt: 20, priceCents: 55000, supplier: "Nordic Oak" },
      { sku: "SKU-007", name: "Spare valve assembly VA-60", category: "Machinery", stock: 480, reorderAt: 150, priceCents: 12300, supplier: "HydroDynamics" },
      { sku: "SKU-008", name: "Barcode scanner BS-120", category: "Electronics", stock: 19, reorderAt: 40, priceCents: 15100, supplier: "Scanline" },
    ],
    orders: [
      order("ORD-1042", "c1", [line("SKU-001", 12, 153300)], "Processing", -13, -1, "Direct"), // at risk: due yesterday
      order("ORD-1041", "c2", [line("SKU-002", 4, 822500)], "Processing", -9, 7, "Direct"),
      order("ORD-1040", "c3", [line("SKU-003", 40, 67000)], "Shipped", -17, 1, "Partner"),
      order("ORD-1039", "c4", [line("SKU-004", 80, 19000)], "Delivered", -26, -12, "Online"),
      order("ORD-1038", "c5", [line("SKU-005", 25, 87000)], "Processing", -6, 9, "Direct"),
      order("ORD-1037", "c6", [line("SKU-006", 18, 55000)], "Pending", -3, 11, "Online"),
      order("ORD-1036", "c1", [line("SKU-007", 60, 12300)], "Delivered", -33, -21, "Partner"),
      order("ORD-1035", "c3", [line("SKU-008", 120, 15100)], "Cancelled", -20, -10, "Online"),
      order("ORD-1034", "c2", [line("SKU-007", 100, 12300)], "Delivered", -60, -46, "Direct"),
      order("ORD-1033", "c4", [line("SKU-008", 50, 15100)], "Delivered", -40, -28, "Online"),
    ],
    invoices: [
      invoice("INV-2041", "ORD-1036", "c1", 738000, -22, "Pending"), // overdue
      invoice("INV-2040", "ORD-1039", "c4", 1520000, -9, "Pending"),
      invoice("INV-2039", "ORD-1040", "c3", 2680000, -16, "Pending"), // overdue
      invoice("INV-2038", "ORD-1038", "c5", 2175000, -5, "Pending"),
      invoice("INV-2037", "ORD-1041", "c2", 3290000, -4, "Pending"),
      invoice("INV-2036", "ORD-1034", "c2", 1230000, -45, "Paid"),
      invoice("INV-2035", "ORD-1037", "c6", 990000, -2, "Pending"),
      invoice("INV-2034", "ORD-1033", "c4", 755000, -30, "Pending"), // overdue
    ],
  };
}
