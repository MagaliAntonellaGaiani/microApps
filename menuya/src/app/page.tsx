import Link from "next/link";
import { Logo } from "@/components/logo";
import { getRestaurant } from "@/lib/auth";
import { IconCheck } from "@/components/icons";

const features = [
  { title: "Precios al instante", text: "¿Aumentó la harina? Cambiás el precio desde el celu y ya se ve en todas las mesas. Chau reimprimir cartas." },
  { title: "Botón “sin stock”", text: "Con un toque marcás lo que se terminó y tus clientes no piden algo que no hay." },
  { title: "QR listo para imprimir", text: "Te armamos el cartel con tu logo y tus colores. Lo bajás, lo imprimís y listo." },
  { title: "Con tu marca", text: "Tu logo, tu foto de portada y tu color. Se ve profesional, no como un PDF borroso." },
  { title: "Fotos de tus platos", text: "Las fotos venden: un plato con foto se pide mucho más que uno sin foto." },
  { title: "WhatsApp e Instagram", text: "Tus clientes te escriben o te siguen directo desde el menú." },
];

const steps = [
  { n: "1", title: "Creá tu cuenta", text: "Solo con tu email. Gratis." },
  { n: "2", title: "Cargá tus platos", text: "Categorías, precios y fotos." },
  { n: "3", title: "Imprimí tu QR", text: "Y ponelo en las mesas." },
];

const faqs = [
  { q: "¿Mis clientes tienen que bajarse una app?", a: "No. Escanean el QR con la cámara del celular y el menú se abre directo en el navegador." },
  { q: "Si cambio los precios, ¿tengo que imprimir otro QR?", a: "No. El QR siempre lleva al mismo menú, y lo que cambies se actualiza solo." },
  { q: "¿Puedo probarlo sin pagar?", a: "Sí. El plan gratis no vence nunca. Cuando necesites más platos o sacar nuestra marca, te pasás a Pro." },
  { q: "¿Sirve para cualquier tipo de local?", a: "Sí: cafeterías, bares, restaurantes, heladerías, food trucks, panaderías y rotiserías." },
];

export default async function Home() {
  const loggedIn = Boolean(await getRestaurant());
  const startHref = loggedIn ? "/panel" : "/registro";

  return (
    <div className="overflow-hidden">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo />
        <nav className="flex items-center gap-2">
          <a href="#planes" className="hidden px-3 text-sm font-medium text-ink/70 hover:text-ink sm:block">Planes</a>
          <a href="#preguntas" className="hidden px-3 text-sm font-medium text-ink/70 hover:text-ink sm:block">Preguntas</a>
          {loggedIn ? (
            <Link href="/panel" className="btn-dark">Ir a mi panel</Link>
          ) : (
            <>
              <Link href="/ingresar" className="btn text-ink/80 hover:text-ink">Entrar</Link>
              <Link href="/registro" className="btn-primary">Probar gratis</Link>
            </>
          )}
        </nav>
      </header>

      <section className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pt-10 pb-24 lg:grid-cols-2">
        <div className="pointer-events-none absolute top-0 right-0 -z-10 size-[600px] rounded-full bg-brand/10 blur-3xl" />
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand shadow-sm">
            <span className="size-1.5 rounded-full bg-brand" /> Para bares, cafés y restaurantes
          </span>
          <h1 className="mt-5 text-5xl leading-[1.05] font-semibold tracking-tight sm:text-6xl">
            Tu menú digital con QR, <span className="text-brand">listo en 5 minutos.</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg text-ink/65">
            Cargá tus platos, cambiá precios cuando quieras y marcá lo que no hay. Tus clientes escanean y piden, sin bajarse nada.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={startHref} className="btn-primary px-7 py-3.5 text-base">{loggedIn ? "Cargar mi menú" : "Crear mi menú gratis"}</Link>
            <Link href="/m/cafe-lunares" className="btn-ghost px-7 py-3.5 text-base">Ver un ejemplo</Link>
          </div>
          <p className="mt-4 text-sm text-ink/50">Sin tarjeta · Gratis para siempre hasta 20 platos</p>
        </div>
        <PhoneMockup />
      </section>

      <section className="bg-white py-24">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="max-w-2xl text-4xl font-semibold tracking-tight">Todo lo que necesitás, nada que te complique.</h2>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="rounded-3xl bg-cream p-7">
                <span className="grid size-10 place-items-center rounded-xl bg-brand text-white"><IconCheck /></span>
                <h3 className="mt-5 text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/60">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-24">
        <h2 className="text-center text-4xl font-semibold tracking-tight">Así de fácil</h2>
        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="text-center">
              <span className="mx-auto grid size-14 place-items-center rounded-full bg-ink text-2xl font-semibold text-white">{s.n}</span>
              <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
              <p className="mt-1 text-sm text-ink/60">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="planes" className="scroll-mt-10 bg-ink py-24 text-white">
        <div className="mx-auto max-w-4xl px-5">
          <h2 className="text-center text-4xl font-semibold tracking-tight">Planes simples</h2>
          <p className="mt-2 text-center text-white/60">Empezá gratis y pasate a Pro cuando tu local lo necesite.</p>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <Plan
              href={startHref}
              name="Gratis"
              price="$0"
              period="para siempre"
              features={["Hasta 20 platos", "Código QR para imprimir", "Tu logo y tus colores", "Botón sin stock", "Marca “Hecho con MenuYa”"]}
              cta="Empezar gratis"
            />
            <Plan
              href={startHref}
              name="Pro"
              price="$6.900"
              period="por mes"
              features={["Platos ilimitados", "Sin la marca MenuYa", "Todo lo del plan gratis", "Soporte por WhatsApp"]}
              cta="Probar Pro"
              highlight
            />
          </div>
        </div>
      </section>

      <section id="preguntas" className="mx-auto max-w-3xl scroll-mt-10 px-5 py-24">
        <h2 className="text-center text-4xl font-semibold tracking-tight">Preguntas frecuentes</h2>
        <div className="mt-10 space-y-3">
          {faqs.map((f) => (
            <details key={f.q} className="group card px-6 py-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer items-center justify-between gap-4 font-semibold">
                {f.q}
                <span className="text-2xl leading-none text-brand transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-ink/60">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-24">
        <div className="relative overflow-hidden rounded-[40px] bg-brand px-8 py-16 text-center text-white">
          <div className="pointer-events-none absolute -top-20 -left-20 size-72 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -right-16 -bottom-24 size-80 rounded-full bg-black/10" />
          <h2 className="relative text-4xl font-semibold tracking-tight sm:text-5xl">Dejá de reimprimir la carta.</h2>
          <p className="relative mt-3 text-white/80">Armá tu menú hoy y tenelo en las mesas mañana.</p>
          <Link href={startHref} className="btn relative mt-8 bg-white px-8 py-3.5 text-base text-brand hover:bg-cream">{loggedIn ? "Cargar mi menú" : "Crear mi menú gratis"}</Link>
        </div>
      </section>

      <footer className="border-t border-ink/5 py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 text-sm text-ink/50">
          <Logo />
          <p>© {new Date().getFullYear()} MenuYa. Hecho en Argentina.</p>
        </div>
      </footer>
    </div>
  );
}

function Plan({ name, price, period, features, cta, href, highlight }: { name: string; price: string; period: string; features: string[]; cta: string; href: string; highlight?: boolean }) {
  return (
    <div className={`relative rounded-3xl p-8 ${highlight ? "bg-white text-ink" : "bg-white/5 ring-1 ring-white/10"}`}>
      {highlight && <span className="absolute -top-3 right-8 rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white">El más elegido</span>}
      <h3 className="text-lg font-semibold">{name}</h3>
      <p className="mt-4">
        <span className="text-5xl font-semibold">{price}</span>
        <span className={`ml-2 text-sm ${highlight ? "text-ink/50" : "text-white/50"}`}>{period}</span>
      </p>
      <ul className="mt-6 space-y-3 text-sm">
        {features.map((f) => (
          <li key={f} className="flex items-center gap-3">
            <span className={`grid size-5 place-items-center rounded-full ${highlight ? "bg-brand/10 text-brand" : "bg-white/10"}`}><IconCheck className="size-3" /></span>
            {f}
          </li>
        ))}
      </ul>
      <Link href={href} className={`mt-8 w-full py-3 ${highlight ? "btn-primary" : "btn bg-white text-ink hover:bg-cream"}`}>{cta}</Link>
    </div>
  );
}

function PhoneMockup() {
  const items = [
    { name: "Flat white", desc: "Doble ristretto con leche texturizada", price: "$3.900", img: "/demo/flat-white.jpg" },
    { name: "Medialunas x3", desc: "De manteca, recién horneadas", price: "$2.800", img: "/demo/medialunas.jpg" },
    { name: "Pancakes", desc: "Con arándanos, banana y miel", price: "$6.800", img: "/demo/pancakes.jpg", out: true },
  ];
  return (
    <div className="relative mx-auto w-full max-w-sm">
      <div className="absolute -top-6 -left-10 hidden rotate-[-8deg] rounded-2xl bg-white px-4 py-3 text-sm font-semibold shadow-xl sm:block">
        <span className="text-olive">●</span> Precio actualizado
      </div>
      <div className="absolute -right-6 -bottom-5 hidden rotate-[6deg] rounded-2xl bg-ink px-4 py-3 text-sm font-semibold text-white shadow-xl sm:block">
        Sin stock en 1 toque
      </div>
      <div className="rounded-[48px] bg-ink p-3 shadow-2xl shadow-ink/30">
        <div className="overflow-hidden rounded-[38px] bg-cream">
          <div className="h-28 bg-gradient-to-br from-brand to-[#b8401c]" />
          <div className="-mt-9 text-center">
            <div className="mx-auto grid size-16 place-items-center rounded-full border-4 border-cream bg-white text-2xl font-semibold text-brand">L</div>
            <p className="mt-2 text-xl font-semibold">Café Lunares</p>
            <p className="text-xs text-ink/50">Café de especialidad y pastelería</p>
          </div>
          <div className="flex gap-2 px-4 pt-4 text-xs font-medium">
            <span className="rounded-full bg-brand px-3 py-1 text-white">Cafetería</span>
            <span className="rounded-full border border-ink/10 bg-white px-3 py-1">Pastelería</span>
            <span className="rounded-full border border-ink/10 bg-white px-3 py-1">Salado</span>
          </div>
          <div className="space-y-2.5 p-4 pb-8">
            {items.map((i) => (
              <div key={i.name} className={`flex gap-3 rounded-2xl bg-white p-3 ${i.out ? "opacity-55" : ""}`}>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">
                    {i.name} {i.out && <span className="ml-1 rounded-full bg-ink/5 px-1.5 py-0.5 text-[9px] uppercase">Sin stock</span>}
                  </p>
                  <p className="truncate text-xs text-ink/50">{i.desc}</p>
                  <p className="mt-1 text-sm font-semibold text-brand">{i.price}</p>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={i.img} alt="" className={`size-14 rounded-xl bg-sand object-cover ${i.out ? "grayscale" : ""}`} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
