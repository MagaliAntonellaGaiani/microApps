"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { saveItem } from "@/actions/menu";
import { IconImage, IconX } from "./icons";

export type ItemData = {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string | null;
  available: boolean;
};

export function ItemDialog({
  categoryId,
  item,
  onClose,
}: {
  categoryId: string;
  item?: ItemData;
  onClose: () => void;
}) {
  const [error, setError] = useState<string>();
  const [preview, setPreview] = useState<string | null>(item?.imageUrl ?? null);
  const [removeImage, setRemoveImage] = useState(false);
  const [pending, startTransition] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function submit(formData: FormData) {
    if (removeImage) formData.set("removeImage", "on");
    startTransition(async () => {
      try {
        const result = await saveItem(formData);
        if (result.error) setError(result.error);
        else onClose();
      } catch {
        setError("No se pudo guardar el plato. Revisá tu conexión y probá de nuevo.");
      }
    });
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-ink/40 backdrop-blur-sm sm:place-items-center" onClick={onClose}>
      <div className="card w-full max-w-lg rounded-b-none p-6 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl font-semibold">{item ? "Editar plato" : "Nuevo plato"}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Cerrar"><IconX /></button>
        </div>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            submit(new FormData(e.currentTarget));
          }}
        >
          <input type="hidden" name="itemId" value={item?.id ?? ""} />
          <input type="hidden" name="categoryId" value={categoryId} />
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="relative grid size-28 shrink-0 place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-ink/15 bg-sand/60 text-ink/40 transition hover:border-brand hover:text-brand"
            >
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="" className="absolute inset-0 size-full object-cover" />
              ) : (
                <span className="flex flex-col items-center gap-1 text-xs font-medium"><IconImage className="size-6" />Foto</span>
              )}
            </button>
            <input
              ref={fileRef}
              type="file"
              name="image"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setPreview(URL.createObjectURL(file));
                  setRemoveImage(false);
                }
              }}
            />
            <div className="flex-1 space-y-3">
              <div>
                <label className="label" htmlFor="item-name">Nombre</label>
                <input className="input" id="item-name" name="name" defaultValue={item?.name} placeholder="Ej: Tostado de jamón y queso" required autoFocus />
              </div>
              <div>
                <label className="label" htmlFor="item-price">Precio</label>
                <div className="relative">
                  <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-sm text-ink/40">$</span>
                  <input className="input pl-8" id="item-price" name="price" inputMode="numeric" defaultValue={item?.price} placeholder="4500" required />
                </div>
              </div>
            </div>
          </div>
          {preview && (
            <button
              type="button"
              className="text-xs font-medium text-ink/50 hover:text-red-600"
              onClick={() => {
                setPreview(null);
                setRemoveImage(true);
                if (fileRef.current) fileRef.current.value = "";
              }}
            >
              Quitar foto
            </button>
          )}
          <div>
            <label className="label" htmlFor="item-desc">Descripción <span className="font-normal text-ink/40">(opcional)</span></label>
            <textarea className="input min-h-20 resize-none" id="item-desc" name="description" defaultValue={item?.description} placeholder="Ej: En pan de miga, con tomate y lechuga" />
          </div>
          {error && <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">{error}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-ghost" onClick={onClose}>Cancelar</button>
            <button className="btn-primary" disabled={pending}>{pending ? "Guardando..." : "Guardar"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
