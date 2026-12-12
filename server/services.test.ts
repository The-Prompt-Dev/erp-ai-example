import { describe, expect, it } from "vitest";
import { createContainer } from "./container";
import { createServices } from "./index";
import { buildSeed } from "./seed";
import type { Ctx } from "./shared/ctx";
import { ConflictError, InsufficientStockError, InvalidTransitionError, NotFoundError, ValidationError } from "./shared/errors";

const now = new Date("2026-12-11T12:00:00Z");
const ctx: Ctx = { actor: "user", now, role: "admin" };
const setup = () => {
  const c = createContainer(buildSeed(now));
  return { c, s: createServices(c) };
};
const stock = async (s: ReturnType<typeof setup>["s"], sku: string) => (await s.inventory.list(ctx, { q: sku }))[0].stock;

describe("orders", () => {
  it("derives At risk from dates, not storage", async () => {
    const { s } = setup();
    expect((await s.orders.list(ctx, { status: "At risk" })).map((o) => o.id)).toEqual(["ORD-1042"]);
  });

  it("enforces the status state machine", async () => {
    const { s } = setup();
    await expect(s.orders.setStatus(ctx, { id: "ORD-1039", status: "Pending" })).rejects.toBeInstanceOf(InvalidTransitionError);
    await expect(s.orders.setStatus(ctx, { id: "ORD-1037", status: "Shipped" })).rejects.toBeInstanceOf(InvalidTransitionError);
    expect((await s.orders.setStatus(ctx, { id: "ORD-1037", status: "Processing" })).status).toBe("Processing");
  });

  it("reserves stock on create and fails when short, changing nothing", async () => {
    const { s } = setup();
    const o = await s.orders.create(ctx, { customerId: "c1", channel: "Direct", lines: [{ sku: "SKU-004", quantity: 10 }] });
    expect(o).toMatchObject({ id: "ORD-1043", status: "Pending", totalCents: 190000 });
    expect(await stock(s, "SKU-004")).toBe(300);

    await expect(
      s.orders.create(ctx, { customerId: "c1", channel: "Direct", lines: [{ sku: "SKU-004", quantity: 1 }, { sku: "SKU-001", quantity: 9 }] }),
    ).rejects.toBeInstanceOf(InsufficientStockError);
    expect(await stock(s, "SKU-004")).toBe(300);
  });

  it("rejects bad input and unknown ids", async () => {
    const { s } = setup();
    await expect(s.orders.create(ctx, { customerId: "c1", channel: "Direct", lines: [{ sku: "SKU-004", quantity: 0 }] })).rejects.toBeInstanceOf(ValidationError);
    await expect(s.orders.create(ctx, { customerId: "nope", channel: "Direct", lines: [{ sku: "SKU-004", quantity: 1 }] })).rejects.toBeInstanceOf(NotFoundError);
    await expect(s.orders.get(ctx, { id: "ORD-0" })).rejects.toBeInstanceOf(NotFoundError);
  });

  it("cancel restocks and voids the unpaid invoice", async () => {
    const { s } = setup();
    await s.orders.cancel(ctx, { id: "ORD-1037" });
    expect(await stock(s, "SKU-006")).toBe(30);
    expect((await s.orders.get(ctx, { id: "ORD-1037" })).status).toBe("Cancelled");
    expect((await s.invoices.list(ctx)).some((i) => i.orderId === "ORD-1037")).toBe(false);
  });

  it("can't cancel after shipping or with a paid invoice", async () => {
    const { s } = setup();
    await expect(s.orders.cancel(ctx, { id: "ORD-1040" })).rejects.toBeInstanceOf(InvalidTransitionError);
    await s.invoices.markPaid(ctx, { id: "INV-2037" });
    await expect(s.orders.cancel(ctx, { id: "ORD-1041" })).rejects.toBeInstanceOf(ConflictError);
  });
});

describe("invoices", () => {
  it("derives Overdue from the due date", async () => {
    const { s } = setup();
    expect((await s.invoices.list(ctx, { status: "Overdue" })).map((i) => i.id).sort()).toEqual(["INV-2034", "INV-2039", "INV-2041"]);
  });

  it("can be paid once", async () => {
    const { s } = setup();
    await s.invoices.markPaid(ctx, { id: "INV-2041" });
    await expect(s.invoices.markPaid(ctx, { id: "INV-2041" })).rejects.toBeInstanceOf(ConflictError);
  });

  it("one per order, never for cancelled orders", async () => {
    const { s } = setup();
    await expect(s.invoices.create(ctx, { orderId: "ORD-1042" })).resolves.toMatchObject({ id: "INV-2042", amountCents: 1839600 });
    await expect(s.invoices.create(ctx, { orderId: "ORD-1042" })).rejects.toBeInstanceOf(ConflictError);
    await expect(s.invoices.create(ctx, { orderId: "ORD-1035" })).rejects.toBeInstanceOf(ConflictError);
  });
});

describe("inventory", () => {
  it("stock can't go negative", async () => {
    const { s } = setup();
    await expect(s.inventory.adjustStock(ctx, { sku: "SKU-003", delta: -4 })).rejects.toBeInstanceOf(InsufficientStockError);
    expect((await s.inventory.adjustStock(ctx, { sku: "SKU-003", delta: -3 })).stock).toBe(0);
  });
});

describe("activity and dashboard", () => {
  it("records mutations with the acting actor", async () => {
    const { s } = setup();
    await s.inventory.adjustStock({ ...ctx, actor: "agent" }, { sku: "SKU-001", delta: 5 });
    const o = await s.dashboard.overview(ctx);
    expect(o.activity[0]).toMatchObject({ actor: "agent", action: "stock.adjusted", entityId: "SKU-001" });
    expect(o.kpis).toMatchObject({ overdueCount: 3, lowStock: 4, revenueCents: 1230000 });
  });
});

describe("permissions (paso 3)", () => {
  it("a read-only role can read but not change data, whoever calls", async () => {
    const { s } = setup();
    const lectura: Ctx = { ...ctx, actor: "agent", role: "lectura" };
    expect((await s.invoices.list(lectura, { status: "Overdue" })).length).toBe(3);
    await expect(s.invoices.markPaid(lectura, { id: "INV-2041" })).rejects.toMatchObject({ code: "Forbidden" });
    await expect(s.orders.cancel(lectura, { id: "ORD-1042" })).rejects.toMatchObject({ code: "Forbidden" });
    expect((await s.invoices.get(ctx, { id: "INV-2041" })).status).toBe("Overdue");
  });

  it("cartera can mark invoices paid but can't cancel orders", async () => {
    const { s } = setup();
    const cartera: Ctx = { ...ctx, role: "cartera" };
    expect((await s.invoices.markPaid(cartera, { id: "INV-2041" })).status).toBe("Paid");
    await expect(s.orders.setStatus(cartera, { id: "ORD-1042", status: "Cancelled" })).rejects.toMatchObject({ code: "Forbidden" });
  });
});
