"use client";
import { Moon, Sun } from "@phosphor-icons/react";

const KEY = "northstar-theme";

/** Cambia entre tema oscuro y claro. El tema vive en <html data-theme> y se guarda
    en localStorage; el script del layout lo aplica antes del primer pintado.
    Ambos estados se renderizan y el CSS muestra el que toca (sin desajuste de hidratación). */
export default function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* sin almacenamiento: el cambio dura hasta recargar */
    }
  }

  return (
    <button type="button" className="btn btn--sm btn--quiet theme-toggle" onClick={toggle}>
      <span className="when-light">
        <Moon size={16} aria-hidden="true" />
        Modo oscuro
      </span>
      <span className="when-dark">
        <Sun size={16} aria-hidden="true" />
        Modo claro
      </span>
    </button>
  );
}
