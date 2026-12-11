"use client";
import { useActionState } from "react";
import type { FormState } from "@/lib/form-state";

/** A form bound to a Server Action that shows the domain error, if any. */
export default function ActionForm({ action, className, children }: {
  action: (prev: FormState, data: FormData) => Promise<FormState>;
  className?: string;
  children: React.ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className={className} aria-busy={pending}>
      {children}
      {state.error && <span className="form-error" role="alert">{state.error}</span>}
    </form>
  );
}
