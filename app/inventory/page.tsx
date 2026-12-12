import { Minus, Plus } from "@phosphor-icons/react/dist/ssr";
import ActionForm from "@/components/ActionForm";
import StatusChip from "@/components/StatusChip";
import StockCell from "@/components/StockCell";
import SubmitButton from "@/components/SubmitButton";
import Tabs from "@/components/Tabs";
import { adjustStock } from "@/lib/actions";
import { fmtCents } from "@/lib/format";
import { categoryLabel, productLabel } from "@/lib/labels";
import { getCtx, getServices } from "@/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "Inventario" };

export default async function Inventario({ searchParams }: { searchParams: Promise<{ q?: string; low?: string }> }) {
  const { q = "", low } = await searchParams;
  const ctx = getCtx();
  const s = getServices();
  const [searched, allCount] = await Promise.all([s.inventory.list(ctx, { q }), s.inventory.list(ctx).then((r) => r.length)]);
  const rows = low ? searched.filter((p) => p.low) : searched;

  const href = (onlyLow: boolean) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (onlyLow) p.set("low", "1");
    const qs = p.toString();
    return qs ? `/inventory?${qs}` : "/inventory";
  };

  return (
    <>
      <header className="page-head">
        <h1>Inventario</h1>
        <p className="page-sub">{rows.length} de {allCount} productos · los botones − y + reciben o retiran stock (nunca por debajo de 0).</p>
      </header>

      <Tabs
        label="Vistas de inventario"
        items={[
          { href: href(false), label: "Todos", count: searched.length, active: !low },
          { href: href(true), label: "Stock bajo", count: searched.filter((p) => p.low).length, active: Boolean(low) },
        ]}
      />

      <form className="filters" method="get">
        <input type="search" name="q" defaultValue={q} placeholder="Buscar SKU, producto o proveedor" aria-label="Buscar productos" />
        {low && <input type="hidden" name="low" value="1" />}
        <button type="submit" className="btn">Buscar</button>
      </form>

      <div className="card">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>SKU</th><th>Producto</th><th>Categoría</th><th>Proveedor</th>
                <th className="num">Precio unitario</th><th className="num">Stock / reorden</th><th>Estado</th><th>Ajustar</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.sku}>
                  <td className="mono">{p.sku}</td>
                  <td className="td-strong">{productLabel(p.sku, p.name)}</td>
                  <td>{categoryLabel(p.category)}</td>
                  <td>{p.supplier}</td>
                  <td className="num">{fmtCents(p.priceCents)}</td>
                  <StockCell stock={p.stock} reorderAt={p.reorderAt} />
                  <td><StatusChip type="stock" status={p.low ? "low" : "ok"} /></td>
                  <td>
                    <span className="stepper">
                      <ActionForm action={adjustStock} failure={`No se pudo ajustar el stock de ${p.sku}.`}>
                        <input type="hidden" name="sku" value={p.sku} />
                        <input type="hidden" name="delta" value="-1" />
                        <SubmitButton className="btn btn--icon" label={`Restar una unidad de ${p.sku}`} disabled={p.stock === 0}>
                          <Minus size={16} weight="regular" aria-hidden="true" />
                        </SubmitButton>
                      </ActionForm>
                      <ActionForm action={adjustStock} failure={`No se pudo ajustar el stock de ${p.sku}.`}>
                        <input type="hidden" name="sku" value={p.sku} />
                        <input type="hidden" name="delta" value="1" />
                        <SubmitButton className="btn btn--icon" label={`Sumar una unidad a ${p.sku}`}>
                          <Plus size={16} weight="regular" aria-hidden="true" />
                        </SubmitButton>
                      </ActionForm>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && <p className="empty-note">Ningún producto coincide con la búsqueda o la vista.</p>}
      </div>
    </>
  );
}
