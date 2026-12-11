import "server-only";
import type { Ctx } from "../shared/ctx";

export interface ActivityEntry { id: number; at: string; actor: string; action: string; entityId: string; summary: string }

export interface ActivityRepo {
  append(entry: Omit<ActivityEntry, "id">): Promise<void>;
  /** Newest first. */
  recent(limit: number): Promise<ActivityEntry[]>;
}

export function createActivityRepo(): ActivityRepo {
  const log: ActivityEntry[] = [];
  return {
    append: async (e) => { log.push({ ...e, id: log.length + 1 }); },
    recent: async (limit) => log.slice(-limit).reverse(),
  };
}

export const recordActivity = (repo: ActivityRepo, ctx: Ctx, action: string, entityId: string, summary: string) =>
  repo.append({ at: ctx.now.toISOString(), actor: ctx.actor, action, entityId, summary });
