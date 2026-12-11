import ActionForm from "@/components/ActionForm";
import { markInvoicePaid } from "@/lib/actions";
import { money } from "@/lib/format";
import { getCtx, getServices } from "@/server";

export const dynamic = "force-dynamic";

export default async function Invoices({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status = "All" } = await searchParams;
  const rows = await getServices().invoices.list(getCtx(), { status: status === "All" ? undefined : status });

  return (
    <>
      <header className="page-head"><div><h1>Invoices</h1><p>{rows.length} invoices · mark one paid to update the dashboard.</p></div></header>
      <form className="filters" method="get">
        <select name="status" defaultValue={status}><option>All</option><option>Paid</option><option>Pending</option><option>Overdue</option></select>
        <button type="submit">Filter</button>
      </form>
      <article className="card"><div className="table-wrap"><table>
        <thead><tr><th>Invoice</th><th>Customer</th><th>Order</th><th>Issued</th><th>Due</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>{rows.map((i) => (
          <tr key={i.id}><td className="mono">{i.id}</td><td>{i.customer.company}</td><td className="mono">{i.orderId}</td><td>{i.issued}</td><td>{i.due}</td><td>{money(i.amountCents)}</td>
            <td><span className={`pill pill-${i.status.toLowerCase()}`}>{i.status}</span></td>
            <td>{i.status !== "Paid" && <ActionForm action={markInvoicePaid}><input type="hidden" name="id" value={i.id} /><button className="btn-primary" type="submit">Mark paid</button></ActionForm>}</td></tr>))}
        </tbody>
      </table></div>{rows.length === 0 && <p className="empty">No invoices match.</p>}</article>
    </>
  );
}
