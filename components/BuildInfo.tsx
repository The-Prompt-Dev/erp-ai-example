import { Info } from "@phosphor-icons/react/dist/ssr";
import { buildInfo } from "@/lib/buildInfo";
import { fmtDateTime } from "@/lib/format";

/** Versión, fecha de compilación y primeros 7 caracteres del commit (nunca el hash completo). */
export default function BuildInfo() {
  const { version, builtAt, sha, dirty, dirtyKnown } = buildInfo;
  const commit = sha ? `${sha}${dirty ? " (local, con cambios)" : ""}` : "sin git";
  return (
    <details className="build">
      <summary>
        <Info size={16} weight="regular" aria-hidden="true" />
        Versión {version}
      </summary>
      <dl>
        <dt>Versión</dt>
        <dd className="mono">{version}</dd>
        <dt>Compilación</dt>
        <dd>{fmtDateTime(builtAt)}</dd>
        <dt>Commit</dt>
        <dd className="mono">{commit}</dd>
        {!dirtyKnown && sha ? (<><dt>Estado</dt><dd>sin verificar</dd></>) : null}
      </dl>
    </details>
  );
}
