import { z } from "zod";

export interface Invoice { id: string; orderId: string; customerId: string; amountCents: number; issued: string; due: string; status: "Pending" | "Paid" }
export type InvoiceStatus = "Paid" | "Pending" | "Overdue";
/** Overdue is derived: unpaid and past due. */
export const invoiceStatus = (i: Invoice, todayIso: string): InvoiceStatus =>
  i.status === "Paid" ? "Paid" : i.due < todayIso ? "Overdue" : "Pending";

export interface InvoiceView {
  id: string; orderId: string; customer: { id: string; company: string };
  amountCents: number; issued: string; due: string; status: InvoiceStatus;
}

export const listInvoicesInput = z.object({ status: z.enum(["Paid", "Pending", "Overdue"]).optional().catch(undefined) });
export const invoiceIdInput = z.object({ id: z.string().min(1) });
export const createInvoiceInput = z.object({ orderId: z.string().min(1) });
