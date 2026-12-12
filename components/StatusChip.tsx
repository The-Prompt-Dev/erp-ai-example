"use client";
import { useState } from "react";
import type { InvoiceStatus } from "@/server/invoices/schema";
import { invoiceStatusChip, orderStatusChip, stockChip, type ChipSpec, type DisplayOrderStatus, type StockState } from "@/lib/labels";

type Props =
  | { type: "order"; status: DisplayOrderStatus }
  | { type: "invoice"; status: InvoiceStatus }
  | { type: "stock"; status: StockState };

function spec(p: Props): ChipSpec {
  if (p.type === "order") return orderStatusChip[p.status];
  if (p.type === "invoice") return invoiceStatusChip[p.status];
  return stockChip[p.status];
}

/**
 * Chip de estado (siempre texto). Cuando el estado CAMBIA, el chip se remonta
 * (key) y anima fundido + subida de --shift. En la carga inicial no anima.
 */
export default function StatusChip(props: Props) {
  const [prev, setPrev] = useState<string>(props.status);
  const [changed, setChanged] = useState(false);
  if (prev !== props.status) {
    setPrev(props.status);
    setChanged(true);
  }
  const s = spec(props);
  return (
    <span key={props.status} className={`chip chip--${s.tone}${changed ? " chip--swap" : ""}`}>
      {s.label}
    </span>
  );
}
