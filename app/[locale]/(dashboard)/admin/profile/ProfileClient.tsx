"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "react-hot-toast";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Eye, EyeOff } from "lucide-react";
import { updateUserProfile, updateUserPassword, uploadUserProfileImage } from "@/services/user-actions";

const profileSchema = z.object({
  name: z.string().min(2, "Indiquez votre nom."),
  phone: z.string().optional(),
  bio: z.string().optional(),
});
const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Indiquez votre mot de passe actuel."),
    newPassword: z.string().min(8, "8 caractères au minimum."),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Les deux mots de passe sont différents.",
    path: ["confirmPassword"],
  });

interface ProfileClientProps {
  user: {
    id: string;
    name: string | null;
    email: string;
    phone: string | null;
    bio: string | null;
    role: string;
    image: string | null;
    createdAt: Date;
  };
  locale: string;
}

const ROLES: Record<string, string> = {
  SUPERADMIN: "Super-administrateur",
  ADMIN: "Administrateur",
  EDITOR: "Rédacteur",
  USER: "Membre",
};
const LANGUAGES = [
  ["fr", "Français"],
  ["en", "English"],
  ["sw", "Kiswahili"],
];

const FIELD =
  "block w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-[15px] text-slate-900 focus:border-green-800 focus:outline-none focus:ring-2 focus:ring-green-800/30 disabled:bg-slate-100 disabled:text-slate-500 aria-invalid:border-red-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:disabled:bg-zinc-900";
const LABEL = "mb-1.5 block text-sm font-semibold text-slate-900 dark:text-zinc-100";
const PRIMARY =
  "rounded-md bg-green-800 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-800 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60";
const LINK = "text-sm font-semibold text-green-800 underline underline-offset-4 hover:no-underline dark:text-green-400";
const HINT = "text-sm text-slate-500 dark:text-zinc-400";

function Section({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-x-10 gap-y-5 border-t border-slate-200 py-9 md:grid-cols-[15rem_1fr] dark:border-zinc-800">
      <div>
        <h2 className="font-serif text-xl font-semibold text-slate-900 dark:text-white">{title}</h2>
        <p className={`mt-1.5 ${HINT}`}>{text}</p>
      </div>
      <div className="max-w-xl">{children}</div>
    </section>
  );
}

function Problem({ id, text }: { id: string; text?: string }) {
  return text ? <p id={id} role="alert" className="mt-1.5 text-sm text-red-700 dark:text-red-400">{text}</p> : null;
}

export default function ProfileClient({ user, locale }: ProfileClientProps) {
  const router = useRouter();
  const { update: updateSession } = useSession();
  const fileInput = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [visible, setVisible] = useState(false);

  const profile = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    values: { name: user.name ?? "", phone: user.phone ?? "", bio: user.bio ?? "" },
  });
  const password = useForm<z.infer<typeof passwordSchema>>({ resolver: zodResolver(passwordSchema) });

  const missing = [!user.image && "une photo", !user.phone && "un téléphone", !user.bio && "une présentation"].filter(Boolean);
  const since = new Intl.DateTimeFormat("fr", { month: "long", year: "numeric" }).format(new Date(user.createdAt));

  const saveProfile = profile.handleSubmit(async (values) => {
    const res = await updateUserProfile(user.id, values).catch(() => null);
    if (!res?.success) return void toast.error(res?.error || "Le site ne répond pas.");
    toast.success("Profil enregistré.");
    setEditing(false);
    router.refresh();
  });

  const savePassword = password.handleSubmit(async ({ currentPassword, newPassword }) => {
    const res = await updateUserPassword(user.id, { currentPassword, newPassword }).catch(() => null);
    if (!res?.success) return void toast.error(res?.error || "Le site ne répond pas.");
    toast.success("Mot de passe modifié.");
    password.reset({ currentPassword: "", newPassword: "", confirmPassword: "" });
  });

  const upload = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return void toast.error("Choisissez une image.");
    if (file.size > 5 * 1024 * 1024) return void toast.error("L’image dépasse 5 Mo.");
    setUploading(true);
    try {
      const data = new FormData();
      data.append("file", file);
      const res = await uploadUserProfileImage(data);
      if (!res.url) return void toast.error(res.error || "L’envoi a échoué.");
      const saved = await updateUserProfile(user.id, { image: res.url });
      if (!saved.success) return void toast.error(saved.error || "L’envoi a échoué.");
      await updateSession({ image: res.url });
      toast.success("Photo enregistrée.");
      router.refresh();
    } catch {
      toast.error("L’envoi a échoué.");
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  const passwordField = (name: "currentPassword" | "newPassword" | "confirmPassword", label: string, autoComplete: string) => {
    const error = password.formState.errors[name]?.message;
    return (
      <div>
        <label htmlFor={name} className={LABEL}>{label}</label>
        <input
          id={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          aria-invalid={!!error || undefined}
          aria-describedby={error ? `${name}-error` : undefined}
          className={FIELD}
          {...password.register(name)}
        />
        <Problem id={`${name}-error`} text={error} />
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-4xl">
      <header className="flex flex-col gap-6 pb-9 sm:flex-row sm:items-end">
        <div className="size-32 shrink-0 overflow-hidden rounded-md bg-slate-200 dark:bg-zinc-800">
          {user.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.image} alt="" className="size-full object-cover" />
          ) : (
            <span aria-hidden className="flex size-full items-center justify-center font-serif text-5xl text-slate-500">
              {(user.name || user.email)[0].toUpperCase()}
            </span>
          )}
        </div>
        <div className="min-w-0">
          <h1 className="font-serif text-3xl font-semibold text-slate-900 md:text-4xl dark:text-white">{user.name || "Mon profil"}</h1>
          <p className={`mt-2 break-all ${HINT}`}>{ROLES[user.role] ?? user.role} · {user.email} · compte créé en {since}</p>
          <button type="button" onClick={() => fileInput.current?.click()} disabled={uploading} className={`mt-3 ${LINK}`}>
            {uploading ? "Envoi de la photo…" : user.image ? "Changer la photo" : "Ajouter une photo"}
          </button>
          <input ref={fileInput} type="file" accept="image/*" hidden onChange={(e) => upload(e.target.files?.[0])} />
        </div>
      </header>

      <Section title="Identité" text={missing.length ? `Il manque encore ${missing.join(", ")}.` : "Votre profil est complet."}>
        {editing ? (
          <form onSubmit={saveProfile} noValidate className="space-y-5">
            <div>
              <label htmlFor="name" className={LABEL}>Nom complet</label>
              <input id="name" autoComplete="name" aria-invalid={!!profile.formState.errors.name || undefined} className={FIELD} {...profile.register("name")} />
              <Problem id="name-error" text={profile.formState.errors.name?.message} />
            </div>
            <div>
              <label htmlFor="email" className={LABEL}>Adresse e-mail</label>
              <input id="email" value={user.email} disabled className={FIELD} />
              <p className={`mt-1.5 ${HINT}`}>C’est votre identifiant de connexion : il ne se change pas ici.</p>
            </div>
            <div>
              <label htmlFor="phone" className={LABEL}>Téléphone</label>
              <input id="phone" type="tel" autoComplete="tel" className={FIELD} {...profile.register("phone")} />
            </div>
            <div>
              <label htmlFor="bio" className={LABEL}>Présentation</label>
              <textarea id="bio" rows={6} className={FIELD} {...profile.register("bio")} />
              <p className={`mt-1.5 ${HINT}`}>Markdown accepté : **gras**, *italique*, listes avec un tiret.</p>
            </div>
            <div className="flex items-center gap-5">
              <button type="submit" disabled={profile.formState.isSubmitting} className={PRIMARY}>
                {profile.formState.isSubmitting ? "Enregistrement…" : "Enregistrer"}
              </button>
              <button type="button" onClick={() => { profile.reset(); setEditing(false); }} className={LINK}>Annuler</button>
            </div>
          </form>
        ) : (
          <>
            <dl className="space-y-5">
              <div>
                <dt className={HINT}>Téléphone</dt>
                <dd className="mt-0.5 text-slate-900 dark:text-zinc-100">{user.phone || "Non renseigné"}</dd>
              </div>
              <div>
                <dt className={HINT}>Présentation</dt>
                <dd className="mt-0.5 space-y-3 text-slate-900 [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5 dark:text-zinc-100">
                  {user.bio ? <ReactMarkdown remarkPlugins={[remarkGfm]}>{user.bio}</ReactMarkdown> : "Non renseignée"}
                </dd>
              </div>
            </dl>
            <button type="button" onClick={() => setEditing(true)} className={`mt-6 ${LINK}`}>Modifier mes informations</button>
          </>
        )}
      </Section>

      <Section title="Mot de passe" text="8 caractères au minimum. Ne le communiquez à personne : le CREDDA ne vous le demandera jamais.">
        <form onSubmit={savePassword} noValidate className="space-y-5">
          {passwordField("currentPassword", "Mot de passe actuel", "current-password")}
          {passwordField("newPassword", "Nouveau mot de passe", "new-password")}
          {passwordField("confirmPassword", "Le nouveau, encore une fois", "new-password")}
          <div className="flex flex-wrap items-center gap-5">
            <button type="submit" disabled={password.formState.isSubmitting} className={PRIMARY}>
              {password.formState.isSubmitting ? "Enregistrement…" : "Changer le mot de passe"}
            </button>
            <button type="button" onClick={() => setVisible(!visible)} aria-pressed={visible} className="flex items-center gap-2 text-sm text-slate-600 dark:text-zinc-400">
              {visible ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}
              {visible ? "Masquer" : "Afficher"}
            </button>
          </div>
        </form>
      </Section>

      <Section title="Langue" text="La langue du site pour cette visite.">
        <div className="flex flex-wrap gap-6">
          {LANGUAGES.map(([code, label]) => (
            <button
              key={code}
              type="button"
              lang={code}
              aria-current={locale === code || undefined}
              onClick={() => router.push(`/${code}/admin/profile`)}
              className={`border-b-2 pb-1 text-[15px] font-semibold ${locale === code ? "border-green-800 text-slate-900 dark:border-green-400 dark:text-white" : "border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </Section>
    </div>
  );
}
