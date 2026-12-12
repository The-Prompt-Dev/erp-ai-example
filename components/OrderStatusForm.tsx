"use client";
import { Check } from "@phosphor-icons/react";
import { toast } from "sonner";
import { setOrderStatus } from "@/lib/actions";
import type { OrderStatus } from "@/lib/db";
import { orderStatusChip, orderStatuses } from "@/lib/labels";
import SubmitButton from "./SubmitButton";

export default function OrderStatusForm({ id, status }: { id: string; status: OrderStatus }) {
  return (
    <form
      className="inline-form"
      action={async (formData: FormData) => {
        const next = String(formData.get("status")) as OrderStatus;
        if (next === status) {
          toast(`Sin cambios en ${id}: ya estaba ${orderStatusChip[status].label.toLowerCase()}.`);
          return;
        }
        try {
          await setOrderStatus(formData);
          toast.success(`Pedido ${id} pasó a ${orderStatusChip[next].label.toLowerCase()}.`);
        } catch {
          toast.error(`No se pudo actualizar el pedido ${id}.`);
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <select key={status} name="status" defaultValue={status} aria-label={`Nuevo estado del pedido ${id}`}>
        {orderStatuses.map((s) => (
          <option key={s} value={s}>
            {orderStatusChip[s].label}
          </option>
        ))}
      </select>
      <SubmitButton className="btn btn--icon" label={`Guardar el estado del pedido ${id}`}>
        <Check size={16} weight="regular" aria-hidden="true" />
      </SubmitButton>
    </form>
  );
}
