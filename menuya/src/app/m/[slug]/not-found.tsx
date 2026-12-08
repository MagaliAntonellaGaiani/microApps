import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <p className="font-serif text-6xl font-semibold text-brand">Ups</p>
        <h1 className="mt-2 text-xl font-semibold">No encontramos este menú</h1>
        <p className="mt-1 text-sm text-ink/60">Puede que el local haya cambiado su dirección.</p>
        <Link href="/" className="btn-dark mt-6">Ir a MenuYa</Link>
      </div>
    </main>
  );
}
