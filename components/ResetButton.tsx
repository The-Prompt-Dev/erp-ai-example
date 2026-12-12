"use client";
import { ArrowCounterClockwise } from "@phosphor-icons/react";
import { resetDemo } from "@/lib/actions";
import type { FormState } from "@/lib/form-state";
import ActionForm from "./ActionForm";
import SubmitButton from "./SubmitButton";

// resetDemo no recibe formulario ni devuelve FormState: se adapta aquí.
const reset = async (): Promise<FormState> => {
  await resetDemo();
  return {};
};

export default function ResetButton() {
  return (
    <ActionForm action={reset} success="Datos de demostración restablecidos." refresh>
      <SubmitButton className="btn btn--sm btn--quiet">
        <ArrowCounterClockwise size={16} weight="regular" aria-hidden="true" />
        Restablecer datos de demostración
      </SubmitButton>
    </ActionForm>
  );
}
