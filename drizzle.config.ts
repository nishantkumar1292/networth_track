import { defineConfig } from "drizzle-kit";

/**
 * Drizzle Kit config for generating/applying migrations.
 *   npm run db:generate   # create SQL from lib/db/schema.ts
 *   npm run db:migrate    # apply migrations to DATABASE_URL
 */
export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});
