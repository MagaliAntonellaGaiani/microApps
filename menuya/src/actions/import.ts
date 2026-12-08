"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireRestaurant } from "@/lib/auth";
import { MAX_IMPORT_ROWS, cellText, firstFilledRow, type Cell } from "@/lib/menu-import";
import { parseCsv, parseWorkbook } from "@/lib/spreadsheet";

const MAX_FILE_BYTES = 2 * 1024 * 1024;

export type ImportPreview = {
  error?: string;
  table?: Cell[][];
  categories?: string[];
};

const key = (name: string) => name.trim().toLowerCase();

function decodeText(buffer: ArrayBuffer) {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(buffer);
  } catch {
    return new TextDecoder("windows-1252").decode(buffer);
  }
}

export async function previewImport(formData: FormData): Promise<ImportPreview> {
  const restaurant = await requireRestaurant();
  const file = formData.get("file");
  if (!file || typeof file === "string" || file.size === 0) return { error: "Elegí un archivo de Excel o CSV." };
  if (file.size > MAX_FILE_BYTES) return { error: "El archivo no puede pesar más de 2 MB." };

  const ext = file.name.toLowerCase().split(".").pop() ?? "";
  let table: Cell[][];
  let truncated = false;
  try {
    if (["xlsx", "xls", "ods"].includes(ext)) ({ table, truncated } = parseWorkbook(await file.arrayBuffer()));
    else if (ext === "csv" || ext === "txt") table = parseCsv(decodeText(await file.arrayBuffer()));
    else return { error: "El archivo tiene que ser de Excel (.xlsx o .xls) o .csv." };
  } catch {
    return { error: "No pude leer el archivo. Probá guardarlo de nuevo como .xlsx." };
  }

  const start = firstFilledRow(table);
  if (start < 0) return { error: "El archivo está vacío." };
  while (table[table.length - 1].every((c) => cellText(c) === "")) table.pop();
  if (truncated || table.length - start > MAX_IMPORT_ROWS + 1) {
    return { error: `El archivo tiene más de ${MAX_IMPORT_ROWS} filas. Dividilo en varios archivos más chicos.` };
  }

  const categories = await db.category.findMany({
    where: { restaurantId: restaurant.id },
    orderBy: { position: "asc" },
    select: { name: true },
  });
  return { table, categories: categories.map((c) => c.name) };
}

const rowsSchema = z
  .array(
    z.object({
      category: z.string().trim().min(1).max(80),
      name: z.string().trim().min(1).max(120),
      description: z.string().trim().max(500),
      price: z.number().int().min(0),
      available: z.boolean(),
    }),
  )
  .min(1)
  .max(MAX_IMPORT_ROWS);

export async function importMenu(input: unknown): Promise<{ error?: string; created?: number }> {
  const restaurant = await requireRestaurant();
  const parsed = rowsSchema.safeParse(input);
  if (!parsed.success) return { error: "Los datos del archivo no son válidos. Volvé a subirlo." };
  const rows = parsed.data;

  await db.$transaction(async (tx) => {
    const categories = await tx.category.findMany({
      where: { restaurantId: restaurant.id },
      include: { _count: { select: { items: true } } },
    });
    const byName = new Map(categories.map((c) => [key(c.name), { id: c.id, next: c._count.items }]));
    let nextCategory = categories.length;

    for (const row of rows) {
      let category = byName.get(key(row.category));
      if (!category) {
        const created = await tx.category.create({
          data: { name: row.category, restaurantId: restaurant.id, position: nextCategory++ },
        });
        category = { id: created.id, next: 0 };
        byName.set(key(row.category), category);
      }
      await tx.item.create({
        data: {
          categoryId: category.id,
          name: row.name,
          description: row.description,
          price: row.price,
          available: row.available,
          position: category.next++,
        },
      });
    }
  });

  revalidatePath("/panel");
  revalidatePath(`/m/${restaurant.slug}`);
  return { created: rows.length };
}
