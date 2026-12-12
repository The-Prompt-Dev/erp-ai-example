import { fmtNumber } from "@/lib/format";

// La serie del servicio usa meses en inglés (server/dashboard/service.ts).
const MONTH_ES: Record<string, string> = { Jan: "ene", Feb: "feb", Mar: "mar", Apr: "abr", May: "may", Jun: "jun", Jul: "jul", Aug: "ago", Sep: "sep", Oct: "oct", Nov: "nov", Dec: "dic" };

/** Ingresos por mes: barras sólidas en SVG a mano, eje desde cero, valores visibles.
    La serie es fija en el servicio de resumen: no cambia con las acciones. */
export default function RevenueChart({ data: raw }: { data: { label: string; valueCents: number }[] }) {
  const data = raw.map((d) => ({ label: MONTH_ES[d.label] ?? d.label.toLowerCase(), value: Math.round(d.valueCents / 100) }));
  const W = 456, H = 232;
  const L = 52, R = W - 8, T = 24, B = 196;
  const plotW = R - L, plotH = B - T;
  const maxTick = Math.ceil(Math.max(...data.map((d) => d.value)) / 25000) * 25000;
  const ticks = Array.from({ length: maxTick / 25000 + 1 }, (_, i) => i * 25000);
  const slot = plotW / data.length;
  const barW = 40;
  const y = (v: number) => B - (v / maxTick) * plotH;

  return (
    <section className="panel" aria-labelledby="rev-title">
      <div className="panel-head">
        <h2 id="rev-title">Ingresos por mes</h2>
        <span className="panel-sub">US$ · últimos 6 meses · serie de ejemplo</span>
      </div>
      <div className="chart-body">
        <svg className="chart-svg" viewBox={`0 0 ${W} ${H}`} role="img"
          aria-label={`Ingresos por mes en dólares, serie de ejemplo: ${data.map((d) => `${d.label} ${fmtNumber(d.value)}`).join(", ")}`}>
          {ticks.map((t) => (
            <g key={t}>
              <line className={t === 0 ? "ch-base" : "ch-grid"} x1={L} x2={R} y1={y(t)} y2={y(t)} />
              <text className="ch-axis" x={L - 8} y={y(t) + 4} textAnchor="end">{fmtNumber(t)}</text>
            </g>
          ))}
          {data.map((d, i) => {
            const x = L + i * slot + (slot - barW) / 2;
            return (
              <g key={d.label}>
                <rect className="ch-bar" x={x} y={y(d.value)} width={barW} height={B - y(d.value)} />
                <text className="ch-val" x={x + barW / 2} y={y(d.value) - 6} textAnchor="middle">{fmtNumber(d.value)}</text>
                <text className="ch-axis" x={x + barW / 2} y={B + 20} textAnchor="middle">{d.label}</text>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
