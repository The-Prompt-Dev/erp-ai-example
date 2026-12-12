import type { Metadata } from "next";
import "@fontsource-variable/geist/wght.css";
import "@fontsource-variable/geist-mono/wght.css";
import { Toaster } from "sonner";
import AgentPanel from "@/components/AgentPanel";
import BuildInfo from "@/components/BuildInfo";
import { MODEL } from "@/agent/model";
import { PASO } from "@/agent/paso";
import Nav from "@/components/Nav";
import ResetButton from "@/components/ResetButton";
import ThemeToggle from "@/components/ThemeToggle";
import "./tokens.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Resumen · Northstar ERP", template: "%s · Northstar ERP" },
  description: "ERP de demostración con datos simulados. Sin inicio de sesión ni base de datos real.",
};

// Aplica el tema guardado antes del primer pintado. Por defecto: oscuro.
const themeScript = `try{var t=localStorage.getItem("northstar-theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="skip" href="#contenido">Saltar al contenido</a>
        <div className="shell" data-aside="open">
          <aside className="sidebar">
            <div className="brand">
              <span className="brand-name"><span className="brand-mark" aria-hidden="true" />Northstar</span>
              <span className="brand-sub">ERP · datos de demostración</span>
            </div>
            <Nav />
            <div className="sidebar-foot">
              <p className="sidebar-note">Datos simulados en el servidor. Sin inicio de sesión ni base de datos real.</p>
              <ThemeToggle />
              <ResetButton />
              <BuildInfo />
            </div>
          </aside>
          <main className="main" id="contenido">{children}</main>
          {/* Columna derecha: el panel del agente. */}
          <div className="aside-slot" id="aside-slot">
            <AgentPanel paso={PASO} model={MODEL} />
          </div>
        </div>
        {/* Un solo Toaster. La sombra es la única de la interfaz: es un elemento flotante. */}
        <Toaster
          position="bottom-right"
          containerAriaLabel="Notificaciones"
          toastOptions={{ style: { fontFamily: "var(--font-sans)", fontSize: "14px", boxShadow: "var(--shadow-float)" } }}
          style={{
            "--normal-bg": "var(--surface)",
            "--normal-border": "var(--line)",
            "--normal-text": "var(--ink)",
            "--success-bg": "var(--surface)",
            "--success-border": "var(--line)",
            "--success-text": "var(--ink)",
            "--error-bg": "var(--danger-bg)",
            "--error-border": "var(--danger)",
            "--error-text": "var(--danger)",
            "--border-radius": "var(--r-box)",
          } as React.CSSProperties}
        />
      </body>
    </html>
  );
}
