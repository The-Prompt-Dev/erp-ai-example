"use client";
import { useState } from "react";
import AnimatedNumber from "./AnimatedNumber";

/**
 * Celda de stock: NumberFlow + marca de cambio. La marca es un <span> HERMANO
 * con key propia (no el contenedor de NumberFlow) para no remontar la cifra.
 */
export default function StockCell({ stock, reorderAt }: { stock: number; reorderAt: number }) {
  const [prev, setPrev] = useState(stock);
  const [marks, setMarks] = useState(0);
  if (prev !== stock) {
    setPrev(stock);
    setMarks(marks + 1);
  }
  return (
    <td className="num stock-cell">
      {marks > 0 && <span key={marks} className="flash" aria-hidden="true" />}
      <AnimatedNumber value={stock} kind="stock" />
      <span className="stock-of"> / {reorderAt}</span>
    </td>
  );
}
