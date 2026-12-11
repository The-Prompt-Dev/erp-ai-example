import { customerName, db, money, type OrderStatus } from "@/lib/db";
import { setOrderStatus } from "@/lib/actions";

export const dynamic = "force-dynamic";
const statuses: OrderStatus[] = ["Pending", "Processing", "Shipped", "Delivered", "At risk", "Cancelled"];

export default async function Orders({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const { q = "", status = "All" } = await searchParams;
  const rows = db().orders.filter((o) =>
    (status === "All" || o.status === status) &&
    (`${o.id} ${o.item} ${customerName(o.customerId)?.company ?? ""}`.toLowerCase().includes(q.toLowerCase())));

  return (
    <>
      <header className="page-head"><div><h1>Orders</h1><p>{rows.length} orders · statuses update the server-side mock instantly.</p></div></header>
      <form className="filters" method="get">
        <input name="q" defaultValue={q} placeholder="Search order, item, company…" />
        <select name="status" defaultValue={status}>
          <option>All</option>{statuses.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button type="submit">Filter</button>
      </form>
      <article className="card"><div className="table-wrap"><table>
        <thead><tr><th>Order</th><th>Customer</th><th>Item</th><th>Date</th><th>Due</th><th>Channel</th><th>Total</th><th>Status</th><th>Change</th></tr></thead>
        <tbody>{rows.map((o) => (
          <tr key={o.id}>
            <td className="mono">{o.id}</td><td>{customerName(o.customerId)?.company}</td><td>{o.item}</td><td>{o.date}</td><td>{o.dueDate}</td><td>{o.channel}</td><td>{money(o.total)}</td>
            <td><span className={`pill pill-${o.status.toLowerCase().replace(" ", "-")}`}>{o.status}</span></td>
            <td><form action={setOrderStatus} className="inline-form"><input type="hidden" name="id" value={o.id} /><select name="status" defaultValue={o.status}>{statuses.map((s) => <option key={s}>{s}</option>)}</select><button type="submit">Save</button></form></td>
          </tr>))}
        </tbody>
      </table></div>{rows.length === 0 && <p className="empty">No orders match.</p>}</article>
    </>
  );
}
