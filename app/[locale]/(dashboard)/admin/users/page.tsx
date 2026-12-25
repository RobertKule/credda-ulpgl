import React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getUsersAndTeam } from "./actions";
import UsersClient from "./UsersClient";

export const dynamic = "force-dynamic";

export default async function UsersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect(`/${locale}/login`);
  }

  if (session.user.role !== 'SUPERADMIN') {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <h2 className="text-2xl font-black text-rose-600 mb-4">Accès Refusé</h2>
        <p className="text-slate-600 dark:text-zinc-400 font-medium max-w-md">
          Vous n'avez pas l'autorisation requise pour accéder à cet espace. Veuillez contacter l'admin.
        </p>
      </div>
    );
  }

  // Fetch real users and team members from DB (with auto-seeding)
  const { users, members } = await getUsersAndTeam();

  // Map database structures to serializable UI structures
  const mappedUsers = users.map(u => ({
    id: u.id,
    name: u.name || "Utilisateur sans nom",
    email: u.email,
    role: u.role as 'SUPERADMIN' | 'ADMIN' | 'EDITOR' | 'USER',
    status: (u.status === 'APPROVED' ? 'ACTIVE' : u.status === 'REJECTED' ? 'SUSPENDED' : 'PENDING') as 'ACTIVE' | 'SUSPENDED' | 'PENDING',
    createdAt: u.createdAt.toISOString(),
    phone: u.phone,
    organization: u.organization,
    bio: u.bio,
    requestedRole: u.requestedRole
  }));

  const mappedMembers = members.map(m => {
    // Find translations
    const frTr = m.translations.find(t => t.language === 'fr');
    const enTr = m.translations.find(t => t.language === 'en');
    const swTr = m.translations.find(t => t.language === 'sw');

    return {
      id: m.id,
      name: m.name,
      email: m.email || undefined,
      imageUrl: m.image || undefined,
      order: m.order,
      slug: m.slug,
      titleFr: frTr?.role || "",
      titleEn: enTr?.role || "",
      titleSw: swTr?.role || "",
      bioFr: frTr?.bio || "",
      bioEn: enTr?.bio || "",
      bioSw: swTr?.bio || "",
      educationFr: frTr?.education || "",
      educationEn: enTr?.education || "",
      educationSw: swTr?.education || "",
      expertiseFr: frTr?.expertise || "",
      expertiseEn: enTr?.expertise || "",
      expertiseSw: swTr?.expertise || "",
      facebook: m.facebook || undefined,
      linkedin: m.linkedin || undefined,
      twitter: m.twitter || undefined,
      whatsapp: m.whatsapp || undefined,
      youtube: m.youtube || undefined,
      website: m.website || undefined,
      tiktok: m.tiktok || undefined,
    };
  });

  return (
    <div className="w-full h-full flex flex-col space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <span>Gestion Utilisateurs & Équipe</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400 mt-1">
            Gérez les comptes administratifs et configurez l'annuaire public des chercheurs du CREDDA.
          </p>
        </div>
      </div>

      <UsersClient 
        locale={locale} 
        initialUsers={mappedUsers} 
        initialMembers={mappedMembers} 
        userRole={session.user.role}
      />
    </div>
  );
}
