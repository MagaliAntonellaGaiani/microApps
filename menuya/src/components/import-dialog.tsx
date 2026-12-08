"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { importMenu, previewImport } from "@/actions/import";
import {
  FIELD_LABELS,
  cellText,
  columnLetter,
  firstFilledRow,
  guessColumns,
  parsePriceValue,
  rowsToImport,
  type Cell,
  type Columns,
  type Field,
} from "@/lib/menu-import";
import { formatPrice } from "@/lib/utils";
import { IconDownload, IconX } from "./icons";

export function ImportButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn-ghost" onClick={() => setOpen(true)}>
        Cargar desde Excel
      </button>
      {open && <ImportDialog onClose={() => setOpen(false)} />}
    </>
  );
}

function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`;
}

const FIELDS: Field[] = ["name", "price", "category", "description", "available"];
const key = (name: string) => name.trim().toLowerCase();

function guessWithoutHeader(row: Cell[]): Columns {
  const name = row.findIndex((c) => typeof c === "string" && c.trim() !== "" && parsePriceValue(c) === null);
  const price = row.findIndex((c, i) => i !== name && cellText(c) !== "" && parsePriceValue(c) !== null);
  return { name, price, category: -1, description: -1, available: -1 };
}

type Loaded = { table: Cell[][]; categories: string[]; start: number };

function ImportDialog({ onClose }: { onClose: () => void }) {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [hasHeader, setHasHeader] = useState(true);
  const [columns, setColumns] = useState<Columns | null>(null);
  const [defaultCategory, setDefaultCategory] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState<number | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function choose(file: File | undefined) {
    if (!file) return;
    const formData = new FormData();
    formData.set("file", file);
    setError("");
    setLoaded(null);
    startTransition(async () => {
      try {
        const result = await previewImport(formData);
        if (result.error || !result.table) {
          setError(result.error ?? "No pude leer el archivo.");
          return;
        }
        const start = firstFilledRow(result.table);
        const first = result.table[start];
        const guess = guessColumns(first);
        const header = guess.matched || !first.some((c) => cellText(c) !== "" && parsePriceValue(c) !== null);
        setHasHeader(header);
        setColumns(guess.matched ? guess.columns : guessWithoutHeader(header ? (result.table[start + 1] ?? []) : first));
        setDefaultCategory(result.categories?.[0] ?? "Menú");
        setLoaded({ table: result.table, categories: result.categories ?? [], start });
      } catch {
        setError("No se pudo leer el archivo. Revisá tu conexión y probá de nuevo.");
      }
    });
  }

  const firstRow = loaded ? loaded.start + (hasHeader ? 1 : 0) : 0;
  const ready = Boolean(loaded && columns && columns.name >= 0 && columns.price >= 0);
  const result = useMemo(
    () => (loaded && columns && ready ? rowsToImport(loaded.table, { firstRow, columns, defaultCategory }) : null),
    [loaded, columns, ready, firstRow, defaultCategory],
  );
  const rows = result?.rows ?? [];
  const issues = result?.issues ?? [];

  const columnOptions = useMemo(() => {
    if (!loaded) return [];
    const width = Math.max(0, ...loaded.table.slice(loaded.start, loaded.start + 50).map((r) => r.length));
    const header = loaded.table[loaded.start] ?? [];
    const sample = loaded.table[loaded.start + (hasHeader ? 1 : 0)] ?? [];
    return Array.from({ length: width }, (_, i) => {
      const title = hasHeader ? cellText(header[i]) : "";
      const example = cellText(sample[i]).slice(0, 24);
      return { index: i, label: `Columna ${columnLetter(i)}${title ? `: ${title}` : example ? ` (ej: ${example})` : ""}` };
    });
  }, [loaded, hasHeader]);

  const existing = new Set((loaded?.categories ?? []).map(key));
  const categoryNames = [...new Map(rows.map((r) => [key(r.category), r.category])).values()];
  const newCategories = categoryNames.filter((c) => !existing.has(key(c)));

  function confirmImport() {
    if (!rows.length) return;
    setError("");
    startTransition(async () => {
      try {
        const res = await importMenu(
          rows.map(({ category, name, description, price, available }) => ({ category, name, description, price, available })),
        );
        if (res.error) setError(res.error);
        else setDone(res.created ?? rows.length);
      } catch {
        setError("No se pudieron guardar los platos. Revisá tu conexión y probá de nuevo.");
      }
    });
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-ink/40 backdrop-blur-sm sm:place-items-center" onClick={onClose}>
      <div className="card flex max-h-[90vh] w-full max-w-2xl flex-col rounded-b-none p-6 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Cargar desde Excel</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Cerrar"><IconX /></button>
        </div>

        {done !== null ? (
          <div className="space-y-4">
            <p className="rounded-xl bg-olive/10 px-4 py-3 text-sm font-medium text-olive">
              Listo: se cargaron {plural(done, "plato", "platos")}. Ya se ven en tu menú.
            </p>
            <div className="flex justify-end">
              <button type="button" className="btn-primary" onClick={onClose}>Cerrar</button>
            </div>
          </div>
        ) : (
          <div className="min-h-0 space-y-4 overflow-y-auto">
            <p className="text-sm text-ink/70">
              Subí la lista de precios que ya tengas: una fila por plato, con el nombre y el precio. Los platos se suman a los que ya cargaste.
              Si querés, usá la{" "}
              <a href="/api/plantilla" className="inline-flex items-center gap-1 font-semibold text-brand hover:underline">
                planilla modelo <IconDownload className="size-3.5" />
              </a>
            </p>

            <label className="flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 border-dashed border-ink/15 bg-sand/40 px-4 py-5 text-center text-sm transition hover:border-brand">
              <span className="font-semibold text-ink">{pending && !loaded ? "Leyendo archivo..." : loaded ? "Elegir otro archivo" : "Elegir archivo"}</span>
              <span className="text-xs text-ink/50">Excel (.xlsx o .xls) o CSV</span>
              <input
                type="file"
                accept=".xlsx,.xls,.ods,.csv"
                className="hidden"
                disabled={pending}
                onChange={(e) => {
                  choose(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>

            {loaded && columns && (
              <div className="space-y-3 rounded-2xl bg-sand/40 p-4">
                <p className="text-sm font-semibold">¿Qué hay en cada columna?</p>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={hasHeader} onChange={(e) => setHasHeader(e.target.checked)} className="accent-brand" />
                  La primera fila tiene los títulos (no es un plato)
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  {FIELDS.map((field) => (
                    <div key={field}>
                      <label className="label" htmlFor={`col-${field}`}>
                        {FIELD_LABELS[field]}
                        {field === "description" || field === "available" ? <span className="font-normal text-ink/40"> (opcional)</span> : null}
                      </label>
                      <select
                        id={`col-${field}`}
                        className="input"
                        value={columns[field]}
                        onChange={(e) => setColumns({ ...columns, [field]: Number(e.target.value) })}
                      >
                        <option value={-1}>
                          {field === "category" ? "Una sola categoría para todo" : field === "name" || field === "price" ? "Elegí una columna" : "No tiene"}
                        </option>
                        {columnOptions.map((o) => (
                          <option key={o.index} value={o.index}>{o.label}</option>
                        ))}
                      </select>
                    </div>
                  ))}
                  {columns.category < 0 && (
                    <div>
                      <label className="label" htmlFor="default-category">Cargar todo en la categoría</label>
                      <input
                        id="default-category"
                        className="input"
                        list="import-categories"
                        value={defaultCategory}
                        onChange={(e) => setDefaultCategory(e.target.value)}
                        placeholder="Ej: Bebidas"
                      />
                      <datalist id="import-categories">
                        {loaded.categories.map((c) => <option key={c} value={c} />)}
                      </datalist>
                    </div>
                  )}
                </div>
                {!ready && <p className="text-sm text-red-700">Elegí qué columna tiene el nombre del plato y cuál el precio.</p>}
              </div>
            )}

            {ready && rows.length > 0 && (
              <p className="text-sm">
                Se van a cargar <b>{plural(rows.length, "plato", "platos")}</b> en {plural(categoryNames.length, "categoría", "categorías")}
                {newCategories.length ? ` (nuevas: ${newCategories.join(", ")})` : ""}.
              </p>
            )}

            {ready && issues.length > 0 && (
              <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                <p className="font-semibold">{rows.length > 0 ? "Estas filas no se van a cargar:" : "No encontré platos para cargar:"}</p>
                <ul className="mt-1 space-y-0.5">
                  {issues.slice(0, 15).map((issue) => (
                    <li key={issue.line}>Fila {issue.line}: {issue.message}</li>
                  ))}
                  {issues.length > 15 && <li>Y {issues.length - 15} más.</li>}
                </ul>
              </div>
            )}

            {rows.length > 0 && (
              <div className="overflow-x-auto rounded-xl border border-ink/10">
                <table className="w-full text-left text-sm">
                  <thead className="bg-sand/50 text-xs text-ink/60">
                    <tr>
                      <th className="px-3 py-2 font-medium">Categoría</th>
                      <th className="px-3 py-2 font-medium">Plato</th>
                      <th className="px-3 py-2 text-right font-medium">Precio</th>
                      <th className="px-3 py-2 font-medium">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/5">
                    {rows.slice(0, 30).map((row) => (
                      <tr key={row.line}>
                        <td className="px-3 py-2 text-ink/60">{row.category}</td>
                        <td className="px-3 py-2">
                          <p className="font-medium">{row.name}</p>
                          {row.description && <p className="text-xs text-ink/50">{row.description}</p>}
                        </td>
                        <td className="px-3 py-2 text-right tabular-nums">{formatPrice(row.price)}</td>
                        <td className={`px-3 py-2 text-xs font-semibold ${row.available ? "text-olive" : "text-red-600"}`}>
                          {row.available ? "Disponible" : "Sin stock"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {rows.length > 30 && <p className="px-3 py-2 text-xs text-ink/50">Y {plural(rows.length - 30, "plato", "platos")} más.</p>}
              </div>
            )}

            {error && <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-700">{error}</p>}

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" className="btn-ghost" onClick={onClose}>Cancelar</button>
              <button type="button" className="btn-primary" disabled={pending || rows.length === 0} onClick={confirmImport}>
                {pending && loaded ? "Cargando..." : rows.length ? `Cargar ${plural(rows.length, "plato", "platos")}` : "Cargar platos"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
