"use server";

import { revalidatePath } from "next/cache";
import { db, resetDb, type OrderStatus } from "./db";

export async function resetDemo() {
  resetDb();
  revalidatePath("/", "layout");
}

export async function setOrderStatus(formData: FormData) {
  const id = String(formData.get("id"));
  const status = String(formData.get("status")) as OrderStatus;
  const order = db().orders.find((o) => o.id === id);
  if (order) order.status = status;
  revalidatePath("/orders");
  revalidatePath("/");
}

export async function adjustStock(formData: FormData) {
  const sku = String(formData.get("sku"));
  const delta = Number(formData.get("delta"));
  const product = db().products.find((p) => p.sku === sku);
  if (product) product.stock = Math.max(0, product.stock + delta);
  revalidatePath("/inventory");
  revalidatePath("/");
}

export async function markInvoicePaid(formData: FormData) {
  const id = String(formData.get("id"));
  const invoice = db().invoices.find((i) => i.id === id);
  if (invoice) invoice.status = "Paid";
  revalidatePath("/invoices");
  revalidatePath("/");
}
