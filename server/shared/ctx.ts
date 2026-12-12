export type Actor = "user" | "agent";
/** Rol de quien hace la operación. El agente usa siempre el rol del usuario que lo está usando. */
export type Role = "lectura" | "cartera" | "ventas" | "admin";
export interface Ctx { actor: Actor; now: Date; role: Role }

/** La interfaz no tiene inicio de sesión, así que por defecto actúa como admin. */
export const getCtx = (actor: Actor = "user", role: Role = "admin"): Ctx => ({ actor, now: new Date(), role });

const DAY = 864e5;
export const isoDay = (d: Date) => d.toISOString().slice(0, 10);
export const today = (ctx: Ctx) => isoDay(ctx.now);
/** ISO date `n` days from `ctx.now` (negative = past). */
export const dayOffset = (ctx: Ctx, n: number) => isoDay(new Date(ctx.now.getTime() + n * DAY));
