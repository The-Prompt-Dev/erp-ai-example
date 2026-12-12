import "server-only";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/**
 * RAG mínimo para la demo: las políticas están en docs/politicas/*.md, cada sección (##) es un fragmento,
 * y la búsqueda es por palabras. En producción esto sería una base vectorial (por ejemplo pgvector) con
 * embeddings; el patrón es el mismo: buscar, pasar el fragmento al modelo y citar la fuente.
 */
export interface Chunk { source: string; title: string; text: string }

const DIR = join(process.cwd(), "docs", "politicas");
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const STOP = new Set("el la los las de del un una y o que en con por para es se a al su sus lo como mas cuando hago debo".split(" "));
const words = (s: string) => norm(s).split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !STOP.has(w));

let cache: Chunk[] | null = null;

export function loadChunks(): Chunk[] {
  if (cache) return cache;
  cache = readdirSync(DIR).filter((f) => f.endsWith(".md")).flatMap((file) =>
    readFileSync(join(DIR, file), "utf8").split(/^## /m).slice(1).map((part) => {
      const [title, ...rest] = part.split("\n");
      return { source: `${file} § ${title.trim()}`, title: title.trim(), text: rest.join(" ").replace(/\s+/g, " ").trim() };
    }));
  return cache;
}

/** Los fragmentos con más palabras en común con la consulta (el título pesa el doble). */
export function searchPolicies(query: string, k = 3): Chunk[] {
  const q = new Set(words(query));
  return loadChunks()
    .map((c) => {
      const t = words(c.title), b = words(c.text);
      const score = t.filter((w) => q.has(w)).length * 2 + b.filter((w) => q.has(w)).length;
      return { c, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .map((x) => x.c);
}
