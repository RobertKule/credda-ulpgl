## Technique

| Domaine | Choix |
|---|---|
| Cadre | Next.js 16 (App Router), React 19, TypeScript |
| Base de données | PostgreSQL (Neon) avec Prisma |
| Connexion | NextAuth 4, session de 8 heures |
| Langues | next-intl : français, anglais, swahili |
| Style | Tailwind CSS 4, polices Lora et Inter |
| Fichiers | Supabase Storage (seau `credda-media`) |
| E-mails | Brevo (SMTP) |
| Tests | Vitest et Playwright |

### Dossiers
| Dossier | Contenu |
|---|---|
| `app/[locale]/(public)` | pages du site |
| `app/[locale]/(dashboard)` | administration |
| `app/api` | adresses appelées par les pages |
| `components` | éléments d'interface |
| `services` et `lib` | règles métier et outils |
| `messages` | textes traduits |
| `prisma` | schéma et migrations |
| `docs` | ce guide et cette documentation |
