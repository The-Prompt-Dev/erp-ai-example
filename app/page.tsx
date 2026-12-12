import AnimatedNumber from "@/components/AnimatedNumber";
import AttentionQueue from "@/components/AttentionQueue";
import RevenueChart from "@/components/RevenueChart";
import StockChart from "@/components/StockChart";
import { fmtDateTime, fmtLongToday } from "@/lib/format";
import { activityLabel, actorLabel } from "@/lib/labels";
import { getCtx, getServices } from "@/server";

export const dynamic = "force-dynamic";

export default async function Resumen() {
  const ctx = getCtx();
  const s = getServices();
  const [o, orders, products] = await Promise.all([s.dashboard.overview(ctx), s.orders.list(ctx), s.inventory.list(ctx)]);
  const k = o.kpis;
  // Mismo criterio que kpis.pipelineCents: pedidos pendientes o en proceso (sin "Enviado").
  const toShip = orders.filter((x) => x.status === "Pending" || x.status === "Processing").length;
  const atRisk = orders.filter((x) => x.atRisk);

  return (
    <>
      <header className="page-head">
        <h1>Resumen</h1>
        <p className="page-sub">{fmtLongToday(ctx.now)}</p>
      </header>

      <section className="band" aria-label="Cifras clave">
        <div className="band-main">
          <span className="band-label">Cobrado en facturas pagadas</span>
          <span className="band-big"><AnimatedNumber value={k.revenueCents / 100} currency /></span>
        </div>
        <dl className="band-rest">
          <div>
            <dt>Pedidos por despachar</dt>
            <dd><AnimatedNumber value={k.pipelineCents / 100} currency /></dd>
            <small>{toShip} pedidos sin enviar</small>
          </div>
          <div>
            <dt>Vencido por cobrar</dt>
            <dd><AnimatedNumber value={k.overdueCents / 100} currency /></dd>
            <small>{k.overdueCount} facturas</small>
          </div>
          <div>
            <dt>Productos bajo reorden</dt>
            <dd><AnimatedNumber value={k.lowStock} /></dd>
            <small>en o por debajo del punto de reorden</small>
          </div>
        </dl>
      </section>

      <AttentionQueue orders={atRisk} invoices={o.overdue} products={o.lowStock} />

      <div className="charts">
        <RevenueChart data={o.monthly} />
        <StockChart products={products} />
      </div>

      <section className="panel activity" aria-labelledby="activity-title">
        <div className="panel-head">
          <h2 id="activity-title">Actividad reciente</h2>
          <span className="panel-sub">registro de cambios · quién y cuándo</span>
        </div>
        {o.activity.length === 0 ? (
          <p className="empty-note">Sin actividad todavía. Cambia un pedido, una factura o el stock.</p>
        ) : (
          <ul>
            {o.activity.map((a) => (
              <li key={a.id} className="activity-row">
                <span className={`chip ${a.actor === "agent" ? "chip--accent" : "chip--neutral"}`}>{actorLabel[a.actor] ?? a.actor}</span>
                <span className="activity-what"><span className="td-strong">{activityLabel[a.action] ?? a.action}</span> <span className="mono">{a.entityId}</span></span>
                <span className="faint">{fmtDateTime(a.at)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
