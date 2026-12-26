## Installation et mise en ligne

### Sur un ordinateur
```bash
npm install
npm run dev
```
Il faut un fichier `.env` local. La liste des variables est dans `.env.example` ; les valeurs ne doivent jamais être envoyées sur Git ni copiées dans cette documentation.

### Vérifier avant de mettre en ligne
```bash
npm test
npm run build
```

### Variables à régler chez l'hébergeur
| Variable | Rôle |
|---|---|
| `NEXTAUTH_SECRET`, `NEXTAUTH_URL` | connexion et liens envoyés par e-mail |
| `DATABASE_URL`, `DIRECT_URL` | base de données |
| `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | fichiers |
| `BREVO_SMTP_USER`, `BREVO_SMTP_KEY`, `BREVO_FROM_EMAIL` | e-mails |
