// Config de ESLint (flat config, ESLint 9) dos apps Next. Cada app tem um eslint.config.mjs de uma linha:
//   export { default } from "@repo/eslint-config/next";
// e declara `eslint` nas próprias devDependencies (pnpm estrito: o binário precisa estar no app).
// O eslint-config-next 15 ainda é config "legada": entra pelo FlatCompat. Ao migrar para o Next 16, troque
// pelos imports diretos de `eslint-config-next/core-web-vitals` e `/typescript` (modelo da skill monorepo-setup).
import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({ baseDirectory: process.cwd() });

export default [
  { ignores: [".next/**", "out/**", "dist/**", "next-env.d.ts", "src/generated/**"] },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
];
