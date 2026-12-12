import { Minus, Plus } from "@phosphor-icons/react/dist/ssr";
import ActionForm from "@/components/ActionForm";
import StatusChip from "@/components/StatusChip";
import StockCell from "@/components/StockCell";
import SubmitButton from "@/components/SubmitButton";
import Tabs from "@/components/Tabs";
import { adjustStock } from "@/lib/actions";
import { db, isLow } from "@/lib/db";
import { fmtMoney } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Inventario" };

export default async function Inventario({ searchParams }: { searchParams: Promise<{ q?: string; low?: string }> }) {
  const { q = "", low } = await searchParams;
  const all = db().products;
  const searched = all.filter((p) => `${p.sku} ${p.name} ${p.category} ${p.supplier}`.toLowerCase().includes(q.toLowerCase()));
  const rows = searched.filter((p) => !low || isLow(p));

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
        <p className="page-sub">{rows.length} de {all.length} productos · los botones − y + ajustan el stock simulado.</p>
      </header>

      <Tabs
        label="Vistas de inventario"
        items={[
          { href: href(false), label: "Todos", count: searched.length, active: !low },
          { href: href(true), label: "Stock bajo", count: searched.filter(isLow).length, active: Boolean(low) },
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
                  <td className="td-strong">{p.name}</td>
                  <td>{p.category}</td>
                  <td>{p.supplier}</td>
                  <td className="num">{fmtMoney(p.price)}</td>
                  <StockCell stock={p.stock} reorderAt={p.reorderAt} />
                  <td><StatusChip type="stock" status={isLow(p) ? "low" : "ok"} /></td>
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
