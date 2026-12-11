"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Dashboard", icon: "▦" },
  { href: "/orders", label: "Orders", icon: "▤" },
  { href: "/inventory", label: "Inventory", icon: "▥" },
  { href: "/invoices", label: "Invoices", icon: "▧" },
  { href: "/customers", label: "Customers", icon: "◉" },
];

export default function Nav() {
  const path = usePathname();
  return (
    <nav className="nav">
      {links.map((l) => (
        <Link key={l.href} href={l.href} className={path === l.href ? "nav-link active" : "nav-link"}>
          <span>{l.icon}</span>{l.label}
        </Link>
      ))}
    </nav>
  );
}
