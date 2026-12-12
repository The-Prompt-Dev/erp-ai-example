import { ViewTransition } from "react";
import { adjustStock, markInvoicePaid, setOrderStatus } from "@/lib/actions";
import type { Invoice, Order, Product } from "@/lib/db";
import { fmtDate, fmtMoney } from "@/lib/format";
import ActionForm from "./ActionForm";
import AnimatedNumber from "./AnimatedNumber";
import StatusChip from "./StatusChip";
import SubmitButton from "./SubmitButton";

interface Props {
  orders: (Order & { company: string })[];
  invoices: (Invoice & { company: string })[];
  products: Product[];
}

// Cada fila usa <ViewTransition>: al resolverse una excepción sale con fundido
// (exit) y las filas de abajo suben con --ease-move (update). `enter="none"`: sin entradas.
function Row({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <ViewTransition name={`queue-${id}`} enter="none" exit="queue-exit" update="queue-move" default="none">
      <li className="queue-row">{children}</li>
    </ViewTransition>
  );
}

export default function AttentionQueue({ orders, invoices, products }: Props) {
  const total = orders.length + invoices.length + products.length;
  const overdueTotal = invoices.reduce((s, i) => s + i.amount, 0);

  return (
    <section className="panel" aria-labelledby="queue-title">
      <div className="panel-head">
        <h2 id="queue-title">Requiere atención</h2>
        <span className="panel-sub">{total === 0 ? "sin pendientes" : `${total} ${total === 1 ? "elemento" : "elementos"}`}</span>
      </div>

      {total === 0 && (
        <ViewTransition enter="note-enter" exit="none" default="none">
          <p className="empty-note">Nada requiere atención por ahora.</p>
        </ViewTransition>
      )}

      {orders.length > 0 && (
        <div className="queue-group">
          <h3>Pedidos en riesgo <span className="faint">{orders.length}</span></h3>
          <ul>
            {orders.map((o) => (
              <Row key={o.id} id={o.id}>
                <StatusChip type="order" status={o.status} />
                <span className="queue-main">
                  <span className="mono">{o.id}</span><span>{o.company}</span>
                  <span>{o.item} · entrega {fmtDate(o.dueDate)}</span>
                </span>
                <span className="num">{fmtMoney(o.total)}</span>
                <ActionForm className="queue-action" action={setOrderStatus} success={`Pedido ${o.id} pasó a en proceso.`}>
                  <input type="hidden" name="id" value={o.id} />
                  <input type="hidden" name="status" value="Processing" />
                  <SubmitButton className="btn btn--sm btn--accent">Marcar en proceso</SubmitButton>
                </ActionForm>
              </Row>
            ))}
          </ul>
        </div>
      )}

      {invoices.length > 0 && (
        <div className="queue-group">
          <h3>
            Facturas vencidas <span className="faint">{invoices.length}</span>
            <span className="faint">· total</span>
            <AnimatedNumber value={overdueTotal} currency />
          </h3>
          <ul>
            {invoices.map((i) => (
              <Row key={i.id} id={i.id}>
                <StatusChip type="invoice" status={i.status} />
                <span className="queue-main">
                  <span className="mono">{i.id}</span><span>{i.company}</span>
                  <span>venció el {fmtDate(i.due)}</span>
                </span>
                <span className="num">{fmtMoney(i.amount)}</span>
                <ActionForm className="queue-action" action={markInvoicePaid} success={`Factura ${i.id} marcada como pagada.`}>
                  <input type="hidden" name="id" value={i.id} />
                  <SubmitButton className="btn btn--sm btn--accent">Marcar pagada</SubmitButton>
                </ActionForm>
              </Row>
            ))}
          </ul>
        </div>
      )}

      {products.length > 0 && (
        <div className="queue-group">
          <h3>Stock bajo <span className="faint">{products.length}</span></h3>
          <ul>
            {products.map((p) => {
              const delta = Math.max(10, p.reorderAt - p.stock + 1); // deja el stock por encima del punto de reorden
              return (
                <Row key={p.sku} id={p.sku}>
                  <StatusChip type="stock" status="low" />
                  <span className="queue-main">
                    <span className="mono">{p.sku}</span><span>{p.name}</span>
                    <span>{p.stock} en stock · reorden en {p.reorderAt}</span>
                  </span>
                  <span className="num faint">{p.supplier}</span>
                  <ActionForm className="queue-action" action={adjustStock} success={`${p.sku}: se repusieron ${delta} unidades.`}>
                    <input type="hidden" name="sku" value={p.sku} />
                    <input type="hidden" name="delta" value={delta} />
                    <SubmitButton className="btn btn--sm btn--accent">Reponer +{delta}</SubmitButton>
                  </ActionForm>
                </Row>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
