"use client";

export default function ErrorState({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="state" role="alert">
      <h1>No se pudo cargar esta página</h1>
      <p>Ocurrió un error al leer los datos de demostración. Intenta de nuevo; si sigue fallando, reinicia el servidor.</p>
      <button type="button" className="btn" onClick={reset}>Reintentar</button>
    </div>
  );
}
