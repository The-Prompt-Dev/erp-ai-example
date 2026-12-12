"use client";
import { useFormStatus } from "react-dom";

export default function SubmitButton({
  children,
  className = "btn",
  label,
  disabled,
}: {
  children: React.ReactNode;
  className?: string;
  label?: string; // nombre accesible cuando el botón solo tiene icono
  disabled?: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending || disabled} aria-busy={pending} aria-label={label}>
      {children}
    </button>
  );
}
