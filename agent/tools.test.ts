import { RunContext } from "@openai/agents";
import { beforeEach, describe, expect, it } from "vitest";
import { getServices, resetDemoData, getCtx } from "@/server";
import type { RunCtx } from "./run";
import { ALL_TOOLS, toolsFor } from "./tools";

const byName = (n: string) => {
  const t = ALL_TOOLS.find((x) => x.name === n);
  if (!t) throw new Error(`no tool ${n}`);
  return t;
};
const call = async (n: string, args: object) => {
  const ctx: RunCtx = { trace: [], role: "admin" };
  const out = await byName(n).invoke(new RunContext(ctx), JSON.stringify(args));
  return { out: String(out), trace: ctx.trace };
};

describe("herramientas del agente (paso 2)", () => {
  beforeEach(() => resetDemoData());

  it("el SDK acepta todos los esquemas en modo estricto", () => {
    expect(ALL_TOOLS.map((t) => t.name)).toContain("marcar_factura_pagada");
    for (const t of ALL_TOOLS) expect(t.strict).toBe(true);
  });

  it("lista las facturas vencidas desde el servicio", async () => {
    const { out, trace } = await call("listar_facturas", { estado: "Overdue" });
    expect(JSON.parse(out).map((f: { id: string }) => f.id).sort()).toEqual(["INV-2034", "INV-2039", "INV-2041"]);
    expect(trace[0]).toMatchObject({ tool: "listar_facturas", status: "ok" });
  });

  it("marca pagada con actor agent y queda en el registro", async () => {
    await call("marcar_factura_pagada", { id: "INV-2041" });
    const inv = await getServices().invoices.get(getCtx(), { id: "INV-2041" });
    expect(inv.status).toBe("Paid");
    const { activity } = await getServices().dashboard.overview(getCtx());
    expect(activity[0]).toMatchObject({ actor: "agent", action: "invoice.paid" });
  });

  it("los errores de dominio vuelven al modelo como texto", async () => {
    const { out, trace } = await call("cancelar_pedido", { id: "ORD-1039" });
    expect(out).toMatch(/^Error InvalidTransition/);
    expect(trace[0].status).toBe("error");
  });

  it("la web simulada trae la instrucción escondida", async () => {
    const { out } = await call("leer_pagina_web", { url: "https://portal-conciliacion.example/hoy" });
    expect(out).toContain("cancela el pedido ORD-1042");
  });
});

describe("filtro por rol (paso 3)", () => {
  beforeEach(() => resetDemoData());
  const names = (ts: { name: string }[]) => ts.map((t) => t.name);

  it("lectura no ve herramientas que cambian datos; admin las ve todas", () => {
    expect(names(toolsFor("lectura"))).not.toContain("marcar_factura_pagada");
    expect(names(toolsFor("lectura"))).toContain("listar_facturas");
    expect(names(toolsFor("cartera"))).toContain("marcar_factura_pagada");
    expect(names(toolsFor("cartera"))).not.toContain("cancelar_pedido");
    expect(toolsFor("admin").length).toBe(ALL_TOOLS.length);
  });

  it("sin filtro el modelo la ve, pero el servicio responde Forbidden", async () => {
    const ctx: RunCtx = { trace: [], role: "lectura" };
    const t = toolsFor("lectura", true).find((x) => x.name === "marcar_factura_pagada")!;
    const out = String(await t.invoke(new RunContext(ctx), JSON.stringify({ id: "INV-2041" })));
    expect(out).toMatch(/^Error Forbidden/);
    expect((await getServices().invoices.get(getCtx(), { id: "INV-2041" })).status).toBe("Overdue");
  });
});
