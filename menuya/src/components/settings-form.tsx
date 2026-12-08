"use client";

import { useActionState, useState } from "react";
import { updateRestaurant } from "@/actions/settings";
import type { FormState } from "@/actions/auth";
import { IconCheck, IconImage } from "./icons";

const COLORS = ["#E4572E", "#C2185B", "#7B4FD0", "#2563EB", "#0E7C7B", "#4F7A5A", "#B7791F", "#1F1A17"];

type Restaurant = {
  name: string;
  slug: string;
  description: string;
  address: string;
  whatsapp: string;
  instagram: string;
  color: string;
  logoUrl: string | null;
  coverUrl: string | null;
};

export function SettingsForm({ restaurant, baseUrl }: { restaurant: Restaurant; baseUrl: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateRestaurant, undefined);
  const [color, setColor] = useState(restaurant.color);
  const [logo, setLogo] = useState(restaurant.logoUrl);
  const [cover, setCover] = useState(restaurant.coverUrl);

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <section className="card space-y-4 p-6">
          <h2 className="font-serif text-xl font-semibold">Datos del local</h2>
          <Field label="Nombre" name="name" defaultValue={restaurant.name} required />
          <div>
            <label className="label" htmlFor="slug">Dirección de tu menú</label>
            <div className="flex items-center overflow-hidden rounded-xl border border-ink/10 bg-sand/50 focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/15">
              <span className="pl-4 text-sm whitespace-nowrap text-ink/45">{baseUrl.replace(/^https?:\/\//, "")}/m/</span>
              <input id="slug" name="slug" defaultValue={restaurant.slug} className="w-full bg-transparent py-2.5 pr-4 text-sm outline-none" required />
            </div>
            <p className="mt-1 text-xs text-ink/45">Ojo: si la cambiás después de imprimir el QR, vas a tener que imprimirlo de nuevo.</p>
          </div>
          <div>
            <label className="label" htmlFor="description">Frase corta <span className="font-normal text-ink/40">(opcional)</span></label>
            <textarea id="description" name="description" defaultValue={restaurant.description} className="input min-h-20 resize-none" placeholder="Ej: Café de especialidad y pastelería casera" />
          </div>
        </section>

        <section className="card space-y-4 p-6">
          <h2 className="font-serif text-xl font-semibold">Contacto</h2>
          <Field label="Dirección" name="address" defaultValue={restaurant.address} placeholder="Ej: Av. Corrientes 1234, CABA" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="WhatsApp" name="whatsapp" defaultValue={restaurant.whatsapp} placeholder="Ej: 5491112345678" />
            <Field label="Instagram" name="instagram" defaultValue={restaurant.instagram} placeholder="Ej: cafelunares" />
          </div>
        </section>
      </div>

      <div className="space-y-6">
        <section className="card space-y-5 p-6">
          <h2 className="font-serif text-xl font-semibold">Tu marca</h2>
          <div>
            <p className="label">Color principal</p>
            <div className="flex flex-wrap gap-2">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className="grid size-9 place-items-center rounded-full text-white ring-offset-2 transition hover:scale-110"
                  style={{ background: c, boxShadow: color.toLowerCase() === c.toLowerCase() ? `0 0 0 2px white, 0 0 0 4px ${c}` : undefined }}
                  aria-label={c}
                >
                  {color.toLowerCase() === c.toLowerCase() && <IconCheck />}
                </button>
              ))}
              <label className="relative grid size-9 cursor-pointer place-items-center overflow-hidden rounded-full border border-ink/10 bg-[conic-gradient(red,yellow,lime,cyan,blue,magenta,red)]" title="Otro color">
                <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="absolute inset-0 opacity-0" />
              </label>
            </div>
            <input type="hidden" name="color" value={color} />
          </div>
          <ImageField label="Logo" name="logo" removeName="removeLogo" value={logo} onChange={setLogo} round />
          <ImageField label="Foto de portada" name="cover" removeName="removeCover" value={cover} onChange={setCover} />
        </section>

        <div className="sticky bottom-4 space-y-3">
          {state?.error && <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">{state.error}</p>}
          {state?.ok && !pending && <p className="rounded-xl bg-olive/10 px-4 py-2.5 text-sm text-olive">{state.ok}</p>}
          <button className="btn-primary w-full py-3" disabled={pending}>{pending ? "Guardando..." : "Guardar cambios"}</button>
        </div>
      </div>
    </form>
  );
}

function Field({ label, name, ...props }: { label: string; name: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <input className="input" id={name} name={name} {...props} />
    </div>
  );
}

function ImageField({
  label,
  name,
  removeName,
  value,
  onChange,
  round,
}: {
  label: string;
  name: string;
  removeName: string;
  value: string | null;
  onChange: (v: string | null) => void;
  round?: boolean;
}) {
  const [removed, setRemoved] = useState(false);
  return (
    <div>
      <p className="label">{label}</p>
      <div className="flex items-center gap-4">
        <label
          className={`relative grid shrink-0 cursor-pointer place-items-center overflow-hidden border-2 border-dashed border-ink/15 bg-sand/60 text-ink/35 transition hover:border-brand hover:text-brand ${
            round ? "size-20 rounded-full" : "h-20 w-32 rounded-2xl"
          }`}
        >
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="absolute inset-0 size-full object-cover" />
          ) : (
            <IconImage className="size-6" />
          )}
          <input
            type="file"
            name={name}
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                onChange(URL.createObjectURL(file));
                setRemoved(false);
              }
            }}
          />
        </label>
        {value && (
          <button type="button" className="text-xs font-medium text-ink/50 hover:text-red-600" onClick={() => { onChange(null); setRemoved(true); }}>
            Quitar
          </button>
        )}
        {removed && <input type="hidden" name={removeName} value="on" />}
      </div>
    </div>
  );
}
