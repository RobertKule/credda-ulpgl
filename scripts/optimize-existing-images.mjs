// scripts/optimize-existing-images.mjs
// Allège les images de couverture DEJA en ligne (Article.mainImage).
//
//   node scripts/optimize-existing-images.mjs           -> SIMULATION (n'ecrit rien)
//   node scripts/optimize-existing-images.mjs --apply   -> cree les versions allegees
//
// Securite :
//  - les fichiers d'origine ne sont JAMAIS supprimes ni modifies (ils restent dans Supabase) ;
//  - seule la colonne mainImage est repointee vers la nouvelle version ;
//  - pour revenir en arriere, le script ecrit un fichier de correspondance
//    (ancienne URL -> nouvelle URL) dans scripts/optimize-report.json.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const root = process.cwd();

// Chargement minimal de .env (sans dependance dotenv)
for (const line of fs.readFileSync(path.join(root, ".env"), "utf8").split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && !line.startsWith("#")) process.env[m[1]] = m[2].replace(/^"|"$/g, "");
}

const sharp = require("sharp");
const { PrismaClient } = require("@prisma/client");
const { createClient } = require("@supabase/supabase-js");

const APPLY = process.argv.includes("--apply");
const MIN_BYTES = 300 * 1024; // on ne touche pas aux images deja legeres
const BUCKET = "credda-media";

const prisma = new PrismaClient();
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } }
);

const kb = (n) => `${Math.round(n / 1024)} Ko`;
const report = [];

const articles = await prisma.article.findMany({
  where: { mainImage: { not: null } },
  select: { id: true, slug: true, mainImage: true },
});

console.log(`${APPLY ? "APPLICATION" : "SIMULATION"} - ${articles.length} articles avec image\n`);

for (const a of articles) {
  const url = a.mainImage;
  try {
    if (!url.includes(`/${BUCKET}/`) || /\.svg($|\?)/i.test(url)) {
      console.log(`- ignore (hors bucket / svg) : ${a.slug.slice(0, 50)}`);
      continue;
    }
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const input = Buffer.from(await res.arrayBuffer());

    if (input.length <= MIN_BYTES) {
      console.log(`- deja leger (${kb(input.length)}) : ${a.slug.slice(0, 50)}`);
      continue;
    }

    const output = await sharp(input)
      .rotate()
      .resize({ width: 1920, height: 1920, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();

    if (output.length >= input.length) {
      console.log(`- pas de gain : ${a.slug.slice(0, 50)}`);
      continue;
    }

    console.log(`* ${kb(input.length)} -> ${kb(output.length)} : ${a.slug.slice(0, 50)}`);
    if (!APPLY) continue;

    const original = decodeURIComponent(url.split(`/${BUCKET}/`)[1].split("?")[0]);
    const newPath = original.replace(/\.[^./]+$/, "") + "-opt.webp";

    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(newPath, output, { contentType: "image/webp", upsert: true });
    if (error) throw error;

    const newUrl = supabase.storage.from(BUCKET).getPublicUrl(newPath).data.publicUrl;
    await prisma.article.update({ where: { id: a.id }, data: { mainImage: newUrl } });
    report.push({ id: a.id, slug: a.slug, old: url, new: newUrl });
  } catch (e) {
    console.log(`! echec ${a.slug.slice(0, 50)} : ${e.message}`);
  }
}

if (APPLY && report.length) {
  fs.writeFileSync(path.join(root, "scripts", "optimize-report.json"), JSON.stringify(report, null, 2));
  console.log(`\n${report.length} images repointees. Correspondances : scripts/optimize-report.json`);
}
if (!APPLY) console.log("\nSimulation terminee. Relancez avec --apply pour appliquer.");
await prisma.$disconnect();
