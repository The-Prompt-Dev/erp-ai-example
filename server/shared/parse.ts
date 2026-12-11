import { z } from "zod";
import { ValidationError } from "./errors";

export function parse<S extends z.ZodType>(schema: S, input: unknown): z.output<S> {
  const r = schema.safeParse(input);
  if (!r.success) {
    const i = r.error.issues[0];
    throw new ValidationError(`${i.path.join(".") || "input"}: ${i.message}`);
  }
  return r.data;
}
