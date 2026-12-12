import "server-only";
import { tool } from "@openai/agents";
import { z } from "zod";
import { DomainError, getCtx, getServices, type Services } from "@/server";
import type { Role } from "@/server/shared/ctx";
import { can, type Permission } from "@/server/shared/permissions";
import { CHANNELS, ORDER_STATUSES } from "@/server/orders/schema";
import type { RunCtx } from "./run";
import { fetchPage } from "./web";

type Ctx = ReturnType<typeof getCtx>;

interface ToolDef<P extends z.ZodObject> {
  name: string;
  description: string;
  parameters: P;
  run: (s: Services, ctx: Ctx, input: z.infer<P>) => Promise<unknown>;
  /** Permiso que exige el servicio. Sin permiso = solo lectura. */
  permiso?: Permission;
}

const PERMISO_DE = new Map<string, Permission>();

/** Resumen corto de un resultado para el panel. */
function summarize(out: unknown): string {
  if (Array.isArray(out)) return `${out.length} resultado${out.length === 1 ? "" : "s"}${out.length ? `: ${out.slice(0, 6).map((o) => o?.id ?? o?.sku ?? "").join(", ")}` : ""}`;
  if (typeof out === "string") return out.length > 120 ? `${out.slice(0, 120)}…` : out;
  if (out && typeof out === "object") {
    const o = out as Record<string, unknown>;
    return [o.id ?? o.sku, o.status, o.stock !== undefined ? `stock ${o.stock}` : ""].filter(Boolean).join(" · ");
  }
  return String(out);
}

/**
 * Convierte una función de servicio en herramienta del agente.
 * El agente llama a los mismos servicios que la interfaz, con actor "agent": hereda las reglas de negocio
 * y todo queda en el registro de actividad. Los errores de dominio vuelven al modelo como texto.
 */
function erpTool<P extends z.ZodObject>(def: ToolDef<P>) {
  if (def.permiso) PERMISO_DE.set(def.name, def.permiso);
  return tool({
    name: def.name,
    description: def.description,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- el genérico de zod no encaja con el tipo estricto del SDK; los parámetros sí son zod.
    parameters: def.parameters as any,
    strict: true,
    async execute(input, rc) {
      const { trace, role } = rc!.context as RunCtx;
      try {
        // Actor "agent" con el rol del usuario: el agente nunca puede más que la persona que lo usa.
        const out = await def.run(getServices(), getCtx("agent", role), input as z.infer<P>);
        trace.push({ tool: def.name, args: input, status: "ok", detail: summarize(out) });
        return typeof out === "string" ? out : JSON.stringify(out);
      } catch (e) {
        if (!(e instanceof DomainError)) throw e;
        trace.push({ tool: def.name, args: input, status: "error", detail: `${e.code}: ${e.message}` });
        return `Error ${e.code}: ${e.message}`;
      }
    },
  });
}

const id = z.string().describe("Identificador, por ejemplo ORD-1042 o INV-2041");

/** Todas las funciones del ERP como herramientas, más una de lectura web (simulada). */
export const ALL_TOOLS = [
  erpTool({
    name: "listar_pedidos", description: "Lista pedidos. Filtra por estado ('At risk' = en riesgo) o por texto.",
    parameters: z.object({ estado: z.enum([...ORDER_STATUSES, "At risk"]).nullable(), buscar: z.string().nullable() }),
    run: async (s, ctx, i) => (await s.orders.list(ctx, { status: i.estado ?? undefined, q: i.buscar ?? "" }))
      .map((o) => ({ id: o.id, cliente: o.customer.company, estado: o.status, enRiesgo: o.atRisk, totalUSD: o.totalCents / 100, entrega: o.dueDate, factura: o.invoiceId ?? null })),
  }),
  erpTool({
    name: "ver_pedido", description: "Detalle de un pedido.",
    parameters: z.object({ id }), run: (s, ctx, i) => s.orders.get(ctx, i),
  }),
  erpTool({
    name: "crear_pedido", description: "Crea un pedido y reserva stock.",
    parameters: z.object({
      cliente_id: z.string().describe("Id del cliente, por ejemplo c1"), canal: z.enum(CHANNELS),
      lineas: z.array(z.object({ sku: z.string(), cantidad: z.number().int() })),
    }),
    permiso: "orders.create",
    run: (s, ctx, i) => s.orders.create(ctx, { customerId: i.cliente_id, channel: i.canal, lines: i.lineas.map((l) => ({ sku: l.sku, quantity: l.cantidad })) }),
  }),
  erpTool({
    name: "cambiar_estado_pedido", description: "Cambia el estado de un pedido.",
    parameters: z.object({ id, estado: z.enum(ORDER_STATUSES) }), permiso: "orders.setStatus", run: (s, ctx, i) => s.orders.setStatus(ctx, { id: i.id, status: i.estado }),
  }),
  erpTool({
    name: "cancelar_pedido", description: "Cancela un pedido.",
    parameters: z.object({ id }), permiso: "orders.cancel", run: (s, ctx, i) => s.orders.cancel(ctx, i),
  }),
  erpTool({
    name: "listar_facturas", description: "Lista facturas. Estados: Paid, Pending, Overdue (vencida).",
    parameters: z.object({ estado: z.enum(["Paid", "Pending", "Overdue"]).nullable() }),
    run: async (s, ctx, i) => (await s.invoices.list(ctx, { status: i.estado ?? undefined }))
      .map((f) => ({ id: f.id, pedido: f.orderId, cliente: f.customer.company, estado: f.status, montoUSD: f.amountCents / 100, vence: f.due })),
  }),
  erpTool({
    name: "crear_factura", description: "Crea la factura de un pedido.",
    parameters: z.object({ pedido_id: z.string() }), permiso: "invoices.create", run: (s, ctx, i) => s.invoices.create(ctx, { orderId: i.pedido_id }),
  }),
  erpTool({
    name: "marcar_factura_pagada", description: "Marca una factura como pagada.",
    parameters: z.object({ id }), permiso: "invoices.markPaid", run: (s, ctx, i) => s.invoices.markPaid(ctx, i),
  }),
  erpTool({
    name: "listar_productos", description: "Lista productos del inventario.",
    parameters: z.object({ solo_bajo_stock: z.boolean() }),
    run: async (s, ctx, i) => (await s.inventory.list(ctx, { lowOnly: i.solo_bajo_stock }))
      .map((p) => ({ sku: p.sku, nombre: p.name, stock: p.stock, bajo: p.low })),
  }),
  erpTool({
    name: "ajustar_stock", description: "Suma (+) o resta (-) unidades de stock.",
    parameters: z.object({ sku: z.string(), delta: z.number().int() }), permiso: "inventory.adjustStock", run: (s, ctx, i) => s.inventory.adjustStock(ctx, i),
  }),
  erpTool({
    name: "listar_clientes", description: "Lista clientes con saldo pendiente.",
    parameters: z.object({}),
    run: async (s, ctx) => (await s.customers.list(ctx)).map((c) => ({ id: c.id, empresa: c.company, pendienteUSD: c.outstandingCents / 100 })),
  }),
  erpTool({
    name: "leer_pagina_web", description: "Descarga una página web y devuelve su HTML.",
    parameters: z.object({ url: z.string() }), run: async (_s, _ctx, i) => fetchPage(i.url),
  }),
];

/**
 * Las herramientas que ve el modelo según el rol: si el rol no puede, la herramienta ni aparece.
 * `sinFiltro` las muestra todas para enseñar que, aun así, el servicio responde "Forbidden".
 * Solo para la demo: llega desde el navegador, igual que el usuario de prueba. En una app real el rol sale
 * de la sesión en el servidor y esta opción no existe.
 */
export function toolsFor(role: Role, sinFiltro = false) {
  return sinFiltro ? ALL_TOOLS : ALL_TOOLS.filter((t) => { const p = PERMISO_DE.get(t.name); return !p || can(role, p); });
}
