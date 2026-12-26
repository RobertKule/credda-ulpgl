import { readFile } from "fs/promises";
import path from "path";
import { auth } from "@/lib/auth";

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  if (!(await auth())?.user) return new Response(null, { status: 401 });
  const { file } = await params;
  // Un nom de capture, jamais un chemin.
  if (!/^[a-z-]+\.jpg$/.test(file)) return new Response(null, { status: 404 });
  const data = await readFile(path.join(process.cwd(), "docs", "captures", file)).catch(() => null);
  if (!data) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(data), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=3600" } });
}
