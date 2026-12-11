import ActionForm from "@/components/ActionForm";
import { cancelOrder, createInvoice, createOrder, setOrderStatus } from "@/lib/actions";
import { money } from "@/lib/format";
import { getCtx, getServices } from "@/server";
import { CHANNELS, displayStatus, ORDER_STATUSES, TRANSITIONS } from "@/server/orders/schema";

export const dynamic = "force-dynamic";

export default async function Orders({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const { q = "", status = "All" } = await searchParams;
  const ctx = getCtx();
  const s = getServices();
  const [rows, customers, products] = await Promise.all([
    s.orders.list(ctx, { q, status: status === "All" ? undefined : status }),
    s.customers.list(ctx),
    s.inventory.list(ctx),
  ]);

  return (
    <>
      <header className="page-head"><div><h1>Orders</h1><p>{rows.length} orders · stock is reserved on create and restored on cancel.</p></div></header>

      <article className="card new-order">
        <div className="card-head"><h2>New order</h2></div>
        <ActionForm action={createOrder} className="filters">
          <select name="customerId" required>{customers.map((c) => <option key={c.id} value={c.id}>{c.company}</option>)}</select>
          <select name="sku" required>{products.map((p) => <option key={p.sku} value={p.sku}>{p.name} ({p.stock} in stock)</option>)}</select>
          <input name="quantity" type="number" min="1" defaultValue="1" required style={{ maxWidth: 90, minWidth: 0 }} />
          <select name="channel">{CHANNELS.map((c) => <option key={c}>{c}</option>)}</select>
          <button className="btn-primary" type="submit">Create order</button>
        </ActionForm>
      </article>

      <form className="filters" method="get">
        <input name="q" defaultValue={q} placeholder="Search order, item, company…" />
        <select name="status" defaultValue={status}>
          <option>All</option>{[...ORDER_STATUSES, "At risk"].map((st) => <option key={st}>{st}</option>)}
        </select>
        <button type="submit">Filter</button>
      </form>
      <article className="card"><div className="table-wrap"><table>
        <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Date</th><th>Due</th><th>Channel</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>{rows.map((o) => {
          const next = TRANSITIONS[o.status].filter((t) => t !== "Cancelled");
          return (
            <tr key={o.id}>
              <td className="mono">{o.id}</td><td>{o.customer.company}</td><td>{o.items}</td><td>{o.date}</td><td>{o.dueDate}</td><td>{o.channel}</td><td>{money(o.totalCents)}</td>
              <td><span className={`pill pill-${displayStatus(o).toLowerCase().replace(" ", "-")}`}>{displayStatus(o)}</span></td>
              <td><div className="inline-form">
                {next.length > 0 && (
                  <ActionForm action={setOrderStatus} className="inline-form">
                    <input type="hidden" name="id" value={o.id} />
                    <select name="status">{next.map((t) => <option key={t}>{t}</option>)}</select>
                    <button type="submit">Save</button>
                  </ActionForm>
                )}
                {TRANSITIONS[o.status].includes("Cancelled") && (
                  <ActionForm action={cancelOrder} className="inline-form"><input type="hidden" name="id" value={o.id} /><button type="submit">Cancel</button></ActionForm>
                )}
                {o.invoiceId ? <span className="mono">{o.invoiceId}</span> : o.status !== "Cancelled" && (
                  <ActionForm action={createInvoice} className="inline-form"><input type="hidden" name="orderId" value={o.id} /><button type="submit">Invoice</button></ActionForm>
                )}
              </div></td>
            </tr>
          );
        })}</tbody>
      </table></div>{rows.length === 0 && <p className="empty">No orders match.</p>}</article>
    </>
  );
}
