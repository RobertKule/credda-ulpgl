import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Dossiers générés ou archives hors périmètre de la CI.
    "coverage/**",
    "_interne/**",
  ]),
  {
    rules: {
      // Le contenu éditorial est en français : les apostrophes sont partout
      // dans le texte JSX. On garde l'interdiction des guillemets, `>` et `}`
      // bruts, qui peuvent réellement casser le JSX.
      "react/no-unescaped-entities": ["error", { forbid: ['"', ">", "}"] }],
      // Dette de typage historique de la couche API/services : à résorber
      // progressivement, sans bloquer la CI.
      "@typescript-eslint/no-explicit-any": "warn",
      // Règles React Hooks v6, plus strictes que les motifs déjà en place.
      // Conservées en avertissement pour un assainissement progressif.
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/immutability": "warn",
      "react-hooks/static-components": "warn",
      "react-hooks/error-boundaries": "warn",
    },
  },
]);

export default eslintConfig;
