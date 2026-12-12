"use client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

type Action = (formData: FormData) => Promise<void>;

/**
 * Envuelve un Server Action existente en un <form action>. Avisa con Sonner al
 * terminar (o si falla). La firma del Server Action no cambia: recibe FormData.
 * `refresh`: vuelve a pedir la ruta actual al terminar. Respaldo para el botón de reinicio
 * (revalida el layout desde la barra lateral); con la pestaña al frente refresca igual sin él.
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
  return (
    <form
      className={className}
      action={async (formData: FormData) => {
        try {
          await action(formData);
          if (refresh) router.refresh();
          if (success) toast.success(success);
        } catch {
          toast.error(failure);
        }
      }}
    >
      {children}
    </form>
  );
}
