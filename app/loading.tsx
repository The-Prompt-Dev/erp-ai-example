// Estado de carga sobrio: bloques fijos y una frase. Sin brillos ni animación.
export default function Loading() {
  return (
    <div role="status" aria-live="polite">
      <header className="page-head">
        <h1>Cargando</h1>
        <p className="page-sub">Se están leyendo los datos de demostración…</p>
      </header>
      <div className="card" aria-hidden="true" style={{ padding: "var(--s-5)", display: "grid", gap: "var(--s-3)" }}>
        {[88, 100, 72, 94, 80].map((w, i) => (
          <div key={i} className="skel" style={{ height: 12, width: `${w}%` }} />
        ))}
      </div>
    </div>
  );
}
