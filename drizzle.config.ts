/**
 * Drizzle Kit configuration.
 *
 * This file previously existed as drizzle.config.json with a hardcoded
 * `postgres:postgres@127.0.0.1:5432/app_db` credential. JSON configs cannot
 * interpolate environment variables, so the credentials were committed in the
 * clear and could not be pointed at anything but a local default — which also
 * made `drizzle-kit push` silently target the wrong database in CI.
 *
 * A TypeScript config is loaded and evaluated by drizzle-kit, so the URL is
 * resolved at runtime. DATABASE_URL is the same variable src/db/index.ts reads,
 * so there is one source of truth for the connection string.
 */
import type { Config } from "drizzle-kit";

export default {
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
} satisfies Config;
