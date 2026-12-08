"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { createSession, destroySession } from "@/lib/auth";
import { slugify } from "@/lib/utils";

export type FormState = { error?: string; ok?: string } | undefined;

const registerSchema = z.object({
  name: z.string().trim().min(2, "Poné el nombre de tu local."),
  email: z.string().trim().toLowerCase().email("El email no es válido."),
  password: z.string().min(8, "La contraseña tiene que tener al menos 8 caracteres."),
});

export async function uniqueSlug(base: string, exceptId?: string) {
  const root = slugify(base) || "mi-local";
  let slug = root;
  for (let i = 2; ; i++) {
    const taken = await db.restaurant.findUnique({ where: { slug } });
    if (!taken || taken.id === exceptId) return slug;
    slug = `${root}-${i}`;
  }
}

export async function register(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { name, email, password } = parsed.data;

  if (await db.user.findUnique({ where: { email } })) {
    return { error: "Ya existe una cuenta con ese email." };
  }

  const user = await db.user.create({
    data: {
      email,
      passwordHash: await bcrypt.hash(password, 10),
      restaurant: { create: { name, slug: await uniqueSlug(name) } },
    },
  });
  await createSession(user.id);
  redirect("/panel");
}

export async function login(_: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const user = await db.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return { error: "El email o la contraseña no son correctos." };
  }
  await createSession(user.id);
  redirect("/panel");
}

export async function logout() {
  await destroySession();
  redirect("/");
}
