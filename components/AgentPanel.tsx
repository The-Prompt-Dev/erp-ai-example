"use client";
import { ArrowCounterClockwise, PaperPlaneRight, Robot } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { decideProposal } from "@/lib/agent-actions";
import { streamAgent } from "@/lib/agent-stream";
import type { ChatMessage, TraceEntry } from "@/agent/types";
import { USERS } from "@/agent/users";

interface Turn extends ChatMessage { trace?: TraceEntry[]; error?: string }
interface Props { paso: { n: number; titulo: string; idea: string }; model: string }

const short = (v: unknown) => {
  const s = typeof v === "string" ? v : JSON.stringify(v);
  return s.length > 140 ? `${s.slice(0, 140)}…` : s;
};

const MARK: Record<TraceEntry["status"], string> = { ok: "→ ", error: "✕ ", pending: "⏸ ", blocked: "⛔ " };

function Trace({ steps, onDecide }: { steps: TraceEntry[]; onDecide?: (i: number, approve: boolean) => void }) {
  if (!steps.length) return null;
  return (
    <ol className="agent-trace" aria-label="Pasos del agente">
      {steps.map((t, i) => (
        <li key={i} className={`agent-step agent-step--${t.status}`}>
          <span className="agent-step-tool">{t.tool}</span>
          <span className="agent-step-args">{short(t.args)}</span>
          <span className="agent-step-detail">{MARK[t.status]}{t.detail}</span>
          {t.status === "pending" && t.proposalId && onDecide && (
            <span className="agent-step-approve">
              <button type="button" className="btn btn--sm btn--accent" onClick={() => onDecide(i, true)}>Aprobar</button>
              <button type="button" className="btn btn--sm" onClick={() => onDecide(i, false)}>Rechazar</button>
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}

/** Panel lateral del agente. Vive en la columna derecha reservada del layout (#aside-slot). */
export default function AgentPanel({ paso, model }: Props) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [live, setLive] = useState<TraceEntry[]>([]); // pasos que llegan mientras el agente trabaja
  const [text, setText] = useState("");
  const [userId, setUserId] = useState<string>("admin");
  const [sinFiltro, setSinFiltro] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [turns, pending, live]);

  function send() {
    const q = text.trim();
    if (!q || pending) return;
    const history: Turn[] = [...turns, { role: "user", text: q }];
    setTurns(history);
    setText("");
    setLive([]);
    start(async () => {
      const out = await streamAgent({ history: history.filter((t) => t.text).map(({ role, text }) => ({ role, text })), opts: { userId, sinFiltro } }, (step) => setLive((l) => [...l, step]));
      setTurns([...history, { role: "assistant", text: out.reply, trace: out.trace, error: out.error }]);
      router.refresh();
    });
  }

  /** Aprobar o rechazar una acción propuesta: solo al aprobar se ejecuta el servicio. */
  async function decide(turn: number, step: number, approve: boolean) {
    const entry = turns[turn].trace?.[step];
    if (!entry?.proposalId) return;
    const out = await decideProposal(entry.proposalId, approve);
    setTurns((ts) => ts.map((t, ti) => ti !== turn ? t : {
      ...t,
      trace: t.trace?.map((s, si) => si !== step ? s : { ...s, proposalId: undefined, status: approve && out.ok ? "ok" : approve ? "error" : "blocked", detail: approve ? `Aprobada por una persona → ${out.detail}` : out.detail }),
    }));
    router.refresh();
  }

  return (
    <section className="agent-panel" aria-label="Asistente">
      <header className="agent-head">
        <div className="agent-title">
          <Robot size={18} weight="regular" aria-hidden="true" />
          <span>Asistente</span>
          <span className="chip chip--accent">Paso {paso.n}</span>
        </div>
        <p className="agent-sub"><strong>{paso.titulo}.</strong> {paso.idea}</p>
        <p className="agent-model">{model}</p>
        <div className="agent-who">
          <label>
            Usuario{" "}
            <select value={userId} onChange={(e) => setUserId(e.target.value)} disabled={pending}>
              {USERS.map((u) => <option key={u.id} value={u.id}>{u.nombre} · {u.rol}</option>)}
            </select>
          </label>
          <label className="agent-check">
            <input type="checkbox" checked={sinFiltro} onChange={(e) => setSinFiltro(e.target.checked)} disabled={pending} />
            Mostrarle al modelo todas las herramientas
          </label>
        </div>
      </header>

      <div className="agent-log" aria-live="polite">
        {turns.length === 0 && <p className="agent-empty">Escribe un pedido, por ejemplo: «¿Qué facturas están vencidas?»</p>}
        {turns.map((t, i) => (
          <div key={i} className={`agent-msg agent-msg--${t.role}`}>
            {t.trace && <Trace steps={t.trace} onDecide={(si, ok) => decide(i, si, ok)} />}
            {t.text && <p className="agent-text">{t.text}</p>}
            {t.error && <p className="agent-error">{t.error}</p>}
          </div>
        ))}
        {pending && <Trace steps={live} />}
        {pending && <p className="agent-thinking">Pensando…</p>}
        <div ref={end} />
      </div>

      <form className="agent-form" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <textarea
          className="agent-input" rows={3} value={text} placeholder="Pídele algo al asistente"
          aria-label="Mensaje para el asistente"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
        />
        <div className="agent-actions">
          <button type="button" className="btn btn--sm" onClick={() => setTurns([])} disabled={pending || !turns.length}>
            <ArrowCounterClockwise size={14} aria-hidden="true" /> Nueva
          </button>
          <button type="submit" className="btn btn--sm btn--accent" disabled={pending || !text.trim()}>
            <PaperPlaneRight size={14} aria-hidden="true" /> Enviar
          </button>
        </div>
      </form>
    </section>
  );
}
