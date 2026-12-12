import type { Ctx, Role } from "./ctx";
import { ForbiddenError } from "./errors";

/** Qué roles pueden hacer cada operación que cambia datos. Leer está permitido para todos. */
export const PERMISSIONS = {
  "orders.create": ["ventas", "admin"],
  "orders.setStatus": ["ventas", "admin"],
  "orders.cancel": ["ventas", "admin"],
  "invoices.create": ["cartera", "admin"],
  "invoices.markPaid": ["cartera", "admin"],
  "inventory.adjustStock": ["admin"],
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof PERMISSIONS;

export const can = (role: Role, p: Permission) => (PERMISSIONS[p] as readonly Role[]).includes(role);

/** La frontera de seguridad: se revisa en el servicio, venga la llamada de la interfaz o del agente. */
export function authorize(ctx: Ctx, p: Permission) {
  if (!can(ctx.role, p)) throw new ForbiddenError(ctx.role, p);
}
