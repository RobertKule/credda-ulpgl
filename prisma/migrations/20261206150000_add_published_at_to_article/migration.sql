-- Date de publication editoriale, modifiable depuis l'administration.
-- Migration strictement additive : colonne nullable, aucune donnee existante
-- n'est modifiee ni supprimee. Les articles deja en base gardent "createdAt"
-- comme date affichee tant que "publishedAt" n'est pas renseignee.
ALTER TABLE "Article" ADD COLUMN IF NOT EXISTS "publishedAt" TIMESTAMP(3);
