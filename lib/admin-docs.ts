import { readFile } from "fs/promises";
import path from "path";

/** Le guide et la documentation sont des fichiers Markdown dans `docs/`. */

type Role = "USER" | "EDITOR" | "ADMIN" | "SUPERADMIN";
const ALL: Role[] = ["USER", "EDITOR", "ADMIN", "SUPERADMIN"];
const EDITORS: Role[] = ["EDITOR", "ADMIN", "SUPERADMIN"];
const ADMINS: Role[] = ["ADMIN", "SUPERADMIN"];

const GUIDE: [string, Role[]][] = [
  ["demarrer", ALL],
  ["publications", EDITORS],
  ["clinique", EDITORS],
  ["annonces", EDITORS],
  ["galerie", EDITORS],
  ["messages", ADMINS],
  ["equipe", ADMINS],
  ["comptes", ["SUPERADMIN"]],
  ["profil", ALL],
];
const PROJECT = ["presentation", "technique", "donnees", "installation", "limites"];

export interface DocSection {
  id: string;
  title: string;
  body: string;
}

async function read(folder: string, name: string): Promise<DocSection> {
  const text = await readFile(path.join(process.cwd(), "docs", folder, `${name}.md`), "utf8");
  const title = text.match(/^## (.+)$/m)?.[1].trim() ?? name;
  return { id: name, title, body: text.replace(/^## .+$/m, "").trim() };
}

export const getGuide = (role: string) =>
  Promise.all(GUIDE.filter(([, roles]) => roles.includes(role as Role)).map(([name]) => read("guide", name)));

export const getProjectDocs = () => Promise.all(PROJECT.map((name) => read("projet", name)));
