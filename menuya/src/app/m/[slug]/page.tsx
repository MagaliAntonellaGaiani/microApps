import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatPrice, instagramLink, whatsappLink } from "@/lib/utils";
import { CategoryTabs } from "@/components/category-tabs";
import { IconInstagram, IconPin, IconWhatsapp } from "@/components/icons";

type Props = { params: Promise<{ slug: string }> };

async function getMenu(slug: string) {
  return db.restaurant.findUnique({
    where: { slug },
    include: {
      categories: {
        orderBy: { position: "asc" },
        include: { items: { orderBy: { position: "asc" } } },
      },
    },
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const restaurant = await getMenu((await params).slug);
  if (!restaurant) return { title: "Menú no encontrado" };
  return { title: `${restaurant.name} · Menú`, description: restaurant.description || `Mirá el menú de ${restaurant.name}` };
}

export default async function PublicMenuPage({ params }: Props) {
  const restaurant = await getMenu((await params).slug);
  if (!restaurant) notFound();
  const { color } = restaurant;
  const categories = restaurant.categories.filter((c) => c.items.length > 0);

  return (
    <div className="min-h-screen bg-cream">
      <div className="mx-auto max-w-xl">
        <header className="relative">
          <div
            className="h-44 bg-cover bg-center sm:h-52 sm:rounded-b-[32px]"
            style={
              restaurant.coverUrl
                ? { backgroundImage: `linear-gradient(to bottom, transparent 40%, rgba(0,0,0,.35)), url(${restaurant.coverUrl})` }
                : { background: `radial-gradient(circle at 20% 20%, ${color}cc, ${color} 60%)` }
            }
          />
          <div className="relative -mt-12 px-5 text-center">
            <div className="mx-auto grid size-24 place-items-center overflow-hidden rounded-full border-4 border-cream bg-white shadow-lg">
              {restaurant.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={restaurant.logoUrl} alt={restaurant.name} className="size-full object-cover" />
              ) : (
                <span className="font-serif text-4xl font-semibold" style={{ color }}>{restaurant.name.charAt(0)}</span>
              )}
            </div>
            <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight">{restaurant.name}</h1>
            {restaurant.description && <p className="mx-auto mt-1 max-w-sm text-sm text-ink/60">{restaurant.description}</p>}
            <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs font-medium">
              {restaurant.address && (
                <a href={`https://maps.google.com/?q=${encodeURIComponent(restaurant.address)}`} target="_blank" className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 shadow-sm">
                  <IconPin className="size-3.5" /> {restaurant.address}
                </a>
              )}
              {restaurant.whatsapp && (
                <a href={whatsappLink(restaurant.whatsapp)} target="_blank" className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 shadow-sm">
                  <IconWhatsapp className="size-3.5" /> WhatsApp
                </a>
              )}
              {restaurant.instagram && (
                <a href={instagramLink(restaurant.instagram)} target="_blank" className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 shadow-sm">
                  <IconInstagram className="size-3.5" /> @{restaurant.instagram}
                </a>
              )}
            </div>
          </div>
        </header>

        <main className="px-4 pt-6 pb-16">
          {categories.length === 0 ? (
            <p className="py-16 text-center text-ink/50">Estamos preparando el menú. ¡Volvé pronto!</p>
          ) : (
            <>
              <CategoryTabs categories={categories.map((c) => ({ id: c.id, name: c.name }))} color={color} />
              {categories.map((category) => (
                <section key={category.id} id={`cat-${category.id}`} className="scroll-mt-16 pt-8">
                  <h2 className="mb-3 flex items-center gap-3 font-serif text-2xl font-semibold">
                    {category.name}
                    <span className="h-px flex-1" style={{ background: `${color}40` }} />
                  </h2>
                  <ul className="space-y-3">
                    {category.items.map((item) => (
                      <li key={item.id} className={`flex gap-4 rounded-2xl bg-white p-4 shadow-[0_1px_2px_rgba(31,26,23,.05)] ${item.available ? "" : "opacity-55"}`}>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start gap-2">
                            <h3 className="font-semibold leading-snug">{item.name}</h3>
                            {!item.available && <span className="mt-0.5 shrink-0 rounded-full bg-ink/5 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-ink/60 uppercase">Sin stock</span>}
                          </div>
                          {item.description && <p className="mt-1 line-clamp-2 text-sm leading-snug text-ink/55">{item.description}</p>}
                          <p className="mt-2 font-semibold tabular-nums" style={{ color: item.available ? color : undefined }}>{formatPrice(item.price)}</p>
                        </div>
                        {item.imageUrl && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={item.imageUrl} alt={item.name} loading="lazy" className={`size-24 shrink-0 rounded-xl object-cover ${item.available ? "" : "grayscale"}`} />
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </>
          )}
        </main>

        {restaurant.plan === "free" && (
          <footer className="pb-10 text-center text-xs text-ink/40">
            Menú hecho con <Link href="/" className="font-semibold text-ink/60 hover:text-brand">MenuYa</Link>
          </footer>
        )}
      </div>
    </div>
  );
}
