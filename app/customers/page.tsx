import { fmtCents } from "@/lib/format";
import { countryLabel, tierLabel } from "@/lib/labels";
import { getCtx, getServices } from "@/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "Clientes" };

export default async function Clientes() {
  const rows = await getServices().customers.list(getCtx());
  const sum = (f: (r: (typeof rows)[number]) => number) => rows.reduce((s, r) => s + f(r), 0);

  return (
    <>
      <header className="page-head">
        <h1>Clientes</h1>
        <p className="page-sub">{rows.length} cuentas · los totales se calculan con los pedidos (sin cancelados) y las facturas.</p>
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
              {rows.map((c) => (
                <tr key={c.id}>
                  <td className="td-strong">{c.company}</td>
                  <td>{c.name}</td>
                  <td className="muted">{c.email}</td>
                  <td>{countryLabel[c.country] ?? c.country}</td>
                  <td>{tierLabel[c.tier]}</td>
                  <td className="num">{c.orderCount}</td>
                  <td className="num">{fmtCents(c.orderValueCents)}</td>
                  <td className="num">{c.outstandingCents ? fmtCents(c.outstandingCents) : "—"}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={5}>Total de {rows.length} clientes</td>
                <td className="num">{sum((r) => r.orderCount)}</td>
                <td className="num">{fmtCents(sum((r) => r.orderValueCents))}</td>
                <td className="num">{fmtCents(sum((r) => r.outstandingCents))}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </>
  );
}
