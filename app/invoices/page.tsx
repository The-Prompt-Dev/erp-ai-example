import ActionForm from "@/components/ActionForm";
import StatusChip from "@/components/StatusChip";
import SubmitButton from "@/components/SubmitButton";
import Tabs from "@/components/Tabs";
import { markInvoicePaid } from "@/lib/actions";
import { fmtCents, fmtDate } from "@/lib/format";
import { invoiceStatuses, invoiceTabLabel } from "@/lib/labels";
import { getCtx, getServices } from "@/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "Facturas" };

export default async function Facturas({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status = "All" } = await searchParams;
  const all = await getServices().invoices.list(getCtx());
  const rows = all.filter((i) => status === "All" || i.status === status);
  const total = rows.reduce((s, i) => s + i.amountCents, 0);

  const href = (st: string) => (st === "All" ? "/invoices" : `/invoices?status=${st}`);
  const tabs = [
    { href: href("All"), label: "Todas", count: all.length, active: status === "All" },
    ...invoiceStatuses.map((st) => ({
      href: href(st), label: invoiceTabLabel[st], count: all.filter((i) => i.status === st).length, active: status === st,
    })),
  ];

  return (
    <>
      <header className="page-head">
        <h1>Facturas</h1>
        <p className="page-sub">{rows.length} de {all.length} facturas · "Vencida" se calcula con la fecha de hoy; al marcar una como pagada se actualiza el resumen.</p>
      </header>

      <Tabs items={tabs} label="Vistas de facturas" />

      <div className="card">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Factura</th><th>Cliente</th><th>Pedido</th><th>Emitida</th><th>Vence</th>
                <th className="num">Importe</th><th>Estado</th><th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((i) => (
                <tr key={i.id}>
                  <td className="mono">{i.id}</td>
                  <td>{i.customer.company}</td>
                  <td className="mono">{i.orderId}</td>
                  <td>{fmtDate(i.issued)}</td>
                  <td>{fmtDate(i.due)}</td>
                  <td className="num">{fmtCents(i.amountCents)}</td>
                  <td><StatusChip type="invoice" status={i.status} /></td>
                  <td>
                    {i.status !== "Paid" && (
                      <ActionForm action={markInvoicePaid} success={`Factura ${i.id} marcada como pagada.`}>
                        <input type="hidden" name="id" value={i.id} />
                        <SubmitButton className="btn btn--sm btn--accent">Marcar pagada</SubmitButton>
                      </ActionForm>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
            {rows.length > 0 && (
              <tfoot>
                <tr><td colSpan={5}>Total de {rows.length} {rows.length === 1 ? "factura" : "facturas"}</td><td className="num">{fmtCents(total)}</td><td colSpan={2} /></tr>
              </tfoot>
            )}
          </table>
        </div>
        {rows.length === 0 && <p className="empty-note">Ninguna factura coincide con esta vista.</p>}
      </div>
    </>
  );
}
