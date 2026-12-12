import Link from "next/link";

export interface TabItem { href: string; label: string; count: number; active: boolean }

/** Pestañas de vistas con contador. Son enlaces: el estado vive en la URL. */
export default function Tabs({ items, label }: { items: TabItem[]; label: string }) {
  return (
    <nav className="tabs" aria-label={label}>
      {items.map((t) => (
        <Link key={t.label} href={t.href} className="tab" aria-current={t.active ? "page" : undefined}>
          {t.label}
          <span className="tab-count">{t.count}</span>
        </Link>
      ))}
    </nav>
  );
}
