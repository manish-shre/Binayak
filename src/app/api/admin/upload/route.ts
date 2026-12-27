import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { getAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

const MAX = 8 * 1024 * 1024;
const fail = (error: string, status = 400) => Response.json({ error }, { status });

export async function POST(request: Request) {
  if (!(await getAdmin())) return fail("Not logged in", 401);
  // Refuse oversized requests before reading them into memory.
  if (Number(request.headers.get("content-length") ?? 0) > MAX + 100_000) return fail("Choose an image under 8 MB", 413);

  try {
    const file = (await request.formData()).get("file");
    if (!(file instanceof File) || file.size > MAX) return fail("Choose an image under 8 MB");

    const dir = process.env.UPLOAD_DIR!;
    await mkdir(dir, { recursive: true });
    const name = `${randomUUID()}.webp`;
    const info = await sharp(Buffer.from(await file.arrayBuffer()))
      .rotate()
      .resize({ width: 2000, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(path.join(/* turbopackIgnore: true */ dir, name));

    const media = await db.media.create({ data: { url: `/media/${name}`, width: info.width, height: info.height } });
    return Response.json(media, { status: 201 });
  } catch (e) {
    console.error("Upload failed", e);
    return fail("That file could not be saved as an image");
  }
}
