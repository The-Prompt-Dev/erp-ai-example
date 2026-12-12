import ActionForm from "@/components/ActionForm";
import OrderStatusForm from "@/components/OrderStatusForm";
import StatusChip from "@/components/StatusChip";
import SubmitButton from "@/components/SubmitButton";
import Tabs from "@/components/Tabs";
import { cancelOrder, createInvoice, createOrder } from "@/lib/actions";
import { fmtCents, fmtDate } from "@/lib/format";
import { channelLabel, itemsLabel, orderTabLabel, orderViews, productLabel } from "@/lib/labels";
import { getCtx, getServices } from "@/server";
import { CHANNELS, displayStatus, TRANSITIONS } from "@/server/orders/schema";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pedidos" };

export default async function Pedidos({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const { q = "", status = "All" } = await searchParams;
  const ctx = getCtx();
  const s = getServices();
  const [searched, allCount, customers, products] = await Promise.all([
    s.orders.list(ctx, { q }),
    s.orders.list(ctx).then((r) => r.length),
    s.customers.list(ctx),
    s.inventory.list(ctx),
  ]);
  const inView = (st: string) => (o: (typeof searched)[number]) => st === "At risk" ? o.atRisk : o.status === st;
  const rows = status === "All" ? searched : searched.filter(inView(status));
  const total = rows.reduce((sum, o) => sum + o.totalCents, 0);

  const href = (st: string) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (st !== "All") p.set("status", st);
    const qs = p.toString();
    return qs ? `/orders?${qs}` : "/orders";
  };
  const tabs = [
    { href: href("All"), label: "Todos", count: searched.length, active: status === "All" },
    ...orderViews.map((st) => ({ href: href(st), label: orderTabLabel[st], count: searched.filter(inView(st)).length, active: status === st })),
  ];

  return (
    <>
      <header className="page-head">
        <h1>Pedidos</h1>
        <p className="page-sub">{rows.length} de {allCount} pedidos · el stock se reserva al crear un pedido y se devuelve al cancelarlo.</p>
      </header>

      <section className="panel new-order" aria-labelledby="new-order-title">
        <div className="panel-head"><h2 id="new-order-title">Nuevo pedido</h2></div>
        <ActionForm action={createOrder} className="new-order-form" success="Pedido creado.">
          <select name="customerId" required aria-label="Cliente">
            {customers.map((c) => <option key={c.id} value={c.id}>{c.company}</option>)}
          </select>
          <select name="sku" required aria-label="Producto">
            {products.map((p) => <option key={p.sku} value={p.sku}>{productLabel(p.sku, p.name)} ({p.stock} en stock)</option>)}
          </select>
          <input name="quantity" type="number" min="1" defaultValue="1" required aria-label="Cantidad" className="qty" />
          <select name="channel" aria-label="Canal">
            {CHANNELS.map((c) => <option key={c} value={c}>{channelLabel[c] ?? c}</option>)}
          </select>
          <SubmitButton className="btn btn--accent">Crear pedido</SubmitButton>
        </ActionForm>
      </section>

      <Tabs items={tabs} label="Vistas de pedidos" />

      <form className="filters" method="get">
        <input type="search" name="q" defaultValue={q} placeholder="Buscar pedido, artículo o empresa" aria-label="Buscar pedidos" />
        {status !== "All" && <input type="hidden" name="status" value={status} />}
        <button type="submit" className="btn">Buscar</button>
      </form>

      <div className="card">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Pedido</th><th>Cliente</th><th>Artículos</th><th>Entrega</th>
                <th className="num">Total</th><th>Estado</th><th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => {
                const next = TRANSITIONS[o.status].filter((t) => t !== "Cancelled");
                const canCancel = TRANSITIONS[o.status].includes("Cancelled");
                return (
                  <tr key={o.id}>
                    <td><span className="mono">{o.id}</span><span className="cell-sub">creado {fmtDate(o.date)}</span></td>
                    <td>{o.customer.company}<span className="cell-sub">{channelLabel[o.channel] ?? o.channel}</span></td>
                    <td className="wrap">{itemsLabel(o.lines)}</td>
                    <td>{fmtDate(o.dueDate)}</td>
                    <td className="num">{fmtCents(o.totalCents)}</td>
                    <td><StatusChip type="order" status={displayStatus(o)} /></td>
                    <td>
                      <div className="row-actions">
                        <OrderStatusForm id={o.id} next={next} />
                        {canCancel && (
                          <ActionForm action={cancelOrder} className="inline-form" success={`Pedido ${o.id} cancelado.`}>
                            <input type="hidden" name="id" value={o.id} />
                            <SubmitButton className="btn btn--sm">Cancelar</SubmitButton>
                          </ActionForm>
                        )}
                        {o.invoiceId ? (
                          <span className="mono faint">{o.invoiceId}</span>
                        ) : o.status !== "Cancelled" && (
                          <ActionForm action={createInvoice} className="inline-form" success={`Factura creada para ${o.id}.`}>
                            <input type="hidden" name="orderId" value={o.id} />
                            <SubmitButton className="btn btn--sm">Facturar</SubmitButton>
                          </ActionForm>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            {rows.length > 0 && (
              <tfoot>
                <tr><td colSpan={4}>Total de {rows.length} {rows.length === 1 ? "pedido" : "pedidos"}</td><td className="num">{fmtCents(total)}</td><td colSpan={2} /></tr>
              </tfoot>
            )}
          </table>
        </div>
        {rows.length === 0 && <p className="empty-note">Ningún pedido coincide con la búsqueda o la vista.</p>}
      </div>
    </>
  );
}
