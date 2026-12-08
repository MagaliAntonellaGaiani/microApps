import QRCode from "qrcode";
import { requireRestaurant } from "@/lib/auth";
import { getBaseUrl } from "@/lib/base-url";
import { QrActions } from "@/components/qr-actions";

export const metadata = { title: "Código QR · MenuYa" };

export default async function QrPage() {
  const restaurant = await requireRestaurant();
  const url = `${await getBaseUrl()}/m/${restaurant.slug}`;
  const options = { margin: 1, errorCorrectionLevel: "M" as const, color: { dark: "#1F1A17", light: "#FFFFFF" } };
  const png = await QRCode.toDataURL(url, { ...options, width: 1024 });
  const svg = await QRCode.toString(url, { ...options, type: "svg" });

  return (
    <>
      <div className="mb-8">
        <h1 className="font-serif text-4xl font-semibold tracking-tight">Tu código QR</h1>
        <p className="mt-1 text-sm text-ink/60">Imprimilo y ponelo en las mesas. Aunque cambies precios o platos, el QR sigue siendo el mismo.</p>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
        <div className="card space-y-6 p-6">
          <div>
            <p className="label">Link de tu menú</p>
            <a href={url} target="_blank" className="block truncate rounded-xl bg-sand/60 px-4 py-3 text-sm font-medium text-brand hover:underline">{url}</a>
          </div>
          <QrActions png={png} svg={svg} url={url} slug={restaurant.slug} />
          <div className="rounded-2xl bg-sand/50 p-5 text-sm text-ink/70">
            <p className="mb-2 font-semibold text-ink">Ideas para usarlo</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>Cartel en cada mesa o en la barra.</li>
              <li>Sticker en la vidriera para que vean el menú desde afuera.</li>
              <li>El link en la bio de Instagram y en el estado de WhatsApp.</li>
            </ul>
          </div>
        </div>

        <div className="print-area mx-auto w-full max-w-[380px]">
          <div className="overflow-hidden rounded-[28px] border border-ink/10 bg-white text-center shadow-xl">
            <div className="px-8 pt-8 pb-6 text-white" style={{ background: restaurant.color }}>
              {restaurant.logoUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={restaurant.logoUrl} alt="" className="mx-auto mb-3 size-16 rounded-full border-4 border-white/80 object-cover" />
              )}
              <p className="font-serif text-3xl leading-tight font-semibold">{restaurant.name}</p>
            </div>
            <div className="px-8 pt-6 pb-8">
              <p className="text-xs font-semibold tracking-[.2em] text-ink/45 uppercase">Escaneá y mirá</p>
              <p className="mb-5 font-serif text-2xl font-semibold">nuestro menú</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={png} alt="Código QR del menú" className="mx-auto size-56" />
              <p className="mt-5 text-[11px] text-ink/40">Apuntá la cámara del celu al código</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
