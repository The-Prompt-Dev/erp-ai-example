"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardText, Gauge, Package, Receipt, Users } from "@phosphor-icons/react";

const links = [
  { href: "/", label: "Resumen", Icon: Gauge },
  { href: "/orders", label: "Pedidos", Icon: ClipboardText },
  { href: "/inventory", label: "Inventario", Icon: Package },
  { href: "/invoices", label: "Facturas", Icon: Receipt },
  { href: "/customers", label: "Clientes", Icon: Users },
];

export default function Nav() {
  const path = usePathname();
  return (
    <nav className="nav" aria-label="Principal">
      {links.map(({ href, label, Icon }) => (
        <Link key={href} href={href} className="nav-link" aria-current={path === href ? "page" : undefined}>
          <Icon size={16} weight="regular" aria-hidden="true" />
          {label}
        </Link>
      ))}
    </nav>
  );
}
