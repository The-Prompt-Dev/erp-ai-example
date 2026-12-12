import type { Product } from "@/lib/db";
import { fmtNumber } from "@/lib/format";

/**
 * Stock vs punto de reorden. Cada barra llega al doble de SU punto de reorden
 * (la marca vertical está al 50 %), así se comparan productos con escalas muy distintas.
 */
export default function StockChart({ products }: { products: Product[] }) {
  const rows = [...products].sort((a, b) => a.stock / a.reorderAt - b.stock / b.reorderAt);
  return (
    <section className="panel" aria-labelledby="stock-title">
      <div className="panel-head">
        <h2 id="stock-title">Stock vs punto de reorden</h2>
        <span className="panel-sub">unidades · {rows.length} productos</span>
      </div>
      <div className="chart-body">
        <ul className="bullets">
          {rows.map((p) => {
            const low = p.stock <= p.reorderAt;
            const pct = Math.min(p.stock / (p.reorderAt * 2), 1) * 100;
            return (
              <li key={p.sku}>
                <div className="bullet-top">
                  <span><span className="mono faint">{p.sku}</span> {p.name}</span>
                  <span className="num">{fmtNumber(p.stock)} de {fmtNumber(p.reorderAt)}</span>
                </div>
                <div className="bullet-track" role="img" aria-label={`${p.name}: ${p.stock} unidades, punto de reorden ${p.reorderAt}${low ? ", stock bajo" : ""}`}>
                  <span className={`bullet-fill${low ? " bullet-fill--low" : ""}`} style={{ width: `${pct}%` }} />
                  <span className="bullet-mark" />
                </div>
              </li>
            );
          })}
        </ul>
        <p className="chart-note">La marca vertical es el punto de reorden; la barra llega al doble.</p>
      </div>
    </section>
  );
}
