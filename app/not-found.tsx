import Link from "next/link";

export default function NotFound() {
  return (
    <div className="state">
      <h1>Página no encontrada</h1>
      <p>La dirección no corresponde a ninguna sección del ERP.</p>
      <Link href="/" className="btn">Ir al resumen</Link>
    </div>
  );
}
