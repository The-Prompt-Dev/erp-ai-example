import { db } from "@/lib/db";
import { fmtMoney } from "@/lib/format";
import { countryLabel, tierLabel } from "@/lib/labels";

export const dynamic = "force-dynamic";
export const metadata = { title: "Clientes" };

export default function Clientes() {
  const d = db();
  const rows = d.customers.map((c) => {
    const orders = d.orders.filter((o) => o.customerId === c.id);
    return {
      c,
      orderCount: orders.length,
      orderValue: orders.reduce((s, o) => s + o.total, 0),
      outstanding: d.invoices.filter((i) => i.customerId === c.id && i.status !== "Paid").reduce((s, i) => s + i.amount, 0),
    };
  });
  const sum = (f: (r: (typeof rows)[number]) => number) => rows.reduce((s, r) => s + f(r), 0);

  return (
    <>
      <header className="page-head">
        <h1>Clientes</h1>
        <p className="page-sub">{rows.length} cuentas · los totales se calculan con los pedidos y las facturas.</p>
      </header>

      <div className="card">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Empresa</th><th>Contacto</th><th>Correo</th><th>País</th><th>Nivel</th>
                <th className="num">Pedidos</th><th className="num">Valor de pedidos</th><th className="num">Por cobrar</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ c, orderCount, orderValue, outstanding }) => (
                <tr key={c.id}>
                  <td className="td-strong">{c.company}</td>
                  <td>{c.name}</td>
                  <td className="muted">{c.email}</td>
                  <td>{countryLabel[c.country] ?? c.country}</td>
                  <td>{tierLabel[c.tier]}</td>
                  <td className="num">{orderCount}</td>
                  <td className="num">{fmtMoney(orderValue)}</td>
                  <td className="num">{outstanding ? fmtMoney(outstanding) : "—"}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={5}>Total de {rows.length} clientes</td>
                <td className="num">{sum((r) => r.orderCount)}</td>
                <td className="num">{fmtMoney(sum((r) => r.orderValue))}</td>
                <td className="num">{fmtMoney(sum((r) => r.outstanding))}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </>
  );
}
