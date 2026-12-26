## Données et droits

### Principales tables
- **User** : comptes, rôle (`SUPERADMIN`, `ADMIN`, `EDITOR`, `USER`) et statut (`PENDING`, `APPROVED`, `REJECTED`).
- **Article** et **ArticleTranslation** : publications, une ligne par langue.
- **Category** et **CategoryTranslation** : catégories.
- **Member** et **MemberTranslation** : équipe.
- **GalleryImage**, ses fichiers et traductions : médiathèque.
- **ClinicalCase** et **Beneficiary** : dossiers de la clinique.
- **ContactMessage** : messages reçus.

Le schéma complet est dans `prisma/schema.prisma`.

### Qui peut faire quoi
Chaque action d'administration vérifie le rôle côté serveur (`lib/authz.ts`) : cacher un bouton ne suffit pas. Seul un super-administrateur peut créer, modifier ou supprimer un super-administrateur.
