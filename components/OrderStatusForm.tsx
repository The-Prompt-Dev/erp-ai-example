"use client";
import { Check } from "@phosphor-icons/react";
import { setOrderStatus } from "@/lib/actions";
import { orderStatusChip } from "@/lib/labels";
import type { OrderStatus } from "@/server/orders/schema";
import ActionForm from "./ActionForm";
import SubmitButton from "./SubmitButton";

/** Lleva el pedido a uno de los estados permitidos por TRANSITIONS (sin cancelar: va aparte). */
export default function OrderStatusForm({ id, next }: { id: string; next: OrderStatus[] }) {
  if (next.length === 0) return null;
  return (
    <ActionForm action={setOrderStatus} className="inline-form" success={`Pedido ${id} actualizado.`}>
      <input type="hidden" name="id" value={id} />
      <select name="status" defaultValue={next[0]} aria-label={`Nuevo estado del pedido ${id}`}>
        {next.map((s) => (
          <option key={s} value={s}>
            {orderStatusChip[s].label}
          </option>
        ))}
      </select>
      <SubmitButton className="btn btn--icon" label={`Guardar el estado del pedido ${id}`}>
        <Check size={16} weight="regular" aria-hidden="true" />
      </SubmitButton>
    </ActionForm>
  );
}
