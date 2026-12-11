import { db, isLow, money } from "@/lib/db";
import { adjustStock } from "@/lib/actions";

export const dynamic = "force-dynamic";

export default async function Inventory({ searchParams }: { searchParams: Promise<{ q?: string; low?: string }> }) {
  const { q = "", low } = await searchParams;
  const rows = db().products.filter((p) => (!low || isLow(p)) && (`${p.sku} ${p.name} ${p.category} ${p.supplier}`.toLowerCase().includes(q.toLowerCase())));

  return (
    <>
      <header className="page-head"><div><h1>Inventory</h1><p>{rows.length} products · ± buttons adjust the mock stock.</p></div></header>
      <form className="filters" method="get">
        <input name="q" defaultValue={q} placeholder="Search SKU, product, supplier…" />
        <label className="check"><input type="checkbox" name="low" value="1" defaultChecked={Boolean(low)} /> Low stock only</label>
        <button type="submit">Filter</button>
      </form>
      <article className="card"><div className="table-wrap"><table>
        <thead><tr><th>SKU</th><th>Product</th><th>Category</th><th>Supplier</th><th>Unit price</th><th>Stock</th><th>Status</th><th>Adjust</th></tr></thead>
        <tbody>{rows.map((p) => (
          <tr key={p.sku}><td className="mono">{p.sku}</td><td><strong>{p.name}</strong></td><td>{p.category}</td><td>{p.supplier}</td><td>{money(p.price)}</td>
            <td><strong className={isLow(p) ? "text-red" : ""}>{p.stock}</strong> <small>/ {p.reorderAt} reorder</small></td>
            <td>{isLow(p) ? <span className="pill pill-red">Low stock</span> : <span className="pill pill-green">In stock</span>}</td>
            <td><span className="inline-form">
              <form action={adjustStock}><input type="hidden" name="sku" value={p.sku} /><input type="hidden" name="delta" value="-1" /><button type="submit">−</button></form>
              <form action={adjustStock}><input type="hidden" name="sku" value={p.sku} /><input type="hidden" name="delta" value="1" /><button type="submit">+</button></form>
            </span></td></tr>))}
        </tbody>
      </table></div>{rows.length === 0 && <p className="empty">No products match.</p>}</article>
    </>
  );
}
