export type Actor = "user" | "agent";
export interface Ctx { actor: Actor; now: Date }

export const getCtx = (actor: Actor = "user"): Ctx => ({ actor, now: new Date() });

const DAY = 864e5;
export const isoDay = (d: Date) => d.toISOString().slice(0, 10);
export const today = (ctx: Ctx) => isoDay(ctx.now);
/** ISO date `n` days from `ctx.now` (negative = past). */
export const dayOffset = (ctx: Ctx, n: number) => isoDay(new Date(ctx.now.getTime() + n * DAY));
