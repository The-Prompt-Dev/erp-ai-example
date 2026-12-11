import Link from "next/link";
import { customerName, db, isLow, money, stats } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function Dashboard() {
  const d = db();
  const s = stats();
  const max = Math.max(...s.monthly.map((m) => m.value));
  const low = d.products.filter(isLow);
  const overdue = d.invoices.filter((i) => i.status === "Overdue");

  return (
    <>
      <header className="page-head">
        <div><h1>Good morning</h1><p>Here is what needs attention today.</p></div>
        <span className="badge-demo">Demo data</span>
      </header>

      <section className="kpis">
        <article className="kpi"><span>Collected revenue</span><strong>{money(s.revenue)}</strong><small>from paid invoices</small></article>
        <article className="kpi"><span>Order pipeline</span><strong>{money(s.pipeline)}</strong><small>{s.activeOrders} active orders</small></article>
        <article className="kpi warn"><span>Overdue invoices</span><strong>{money(s.overdueAmount)}</strong><small>{s.overdueCount} invoices need follow-up</small></article>
        <article className="kpi warn"><span>Low stock items</span><strong>{s.lowStock}</strong><small>at or below reorder point</small></article>
      </section>

      <section className="grid-2">
        <article className="card">
          <div className="card-head"><h2>Revenue by month</h2><span>USD · last 6 months</span></div>
          <div className="chart">
            {s.monthly.map((m) => (
              <div className="bar-col" key={m.label}>
                <span className="bar-val">{money(m.value)}</span>
                <div className="bar" style={{ height: `${(m.value / max) * 140}px` }} />
                <small>{m.label}</small>
              </div>
            ))}
          </div>
        </article>

        <article className="card">
          <div className="card-head"><h2>Needs attention</h2><Link href="/inventory">View inventory →</Link></div>
          <ul className="alert-list">
            {low.map((p) => (
              <li key={p.sku}><div><strong>{p.name}</strong><small>{p.sku} · reorder at {p.reorderAt}</small></div><span className="pill pill-red">{p.stock} left</span></li>
            ))}
          </ul>
          <div className="card-head sub"><h3>Overdue invoices</h3><Link href="/invoices">View all →</Link></div>
          <ul className="alert-list">
            {overdue.map((i) => (
              <li key={i.id}><div><strong>{i.id}</strong><small>{customerName(i.customerId)?.company} · due {i.due}</small></div><span className="pill pill-red">{money(i.amount)}</span></li>
            ))}
          </ul>
        </article>
      </section>

      <article className="card">
        <div className="card-head"><h2>Recent orders</h2><Link href="/orders">View all →</Link></div>
        <div className="table-wrap"><table>
          <thead><tr><th>Order</th><th>Customer</th><th>Item</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>{d.orders.slice(0, 5).map((o) => (
            <tr key={o.id}><td className="mono">{o.id}</td><td>{customerName(o.customerId)?.company}</td><td>{o.item}</td><td>{money(o.total)}</td><td><span className={`pill pill-${o.status.toLowerCase().replace(" ", "-")}`}>{o.status}</span></td></tr>
          ))}</tbody>
        </table></div>
      </article>
    </>
  );
}
