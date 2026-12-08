import Link from "next/link";
import { logout } from "@/actions/auth";
import { requireRestaurant } from "@/lib/auth";
import { Logo } from "@/components/logo";
import { PanelNav } from "@/components/panel-nav";
import { IconExternal } from "@/components/icons";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const restaurant = await requireRestaurant();
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-ink/5 bg-cream/85 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-3 px-4 py-3 sm:flex-nowrap">
          <Logo href="/panel" />
          <div className="order-3 w-full sm:order-none sm:mx-auto sm:w-auto">
            <PanelNav />
          </div>
          <div className="ml-auto flex items-center gap-2 sm:ml-0">
            <Link href={`/m/${restaurant.slug}`} target="_blank" className="btn-ghost btn-sm">
              Ver mi menú <IconExternal className="size-3.5" />
            </Link>
            <form action={logout}>
              <button className="btn btn-sm text-ink/60 hover:text-ink">Salir</button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
}
