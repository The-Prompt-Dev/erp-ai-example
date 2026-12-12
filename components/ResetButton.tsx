"use client";
import { ArrowCounterClockwise } from "@phosphor-icons/react";
import { resetDemo } from "@/lib/actions";
import ActionForm from "./ActionForm";
import SubmitButton from "./SubmitButton";

export default function ResetButton() {
  return (
    <ActionForm action={resetDemo} success="Datos de demostración restablecidos." refresh>
      <SubmitButton className="btn btn--sm btn--quiet">
        <ArrowCounterClockwise size={16} weight="regular" aria-hidden="true" />
        Restablecer datos de demostración
      </SubmitButton>
    </ActionForm>
  );
}
