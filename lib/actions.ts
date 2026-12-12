"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "./form-state";
import { DomainError, getCtx, getServices, resetDemoData, type Services } from "@/server";

/** Runs a service call as the current user. Domain errors become form errors; anything else is a real bug and rethrows. */
async function run(fn: (s: Services, ctx: ReturnType<typeof getCtx>) => Promise<unknown>): Promise<FormState> {
  try {
    await fn(getServices(), getCtx());
  } catch (e) {
    if (e instanceof DomainError) return { error: e.message };
    throw e;
  }
  revalidatePath("/", "layout");
  return {};
}

const fields = (f: FormData) => Object.fromEntries(f);

export async function resetDemo() {
  resetDemoData();
  revalidatePath("/", "layout");
}

export async function createOrder(_: FormState, f: FormData) {
  const { sku, quantity, ...rest } = fields(f);
  return run((s, ctx) => s.orders.create(ctx, { ...rest, lines: [{ sku, quantity }] }));
}
export async function setOrderStatus(_: FormState, f: FormData) {
  return run((s, ctx) => s.orders.setStatus(ctx, fields(f)));
}
export async function cancelOrder(_: FormState, f: FormData) {
  return run((s, ctx) => s.orders.cancel(ctx, fields(f)));
}
export async function createInvoice(_: FormState, f: FormData) {
  return run((s, ctx) => s.invoices.create(ctx, fields(f)));
}
export async function markInvoicePaid(_: FormState, f: FormData) {
  return run((s, ctx) => s.invoices.markPaid(ctx, fields(f)));
}
export async function adjustStock(_: FormState, f: FormData) {
  return run((s, ctx) => s.inventory.adjustStock(ctx, fields(f)));
}
