export const MAX_IMPORT_ROWS = 1000;

export type Cell = string | number | boolean | null;

export type ImportRow = {
  line: number;
  category: string;
  name: string;
  description: string;
  price: number;
  available: boolean;
};

export type ImportIssue = { line: number; message: string };

export type Field = "category" | "name" | "price" | "description" | "available";

export type Columns = Record<Field, number>;

export const FIELD_LABELS: Record<Field, string> = {
  category: "Categoría",
  name: "Plato",
  price: "Precio",
  description: "Descripción",
  available: "Disponible",
};

const ALIASES: Record<Field, string[]> = {
  category: ["categoria", "categorias", "seccion", "rubro", "tipo"],
  name: ["plato", "platos", "nombre", "producto", "productos", "item", "articulo", "detalle del plato"],
  price: ["precio", "precios", "valor", "importe", "precio final", "$"],
  description: ["descripcion", "detalle", "ingredientes"],
  available: ["disponible", "stock", "hay stock", "estado"],
};

export function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function cellText(value: Cell) {
  return value === null || value === undefined ? "" : String(value).trim();
}

export function columnLetter(index: number) {
  let s = "";
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  return s;
}

export function firstFilledRow(table: Cell[][]) {
  return table.findIndex((r) => r.some((c) => cellText(c) !== ""));
}

export function guessColumns(header: Cell[]): { columns: Columns; matched: boolean } {
  const names = header.map((c) => normalize(cellText(c)));
  const columns = {} as Columns;
  let matched = false;
  for (const field of Object.keys(ALIASES) as Field[]) {
    columns[field] = names.findIndex((h) => ALIASES[field].includes(h));
    if (columns[field] >= 0) matched = true;
  }
  return { columns, matched };
}

export function parsePriceValue(value: Cell): number | null {
  if (typeof value === "number") return Number.isFinite(value) && value >= 0 ? Math.round(value) : null;
  const text = cellText(value).replace(/[$\s]/g, "");
  if (!text) return null;
  const decimalPoint = !text.includes(",") && /^\d+\.\d{1,2}$/.test(text);
  const n = Number(decimalPoint ? text : text.replace(/\./g, "").replace(",", "."));
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : null;
}

function parseAvailable(value: Cell) {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  return !["no", "n", "0", "false", "falso", "sin stock", "agotado"].includes(normalize(cellText(value)));
}

export function rowsToImport(
  table: Cell[][],
  { firstRow, columns, defaultCategory }: { firstRow: number; columns: Columns; defaultCategory: string },
): { rows: ImportRow[]; issues: ImportIssue[] } {
  const rows: ImportRow[] = [];
  const issues: ImportIssue[] = [];
  const get = (r: Cell[], field: Field) => (columns[field] < 0 ? null : (r[columns[field]] ?? null));
  const fallbackCategory = defaultCategory.trim().slice(0, 80);

  for (let i = Math.max(firstRow, 0); i < table.length; i++) {
    const r = table[i] ?? [];
    if (!r.some((c) => cellText(c) !== "")) continue;
    const line = i + 1;
    const category = (columns.category >= 0 ? cellText(get(r, "category")) : fallbackCategory).slice(0, 80);
    const name = cellText(get(r, "name")).slice(0, 120);
    const description = cellText(get(r, "description")).slice(0, 500);
    const price = parsePriceValue(get(r, "price"));

    if (!name) issues.push({ line, message: "Falta el nombre del plato." });
    else if (price === null) issues.push({ line, message: `El precio de "${name}" no es válido.` });
    else if (!category) issues.push({ line, message: `Falta la categoría de "${name}".` });
    else if (rows.length >= MAX_IMPORT_ROWS) issues.push({ line, message: `Supera el máximo de ${MAX_IMPORT_ROWS} platos por archivo.` });
    else rows.push({ line, category, name, description, price, available: parseAvailable(get(r, "available")) });
  }
  return { rows, issues };
}
