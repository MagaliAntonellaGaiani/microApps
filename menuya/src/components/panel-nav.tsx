"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/panel", label: "Mi menú" },
  { href: "/panel/ajustes", label: "Mi local" },
  { href: "/panel/qr", label: "Código QR" },
];

export function PanelNav() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto rounded-full bg-sand p-1">
      {links.map((l) => {
        const active = pathname === l.href;
        return (
          <Link
            key={l.href}
            href={l.href}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${
              active ? "bg-white text-ink shadow-sm" : "text-ink/60 hover:text-ink"
            }`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
