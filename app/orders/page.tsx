import OrderStatusForm from "@/components/OrderStatusForm";
import StatusChip from "@/components/StatusChip";
import Tabs from "@/components/Tabs";
import { customerName, db, type OrderStatus } from "@/lib/db";
import { fmtDate, fmtMoney } from "@/lib/format";
import { orderStatuses, orderTabLabel } from "@/lib/labels";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pedidos" };

export default async function Pedidos({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const { q = "", status = "All" } = await searchParams;
  const all = db().orders;
  const searched = all.filter((o) => `${o.id} ${o.item} ${customerName(o.customerId)?.company ?? ""}`.toLowerCase().includes(q.toLowerCase()));
  const rows = searched.filter((o) => status === "All" || o.status === status);
  const total = rows.reduce((s, o) => s + o.total, 0);

  const href = (st: string) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (st !== "All") p.set("status", st);
    const qs = p.toString();
    return qs ? `/orders?${qs}` : "/orders";
  };
  const tabs = [
    { href: href("All"), label: "Todos", count: searched.length, active: status === "All" },
    ...orderStatuses.map((st: OrderStatus) => ({
      href: href(st), label: orderTabLabel[st],
      count: searched.filter((o) => o.status === st).length, active: status === st,
    })),
  ];

  return (
    <>
      <header className="page-head">
        <h1>Pedidos</h1>
        <p className="page-sub">{rows.length} de {all.length} pedidos · el cambio de estado se aplica al instante en los datos simulados.</p>
      </header>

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
                <th>Pedido</th><th>Cliente</th><th>Artículo</th><th>Entrega</th>
                <th className="num">Total</th><th>Estado</th><th>Cambiar estado</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => (
                <tr key={o.id}>
                  <td className="mono">{o.id}</td>
                  <td>{customerName(o.customerId)?.company}</td>
                  <td>{o.item}</td>
                  <td>{fmtDate(o.dueDate)}</td>
                  <td className="num">{fmtMoney(o.total)}</td>
                  <td><StatusChip type="order" status={o.status} /></td>
                  <td><OrderStatusForm id={o.id} status={o.status} /></td>
                </tr>
              ))}
            </tbody>
            {rows.length > 0 && (
              <tfoot>
                <tr><td colSpan={4}>Total de {rows.length} {rows.length === 1 ? "pedido" : "pedidos"}</td><td className="num">{fmtMoney(total)}</td><td colSpan={2} /></tr>
              </tfoot>
            )}
          </table>
        </div>
        {rows.length === 0 && <p className="empty-note">Ningún pedido coincide con la búsqueda o la vista.</p>}
      </div>
    </>
  );
}
