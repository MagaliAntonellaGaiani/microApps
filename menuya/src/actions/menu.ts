"use server";

import { revalidatePath } from "next/cache";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requireRestaurant } from "@/lib/auth";
import { saveImage } from "@/lib/upload";
import { FREE_ITEM_LIMIT } from "@/lib/utils";

type Result = { error?: string };

function refresh(slug: string) {
  revalidatePath("/panel");
  revalidatePath(`/m/${slug}`);
}

async function ownedCategory(categoryId: string) {
  const restaurant = await requireRestaurant();
  const category = await db.category.findFirst({ where: { id: categoryId, restaurantId: restaurant.id } });
  if (!category) throw new Error("Categoría no encontrada");
  return { restaurant, category };
}

async function ownedItem(itemId: string) {
  const restaurant = await requireRestaurant();
  const item = await db.item.findFirst({ where: { id: itemId, category: { restaurantId: restaurant.id } } });
  if (!item) throw new Error("Plato no encontrado");
  return { restaurant, item };
}

function parsePrice(value: FormDataEntryValue | null) {
  const n = Number(String(value ?? "").replace(/\./g, "").replace(",", "."));
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : null;
}

export async function createCategory(name: string): Promise<Result> {
  const restaurant = await requireRestaurant();
  if (!name.trim()) return { error: "Poné un nombre para la categoría." };
  const count = await db.category.count({ where: { restaurantId: restaurant.id } });
  await db.category.create({ data: { name: name.trim(), restaurantId: restaurant.id, position: count } });
  refresh(restaurant.slug);
  return {};
}

export async function renameCategory(categoryId: string, name: string): Promise<Result> {
  const { restaurant } = await ownedCategory(categoryId);
  if (!name.trim()) return { error: "El nombre no puede quedar vacío." };
  await db.category.update({ where: { id: categoryId }, data: { name: name.trim() } });
  refresh(restaurant.slug);
  return {};
}

export async function deleteCategory(categoryId: string) {
  const { restaurant } = await ownedCategory(categoryId);
  await db.category.delete({ where: { id: categoryId } });
  refresh(restaurant.slug);
}

export async function moveCategory(categoryId: string, direction: -1 | 1) {
  const { restaurant } = await ownedCategory(categoryId);
  const list = await db.category.findMany({ where: { restaurantId: restaurant.id }, orderBy: { position: "asc" } });
  await reorder(list, categoryId, direction, (id, position) => db.category.update({ where: { id }, data: { position } }));
  refresh(restaurant.slug);
}

export async function saveItem(formData: FormData): Promise<Result> {
  const itemId = String(formData.get("itemId") ?? "");
  const categoryId = String(formData.get("categoryId") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const price = parsePrice(formData.get("price"));
  if (!name) return { error: "Poné el nombre del plato." };
  if (price === null) return { error: "El precio no es válido." };

  let imageUrl: string | null;
  try {
    imageUrl = await saveImage(formData.get("image"));
  } catch (e) {
    return { error: (e as Error).message };
  }
  const removeImage = formData.get("removeImage") === "on";

  if (itemId) {
    const { restaurant } = await ownedItem(itemId);
    await db.item.update({
      where: { id: itemId },
      data: { name, description, price, ...(imageUrl ? { imageUrl } : removeImage ? { imageUrl: null } : {}) },
    });
    refresh(restaurant.slug);
    return {};
  }

  const { restaurant, category } = await ownedCategory(categoryId);
  if (restaurant.plan === "free") {
    const total = await db.item.count({ where: { category: { restaurantId: restaurant.id } } });
    if (total >= FREE_ITEM_LIMIT) {
      return { error: `El plan gratis permite hasta ${FREE_ITEM_LIMIT} platos. Pasate a Pro para cargar más.` };
    }
  }
  const count = await db.item.count({ where: { categoryId: category.id } });
  await db.item.create({ data: { name, description, price, imageUrl, categoryId: category.id, position: count } });
  refresh(restaurant.slug);
  return {};
}

export async function toggleItem(itemId: string) {
  const { restaurant, item } = await ownedItem(itemId);
  await db.item.update({ where: { id: itemId }, data: { available: !item.available } });
  refresh(restaurant.slug);
}

export async function deleteItem(itemId: string) {
  const { restaurant } = await ownedItem(itemId);
  await db.item.delete({ where: { id: itemId } });
  refresh(restaurant.slug);
}

export async function moveItem(itemId: string, direction: -1 | 1) {
  const { restaurant, item } = await ownedItem(itemId);
  const list = await db.item.findMany({ where: { categoryId: item.categoryId }, orderBy: { position: "asc" } });
  await reorder(list, itemId, direction, (id, position) => db.item.update({ where: { id }, data: { position } }));
  refresh(restaurant.slug);
}

async function reorder(
  list: { id: string }[],
  id: string,
  direction: -1 | 1,
  update: (id: string, position: number) => Prisma.PrismaPromise<unknown>,
) {
  const index = list.findIndex((x) => x.id === id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= list.length) return;
  const ids = list.map((x) => x.id);
  [ids[index], ids[target]] = [ids[target], ids[index]];
  await db.$transaction(ids.map((x, i) => update(x, i)));
}
