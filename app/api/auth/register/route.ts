// app/api/auth/register/route.ts
import { NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { db as prisma } from "@/lib/db";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { sendNewRequestAlert } from "@/services/mail-service";

const registerSchema = z.object({
  email: z.string().email().max(200),
  password: z.string().min(8).max(200),
  name: z.string().trim().min(2).max(120),
  phone: z.string().max(40).nullish(),
  organization: z.string().max(200).nullish(),
  bio: z.string().max(5000).nullish(),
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
    const { email, password, name, phone, organization, bio } = parsed.data;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { message: "User already exists" },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user with PENDING status
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        phone,
        organization,
        bio,
        role: "USER", // Default role, can be updated by admin based on requestedRole
        status: "PENDING",
      },
    });

    // Notify Admins
    await sendNewRequestAlert(name, email);

    return NextResponse.json(
      { message: "User created successfully", userId: user.id },
      { status: 201 }
    );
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
