import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import * as schema from "./schema";

/**
 * Lazily-constructed Drizzle client over Neon's serverless HTTP driver
 * (works on Vercel/edge). Returns a real DB only when DATABASE_URL is set.
 */
let db: NeonHttpDatabase<typeof schema> | null = null;

export function getDb(): NeonHttpDatabase<typeof schema> {
  if (db) return db;
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("Database is not configured: set DATABASE_URL to enable submissions.");
  }
  db = drizzle(neon(url), { schema });
  return db;
}
