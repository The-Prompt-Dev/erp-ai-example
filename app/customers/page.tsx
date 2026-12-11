import { money } from "@/lib/format";
import { getCtx, getServices } from "@/server";

export const dynamic = "force-dynamic";

export default async function Customers() {
  const rows = await getServices().customers.list(getCtx());
  return (
    <>
      <header className="page-head"><div><h1>Customers</h1><p>{rows.length} accounts · totals computed from orders and invoices.</p></div></header>
      <article className="card"><div className="table-wrap"><table>
        <thead><tr><th>Company</th><th>Contact</th><th>Country</th><th>Tier</th><th>Orders</th><th>Order value</th><th>Outstanding</th></tr></thead>
        <tbody>{rows.map((c) => (
          <tr key={c.id}>
            <td><strong>{c.company}</strong></td><td>{c.name}<br /><small>{c.email}</small></td><td>{c.country}</td>
            <td><span className="pill pill-processing">{c.tier}</span></td><td>{c.orderCount}</td>
            <td>{money(c.orderValueCents)}</td><td>{c.outstandingCents ? money(c.outstandingCents) : "—"}</td>
          </tr>))}
        </tbody>
      </table></div></article>
    </>
  );
}
