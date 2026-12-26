import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { changePassword } from "@/lib/password-change";

const schema = z.object({ currentPassword: z.string().min(1).max(200), newPassword: z.string().min(8).max(200) });

/** Les réponses sont des codes : SecurityForm les traduit dans la langue de la page. */
const fail = (code: "session" | "password" | "wrong" | "limited" | "server", status: number) =>
  NextResponse.json({ code }, { status });

export async function PATCH(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) return fail("session", 401);

    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return fail("password", 400);

    const result = await changePassword(session.user.id, parsed.data.currentPassword, parsed.data.newPassword);
    if (result === "missing") return fail("session", 401);
    if (result === "limited") return fail("limited", 429);
    if (result === "wrong") return fail("wrong", 400);
    return NextResponse.json({ code: "ok" });
  } catch (err) {
    logger.error({ err }, "Changement de mot de passe impossible");
    return fail("server", 500);
  }
}
