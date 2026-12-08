import * as XLSX from "xlsx";
import { MAX_IMPORT_ROWS, type Cell } from "./menu-import";

const MAX_COLUMNS = 50;

export function parseCsv(text: string): Cell[][] {
  const clean = text.replace(/^\uFEFF/, "");
  const firstLine = clean.split(/\r?\n/, 1)[0];
  const delimiter = [";", "\t", ","].reduce((best, d) => (firstLine.split(d).length > firstLine.split(best).length ? d : best), ",");

  const table: Cell[][] = [];
  let row: Cell[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (quoted) {
      if (ch === '"' && clean[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delimiter) {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && clean[i + 1] === "\n") i++;
      row.push(field);
      table.push(row);
      row = [];
      field = "";
    } else field += ch;
  }
  if (field || row.length) {
    row.push(field);
    table.push(row);
  }
  return table;
}

export function parseWorkbook(buffer: ArrayBuffer): { table: Cell[][]; truncated: boolean } {
  const workbook = XLSX.read(buffer, { type: "array", cellDates: true, dense: true, sheets: 0, sheetRows: MAX_IMPORT_ROWS + 50 });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  if (!sheet?.["!ref"]) return { table: [], truncated: false };
  const full = sheet["!fullref"] ? XLSX.utils.decode_range(sheet["!fullref"]) : null;
  const range = XLSX.utils.decode_range(sheet["!ref"]);
  range.e.c = Math.min(range.e.c, range.s.c + MAX_COLUMNS - 1);
  const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, raw: true, defval: null, blankrows: true, range });
  const table = rows.map((r) =>
    r.map((c): Cell => (c instanceof Date ? c.toLocaleDateString("es-AR") : c === undefined ? null : (c as Cell))),
  );
  return { table, truncated: Boolean(full && full.e.r > range.e.r) };
}

export function buildTemplate(): Buffer {
  const sheet = XLSX.utils.aoa_to_sheet([
    ["Categoría", "Plato", "Descripción", "Precio", "Disponible"],
    ["Cafetería", "Café con leche", "Taza grande", 2500, "Sí"],
    ["Cafetería", "Medialuna", "De manteca", 900, "Sí"],
    ["Postres", "Flan casero", "Con dulce de leche", 3200, "No"],
  ]);
  sheet["!cols"] = [{ wch: 22 }, { wch: 30 }, { wch: 45 }, { wch: 12 }, { wch: 12 }];
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Menú");
  return XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
}
