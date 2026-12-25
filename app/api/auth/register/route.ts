// app/api/auth/register/route.ts
import { NextResponse, after } from "next/server";
import { logger } from "@/lib/logger";
import { db as prisma } from "@/lib/db";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { REQUESTED_ROLES } from "@/lib/requested-roles";
import { sendExistingAccountNotice, sendNewRequestAlert } from "@/services/mail-service";

const registerSchema = z.object({
  email: z.string().email().max(200),
  password: z.string().min(8).max(200),
  name: z.string().trim().min(2).max(120),
  phone: z.string().max(40).nullish(),
  organization: z.string().max(200).nullish(),
  bio: z.string().max(5000).nullish(),
  requestedRole: z.enum(REQUESTED_ROLES).nullish(),
  website: z.string().max(500).nullish(), // piège à robots : toujours vide pour une personne
});

export async function POST(req: Request) {
  try {
    const limit = await rateLimit(`register:${clientIp(req.headers)}`, 5);
    if (!limit.success) {
      return NextResponse.json(
        { message: "Trop de demandes. Veuillez réessayer dans 15 minutes." },
        { status: 429 }
      );
    }

    const parsed = registerSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ message: "Informations invalides ou incomplètes" }, { status: 400 });
    }
    const { email, password, name, phone, organization, bio, requestedRole, website } = parsed.data;
    // Même réponse dans tous les cas : elle ne dit ni qu'un robot est repéré, ni que l'adresse a déjà un compte.
    const received = () => NextResponse.json({ message: "Demande reçue" }, { status: 201 });
    if (website) return received();

    const hashedPassword = await bcrypt.hash(password, 12);

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      after(() => sendExistingAccountNotice(email, existingUser.name));
      return received();
    }

    // Create user with PENDING status
    await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        phone,
        organization,
        bio,
        requestedRole,
        role: "USER", // Default role, can be updated by admin based on requestedRole
        status: "PENDING",
      },
    });

    // Notify Admins
    after(() => sendNewRequestAlert(name, email));

    return received();
  } catch (error: any) {
    const isConnError = error.code === 'P1017' || error.message?.includes('closed the connection');

    if (isConnError) {
      logger.warn({ err: error }, "⚠️ Database connection closed gracefully in registration API.");
    } else {
      logger.error({ err: error }, "Registration error");
    }

    // Resilience: Handle database connection drops gracefully
    if (isConnError) {
      return NextResponse.json(
        { message: "Le service d'inscription est temporairement indisponible. Veuillez réessayer." },
        { status: 503 }
      );
    }

    return NextResponse.json(
      { message: "Une erreur est survenue lors de l'inscription." },
      { status: 500 }
    );
  }
}
