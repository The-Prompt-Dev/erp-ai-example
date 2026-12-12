"use client";
import { useRouter } from "next/navigation";
import { useActionState } from "react";
import { toast } from "sonner";
import type { FormState } from "@/lib/form-state";

type Action = (prev: FormState, data: FormData) => Promise<FormState>;

/**
 * Formulario ligado a un Server Action (lib/actions.ts). Si el servicio rechaza la
 * operación (DomainError), muestra el mensaje en el propio formulario; si sale bien,
 * avisa con Sonner. `refresh`: vuelve a pedir la ruta al terminar (respaldo del botón
 * de reinicio, que revalida el layout desde la barra lateral).
 */
export default function ActionForm({
  action,
  success,
  failure = "No se pudo completar la acción. Intenta de nuevo.",
  className,
  refresh = false,
  children,
}: {
  action: Action;
  success?: string;
  failure?: string;
  className?: string;
  refresh?: boolean;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(async (prev: FormState, data: FormData): Promise<FormState> => {
    try {
      const result = await action(prev, data);
      if (!result.error) {
        if (refresh) router.refresh();
        if (success) toast.success(success);
      }
      return result;
    } catch {
      toast.error(failure);
      return {};
    }
  }, {});

  return (
    <form action={formAction} className={className} aria-busy={pending}>
      {children}
      {state.error && <span className="form-error" role="alert">{state.error}</span>}
    </form>
  );
}
