import { db, money } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function Customers() {
  const d = db();
  return (
    <>
      <header className="page-head"><div><h1>Customers</h1><p>{d.customers.length} accounts · totals computed from orders and invoices.</p></div></header>
      <article className="card"><div className="table-wrap"><table>
        <thead><tr><th>Company</th><th>Contact</th><th>Country</th><th>Tier</th><th>Orders</th><th>Order value</th><th>Outstanding</th></tr></thead>
        <tbody>{d.customers.map((c) => {
          const orders = d.orders.filter((o) => o.customerId === c.id);
          const outstanding = d.invoices.filter((i) => i.customerId === c.id && i.status !== "Paid").reduce((s, i) => s + i.amount, 0);
          return <tr key={c.id}>
            <td><strong>{c.company}</strong></td><td>{c.name}<br /><small>{c.email}</small></td><td>{c.country}</td>
            <td><span className="pill pill-processing">{c.tier}</span></td><td>{orders.length}</td>
            <td>{money(orders.reduce((s, o) => s + o.total, 0))}</td><td>{outstanding ? money(outstanding) : "—"}</td>
          </tr>;
        })}</tbody>
      </table></div></article>
    </>
  );
}
