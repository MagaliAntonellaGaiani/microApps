"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireRestaurant } from "@/lib/auth";
import { saveImage } from "@/lib/upload";
import { slugify } from "@/lib/utils";
import type { FormState } from "./auth";

export async function updateRestaurant(_: FormState, formData: FormData): Promise<FormState> {
  const restaurant = await requireRestaurant();
  const get = (key: string) => String(formData.get(key) ?? "").trim();

  const name = get("name");
  if (name.length < 2) return { error: "Poné el nombre de tu local." };

  const slug = slugify(get("slug"));
  if (slug.length < 3) return { error: "La dirección del menú tiene que tener al menos 3 letras." };
  const taken = await db.restaurant.findUnique({ where: { slug } });
  if (taken && taken.id !== restaurant.id) return { error: "Esa dirección ya la usa otro local, probá con otra." };

  const color = /^#[0-9a-fA-F]{6}$/.test(get("color")) ? get("color") : restaurant.color;

  let logoUrl: string | null, coverUrl: string | null;
  try {
    logoUrl = await saveImage(formData.get("logo"));
    coverUrl = await saveImage(formData.get("cover"));
  } catch (e) {
    return { error: (e as Error).message };
  }

  await db.restaurant.update({
    where: { id: restaurant.id },
    data: {
      name,
      slug,
      color,
      description: get("description"),
      address: get("address"),
      whatsapp: get("whatsapp"),
      instagram: get("instagram").replace(/^@/, ""),
      ...(logoUrl ? { logoUrl } : formData.get("removeLogo") === "on" ? { logoUrl: null } : {}),
      ...(coverUrl ? { coverUrl } : formData.get("removeCover") === "on" ? { coverUrl: null } : {}),
    },
  });

  revalidatePath("/panel", "layout");
  revalidatePath(`/m/${restaurant.slug}`);
  revalidatePath(`/m/${slug}`);
  return { ok: "¡Listo! Guardamos los cambios." };
}
