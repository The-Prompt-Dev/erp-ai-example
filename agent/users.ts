import type { Role } from "@/server/shared/ctx";

/** Usuarios de demostración (no hay inicio de sesión). El agente trabaja con el rol del usuario elegido. */
export const USERS = [
  { id: "ana", nombre: "Ana", rol: "lectura" },
  { id: "carlos", nombre: "Carlos", rol: "cartera" },
  { id: "valeria", nombre: "Valeria", rol: "ventas" },
  { id: "admin", nombre: "Admin", rol: "admin" },
] as const satisfies readonly { id: string; nombre: string; rol: Role }[];

export type UserId = (typeof USERS)[number]["id"];
export const userById = (id: string) => USERS.find((u) => u.id === id) ?? USERS[0];
