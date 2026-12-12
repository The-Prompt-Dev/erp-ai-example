import AnimatedNumber from "@/components/AnimatedNumber";
import AttentionQueue from "@/components/AttentionQueue";
import RevenueChart from "@/components/RevenueChart";
import StockChart from "@/components/StockChart";
import { customerName, db, isLow, stats } from "@/lib/db";
import { fmtLongToday } from "@/lib/format";

export const dynamic = "force-dynamic";

export default function Resumen() {
  const d = db();
  const s = stats();
  const company = (id: string) => customerName(id)?.company ?? "—";

  const orders = d.orders.filter((o) => o.status === "At risk").map((o) => ({ ...o, company: company(o.customerId) }));
  const invoices = d.invoices.filter((i) => i.status === "Overdue").map((i) => ({ ...i, company: company(i.customerId) }));
  const products = d.products.filter(isLow);
  // Mismo criterio que stats().pipeline: pedidos que todavía no salen (sin "Enviado").
  const toShip = d.orders.filter((o) => ["Pending", "Processing", "At risk"].includes(o.status)).length;

  return (
    <>
      <header className="page-head">
        <h1>Resumen</h1>
        <p className="page-sub">{fmtLongToday()}</p>
      </header>

      <section className="band" aria-label="Cifras clave">
        <div className="band-main">
          <span className="band-label">Cobrado en facturas pagadas</span>
          <span className="band-big"><AnimatedNumber value={s.revenue} currency /></span>
        </div>
        <dl className="band-rest">
          <div>
            <dt>Pedidos por despachar</dt>
            <dd><AnimatedNumber value={s.pipeline} currency /></dd>
            <small>{toShip} pedidos sin enviar</small>
          </div>
          <div>
            <dt>Vencido por cobrar</dt>
            <dd><AnimatedNumber value={s.overdueAmount} currency /></dd>
            <small>{s.overdueCount} facturas</small>
          </div>
          <div>
            <dt>Productos bajo reorden</dt>
            <dd><AnimatedNumber value={s.lowStock} /></dd>
            <small>en o por debajo del punto de reorden</small>
          </div>
        </dl>
      </section>

      <AttentionQueue orders={orders} invoices={invoices} products={products} />

      <div className="charts">
        <RevenueChart data={s.monthly} />
        <StockChart products={d.products} />
      </div>
    </>
  );
}
