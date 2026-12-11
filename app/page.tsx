import Link from "next/link";
import { money } from "@/lib/format";
import { displayStatus } from "@/server/orders/schema";
import { getCtx, getServices } from "@/server";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const o = await getServices().dashboard.overview(getCtx());
  const k = o.kpis;
  const max = Math.max(...o.monthly.map((m) => m.valueCents));

  return (
    <>
      <header className="page-head">
        <div><h1>Good morning</h1><p>Here is what needs attention today.</p></div>
        <span className="badge-demo">Demo data</span>
      </header>

      <section className="kpis">
        <article className="kpi"><span>Collected revenue</span><strong>{money(k.revenueCents)}</strong><small>from paid invoices</small></article>
        <article className="kpi"><span>Order pipeline</span><strong>{money(k.pipelineCents)}</strong><small>{k.activeOrders} active orders</small></article>
        <article className="kpi warn"><span>Overdue invoices</span><strong>{money(k.overdueCents)}</strong><small>{k.overdueCount} invoices need follow-up</small></article>
        <article className="kpi warn"><span>Low stock items</span><strong>{k.lowStock}</strong><small>at or below reorder point</small></article>
      </section>

      <section className="grid-2">
        <article className="card">
          <div className="card-head"><h2>Revenue by month</h2><span>USD · last 6 months</span></div>
          <div className="chart">
            {o.monthly.map((m) => (
              <div className="bar-col" key={m.label}>
                <span className="bar-val">{money(m.valueCents)}</span>
                <div className="bar" style={{ height: `${(m.valueCents / max) * 140}px` }} />
                <small>{m.label}</small>
              </div>
            ))}
          </div>
        </article>

        <article className="card">
          <div className="card-head"><h2>Needs attention</h2><Link href="/inventory">View inventory →</Link></div>
          <ul className="alert-list">
            {o.lowStock.map((p) => (
              <li key={p.sku}><div><strong>{p.name}</strong><small>{p.sku} · reorder at {p.reorderAt}</small></div><span className="pill pill-red">{p.stock} left</span></li>
            ))}
          </ul>
          <div className="card-head sub"><h3>Overdue invoices</h3><Link href="/invoices">View all →</Link></div>
          <ul className="alert-list">
            {o.overdue.map((i) => (
              <li key={i.id}><div><strong>{i.id}</strong><small>{i.customer.company} · due {i.due}</small></div><span className="pill pill-red">{money(i.amountCents)}</span></li>
            ))}
          </ul>
        </article>
      </section>

      <article className="card">
        <div className="card-head"><h2>Recent orders</h2><Link href="/orders">View all →</Link></div>
        <div className="table-wrap"><table>
          <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>{o.recentOrders.map((r) => (
            <tr key={r.id}><td className="mono">{r.id}</td><td>{r.customer.company}</td><td>{r.items}</td><td>{money(r.totalCents)}</td><td><span className={`pill pill-${displayStatus(r).toLowerCase().replace(" ", "-")}`}>{displayStatus(r)}</span></td></tr>
          ))}</tbody>
        </table></div>
      </article>

      <article className="card">
        <div className="card-head"><h2>Recent activity</h2></div>
        {o.activity.length === 0 ? <p className="empty">Nothing yet. Change an order, invoice or stock level.</p> : (
          <ul className="alert-list">
            {o.activity.map((a) => (
              <li key={a.id}><div><strong>{a.summary}</strong><small>{a.actor} · {a.at.slice(11, 19)} UTC</small></div><span className="pill">{a.action}</span></li>
            ))}
          </ul>
        )}
      </article>
    </>
  );
}
