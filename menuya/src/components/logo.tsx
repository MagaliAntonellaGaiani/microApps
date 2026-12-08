import Link from "next/link";

export function Logo({ href = "/", light = false }: { href?: string; light?: boolean }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2">
      <span className="grid size-9 place-items-center rounded-xl bg-brand text-white shadow-sm shadow-brand/30">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round">
          <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2" />
        </svg>
      </span>
      <span className={`font-serif text-xl font-semibold tracking-tight ${light ? "text-white" : "text-ink"}`}>
        Menu<span className="text-brand">Ya</span>
      </span>
    </Link>
  );
}
