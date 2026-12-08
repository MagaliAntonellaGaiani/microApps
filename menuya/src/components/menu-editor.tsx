"use client";

import { useState, useTransition } from "react";
import {
  createCategory,
  deleteCategory,
  deleteItem,
  moveCategory,
  moveItem,
  renameCategory,
  toggleItem,
} from "@/actions/menu";
import { formatPrice } from "@/lib/utils";
import { IconDown, IconEdit, IconImage, IconPlus, IconTrash, IconUp } from "./icons";
import { ItemDialog, type ItemData } from "./item-dialog";

type CategoryData = { id: string; name: string; items: ItemData[] };

export function MenuEditor({ categories }: { categories: CategoryData[] }) {
  const [dialog, setDialog] = useState<{ categoryId: string; item?: ItemData } | null>(null);
  const [newCategory, setNewCategory] = useState("");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const run = (fn: () => Promise<unknown>) =>
    startTransition(async () => {
      setError("");
      try {
        const result = await fn();
        if (result && typeof result === "object" && "error" in result && typeof result.error === "string") setError(result.error);
      } catch {
        setError("No se pudo guardar. Revisá tu conexión y probá de nuevo.");
      }
    });

  return (
    <div className={`space-y-6 ${pending ? "opacity-80" : ""}`}>
      {categories.length === 0 && (
        <div className="card flex flex-col items-center px-6 py-14 text-center">
          <span className="mb-4 grid size-14 place-items-center rounded-2xl bg-brand/10 text-2xl text-brand"><IconPlus className="size-7" /></span>
          <h2 className="text-2xl font-semibold">Empezá por una categoría</h2>
          <p className="mt-1 max-w-sm text-sm text-ink/60">Por ejemplo: Cafetería, Desayunos, Platos principales, Bebidas o Postres.</p>
        </div>
      )}

      {categories.map((category, ci) => (
        <section key={category.id} className="card overflow-hidden">
          <header className="flex items-center gap-2 border-b border-ink/5 bg-sand/40 px-5 py-3">
            <CategoryName category={category} onRename={(name) => run(() => renameCategory(category.id, name))} />
            <span className="rounded-full bg-white px-2 py-0.5 text-xs text-ink/50">{category.items.length}</span>
            <div className="ml-auto flex items-center">
              <button className="icon-btn" title="Subir" disabled={ci === 0} onClick={() => run(() => moveCategory(category.id, -1))}><IconUp /></button>
              <button className="icon-btn" title="Bajar" disabled={ci === categories.length - 1} onClick={() => run(() => moveCategory(category.id, 1))}><IconDown /></button>
              <button
                className="icon-btn hover:text-red-600"
                title="Borrar categoría"
                onClick={() => confirm(`¿Borrar "${category.name}" y todos sus platos?`) && run(() => deleteCategory(category.id))}
              >
                <IconTrash />
              </button>
            </div>
          </header>

          <ul className="divide-y divide-ink/5">
            {category.items.map((item, ii) => (
              <li key={item.id} className="group flex items-center gap-4 px-5 py-3.5">
                <div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-sand text-ink/25">
                  {item.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.imageUrl} alt="" className={`size-full object-cover ${item.available ? "" : "grayscale"}`} />
                  ) : (
                    <IconImage className="size-5" />
                  )}
                </div>
                <div className={`min-w-0 flex-1 ${item.available ? "" : "opacity-50"}`}>
                  <p className="truncate font-medium">{item.name}</p>
                  {item.description && <p className="truncate text-sm text-ink/50">{item.description}</p>}
                </div>
                <p className="font-semibold tabular-nums">{formatPrice(item.price)}</p>
                <button
                  onClick={() => run(() => toggleItem(item.id))}
                  className={`hidden w-24 rounded-full px-3 py-1.5 text-xs font-semibold transition sm:block ${
                    item.available ? "bg-olive/10 text-olive hover:bg-olive/20" : "bg-red-50 text-red-600 hover:bg-red-100"
                  }`}
                  title="Tocá para cambiar"
                >
                  {item.available ? "Disponible" : "Sin stock"}
                </button>
                <div className="flex items-center">
                  <button className="icon-btn" title="Subir" disabled={ii === 0} onClick={() => run(() => moveItem(item.id, -1))}><IconUp /></button>
                  <button className="icon-btn" title="Bajar" disabled={ii === category.items.length - 1} onClick={() => run(() => moveItem(item.id, 1))}><IconDown /></button>
                  <button className="icon-btn" title="Editar" onClick={() => setDialog({ categoryId: category.id, item })}><IconEdit /></button>
                  <button
                    className="icon-btn hover:text-red-600"
                    title="Borrar"
                    onClick={() => confirm(`¿Borrar "${item.name}"?`) && run(() => deleteItem(item.id))}
                  >
                    <IconTrash />
                  </button>
                </div>
                <button
                  onClick={() => run(() => toggleItem(item.id))}
                  className={`size-3 shrink-0 rounded-full sm:hidden ${item.available ? "bg-olive" : "bg-red-500"}`}
                  aria-label={item.available ? "Disponible" : "Sin stock"}
                />
              </li>
            ))}
          </ul>

          <div className="px-5 py-3">
            <button className="btn btn-sm text-brand hover:bg-brand/10" onClick={() => setDialog({ categoryId: category.id })}>
              <IconPlus /> Agregar plato
            </button>
          </div>
        </section>
      ))}

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const name = newCategory.trim();
          if (!name) {
            setError("Escribí el nombre de la categoría, por ejemplo: Postres.");
            return;
          }
          setNewCategory("");
          run(() => createCategory(name));
        }}
      >
        <input className="input bg-white" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder="Nueva categoría, ej: Postres" />
        <button className="btn-primary shrink-0" disabled={pending}><IconPlus /> Agregar categoría</button>
      </form>
      {error && <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">{error}</p>}

      {dialog && <ItemDialog categoryId={dialog.categoryId} item={dialog.item} onClose={() => setDialog(null)} />}
    </div>
  );
}

function CategoryName({ category, onRename }: { category: CategoryData; onRename: (name: string) => void }) {
  const [editing, setEditing] = useState(false);
  if (!editing) {
    return (
      <button className="group/name flex items-center gap-2 text-left" onClick={() => setEditing(true)} title="Cambiar nombre">
        <h2 className="text-xl font-semibold">{category.name}</h2>
        <IconEdit className="size-3.5 text-ink/30 opacity-0 transition group-hover/name:opacity-100" />
      </button>
    );
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const name = String(new FormData(e.currentTarget).get("name"));
        setEditing(false);
        if (name.trim() && name !== category.name) onRename(name);
      }}
    >
      <input name="name" defaultValue={category.name} autoFocus onBlur={(e) => e.currentTarget.form?.requestSubmit()} className="input py-1.5 text-lg" />
    </form>
  );
}
