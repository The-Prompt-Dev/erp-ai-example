import "server-only";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/**
 * Skills: procedimientos de negocio en skills/<nombre>/SKILL.md. El agente solo ve el nombre y la
 * descripción de cada una (en el prompt) y carga la completa cuando el caso la pide. Así el prompt base
 * queda corto y cada procedimiento vive en un solo archivo que el equipo puede revisar.
 */
export interface Skill { name: string; description: string; body: string }

const DIR = join(process.cwd(), "skills");

function parse(raw: string): Skill | null {
  const m = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/);
  if (!m) return null;
  const field = (k: string) => m[1].match(new RegExp(`^${k}:\\s*(.+)$`, "m"))?.[1].trim() ?? "";
  return { name: field("name"), description: field("description"), body: m[2].trim() };
}

export function listSkills(): Skill[] {
  return readdirSync(DIR)
    .map((d) => join(DIR, d, "SKILL.md"))
    .filter(existsSync)
    .map((f) => parse(readFileSync(f, "utf8")))
    .filter((s): s is Skill => !!s?.name);
}

export const loadSkill = (name: string) => listSkills().find((s) => s.name === name.trim());

/** Catálogo corto para el prompt: una línea por skill. */
export const skillCatalog = () => listSkills().map((s) => `- ${s.name}: ${s.description}`).join("\n");
