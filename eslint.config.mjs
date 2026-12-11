import { defineConfig, globalIgnores } from "eslint/config";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import tseslint from "@typescript-eslint/eslint-plugin";

const migrationWarnings = new Set([
  "@typescript-eslint/no-explicit-any",
  "react/no-unescaped-entities",
  "react-hooks/purity",
  "react-hooks/set-state-in-effect",
  "@typescript-eslint/no-require-imports",
  "react-hooks/exhaustive-deps",
  "@next/next/no-html-link-for-pages",
  "react-hooks/immutability",
  "@next/next/no-img-element",
  "@typescript-eslint/ban-ts-comment",
  "prefer-const",
  "@next/next/no-location-assign-relative-destination",
  "react-hooks/refs",
]);

const migrationBaseline = nextCoreWebVitals.map((config) => {
  const rules = { ...config.rules };
  for (const rule of Object.keys(rules)) {
    if (migrationWarnings.has(rule)) rules[rule] = "warn";
  }
  return { ...config, rules };
});

export default defineConfig([
  ...migrationBaseline,
  {
    // eslint-config-next 16 no longer ships any @typescript-eslint rules, so
    // listing "@typescript-eslint/no-unused-vars" in migrationWarnings above was
    // inert — the rule was not merely downgraded to a warning, it was not
    // running at all, and unused imports accumulated invisibly. CodeQL's
    // js/unused-local-variable (46 open alerts across the three TS repos) was
    // reporting exactly what this was supposed to catch.
    //
    // The plugin was only present as a transitive dependency; it is now a real
    // devDependency so the config cannot break when a parent drops it.
    plugins: { "@typescript-eslint": tseslint },
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          // An underscore prefix is the accepted "deliberately unused" marker;
          // rest siblings catch `const { type: _ignored, ...rest } = payload`,
          // which is a real pattern in the device command route.
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
          ignoreRestSiblings: true,
        },
      ],
    },
  },
  globalIgnores([".next/**", "out/**", "dist/**", "build/**", "next-env.d.ts"]),
]);
