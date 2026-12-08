import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

export const UPLOAD_DIR = path.join(process.cwd(), "uploads");
const MAX_BYTES = 4 * 1024 * 1024;
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export async function saveImage(value: FormDataEntryValue | null): Promise<string | null> {
  if (!value || typeof value === "string" || value.size === 0) return null;
  const ext = EXTENSIONS[value.type];
  if (!ext) throw new Error("La imagen tiene que ser JPG, PNG, WEBP o GIF.");
  if (value.size > MAX_BYTES) throw new Error("La imagen no puede pesar más de 4 MB.");
  await mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${randomUUID()}.${ext}`;
  await writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await value.arrayBuffer()));
  return `/api/uploads/${name}`;
}
