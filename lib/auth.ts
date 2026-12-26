// lib/auth.ts
import { NextAuthOptions } from "next-auth";
import { getServerSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { db as prisma } from "@/lib/db";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { clientIp, rateLimit, resetRateLimit } from "@/lib/rate-limit";

const loginSchema = z.object({
  email: z.string().email("Format d'email invalide"),
  password: z.string().min(1, "Le mot de passe est requis"),
});

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Mot de passe", type: "password" }
      },
      async authorize(credentials, req) {
        // Les erreurs sont des codes : LoginForm les traduit dans la langue de la page.
        // 1. Validation avec Zod
        const parsed = loginSchema.safeParse(credentials);
        
        if (!parsed.success) {
          throw new Error("INVALID");
        }

        const { email, password } = parsed.data;

        // 2. Limite par adresse IP et par compte : un inconnu ne peut pas bloquer
        // une personne en se trompant à sa place. Un plafond plus large par compte
        // reste en place contre les essais venus de plusieurs adresses.
        const account = email.toLowerCase();
        const key = `login:${clientIp(new Headers(req?.headers as Record<string, string>))}:${account}`;
        const perIp = await rateLimit(key);
        if (!perIp.success || !(await rateLimit(`login:${account}`, 30)).success) {
          throw new Error("RATE_LIMIT");
        }

        // 3. Recherche en base de données uniquement
        const user = await prisma.user.findUnique({
          where: { email },
          select: {
            id: true,
            email: true,
            password: true,
            role: true,
            name: true,
            status: true,
            image: true,
          }
        });

        if (!user) {
          // Même réponse que pour un mauvais mot de passe : on ne révèle pas quels comptes existent.
          throw new Error("INVALID");
        }

        // 4. Comparaison du hash bcrypt
        if (!(await bcrypt.compare(password, user.password))) {
          throw new Error("INVALID");
        }

        // 5. État du compte, révélé seulement à qui connaît le mot de passe
        if (user.status === "PENDING") throw new Error("PENDING");
        if (user.status === "REJECTED") throw new Error("REJECTED");

        // Reset rate limit on success
        resetRateLimit(key);
        resetRateLimit(`login:${account}`);

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          image: user.image,
        };
      }
    })
  ],
  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60 // 8 heures
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.image = user.image;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.image = token.image as string | null | undefined;
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      // Si on redirige vers la racine ou /admin sans locale, on force /fr/admin
      if (url === baseUrl || url === `${baseUrl}/admin`) {
        return `${baseUrl}/fr/admin`;
      }
      return url;
    }
  },
  pages: {
    signIn: "/login",
    error: "/login"
  },
  secret: process.env.NEXTAUTH_SECRET,
};

/** Server-side session (next-auth v4); use in API routes and RSC. */
export async function auth() {
  return getServerSession(authOptions);
}
