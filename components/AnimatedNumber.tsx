"use client";
import NumberFlow from "@number-flow/react";
import { LOCALE, MONEY_FORMAT } from "@/lib/format";
import { numberTiming, type NumberKind } from "@/lib/motion";

/** Cifra que cambia con NumberFlow. Duraciones leídas de los tokens CSS (× --motion-scale). */
export default function AnimatedNumber({
  value,
  kind = "kpi",
  currency = false,
  className,
}: {
  value: number;
  kind?: NumberKind;
  currency?: boolean;
  className?: string;
}) {
  return (
    <NumberFlow
      className={className}
      value={value}
      locales={LOCALE}
      format={currency ? MONEY_FORMAT : undefined}
      trend={0}
      {...numberTiming(kind)}
    />
  );
}
