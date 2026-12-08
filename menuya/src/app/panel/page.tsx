import Link from "next/link";
import { db } from "@/lib/db";
import { requireRestaurant } from "@/lib/auth";
import { FREE_ITEM_LIMIT } from "@/lib/utils";
import { MenuEditor } from "@/components/menu-editor";

export const metadata = { title: "Mi menú · MenuYa" };

export default async function PanelPage() {
  const restaurant = await requireRestaurant();
  const categories = await db.category.findMany({
    where: { restaurantId: restaurant.id },
    orderBy: { position: "asc" },
    include: { items: { orderBy: { position: "asc" } } },
  });
  const total = categories.reduce((n, c) => n + c.items.length, 0);
  const outOfStock = categories.reduce((n, c) => n + c.items.filter((i) => !i.available).length, 0);

  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-brand">Hola, {restaurant.name}</p>
          <h1 className="font-serif text-4xl font-semibold tracking-tight">Tu menú</h1>
          <p className="mt-1 text-sm text-ink/60">Los cambios se ven al instante en el QR. Tocá &quot;Disponible&quot; para marcar algo sin stock.</p>
        </div>
        <div className="flex gap-3">
          <Stat label="Platos" value={restaurant.plan === "free" ? `${total}/${FREE_ITEM_LIMIT}` : String(total)} />
          <Stat label="Sin stock" value={String(outOfStock)} />
        </div>
      </div>

      {restaurant.plan === "free" && total >= FREE_ITEM_LIMIT - 3 && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ink px-5 py-4 text-white">
          <p className="text-sm">Estás llegando al límite del plan gratis. Con <b>Pro</b> cargás platos ilimitados y sacás la marca MenuYa.</p>
          <Link href="/#planes" className="btn-primary btn-sm">Ver Pro</Link>
        </div>
      )}

      <MenuEditor categories={categories} />
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card min-w-24 px-4 py-3 text-center">
      <p className="text-xl font-semibold tabular-nums">{value}</p>
      <p className="text-xs text-ink/50">{label}</p>
    </div>
  );
}
