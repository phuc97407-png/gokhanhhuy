import { neon } from "@neondatabase/serverless";

export function getNeonClient() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("Thieu DATABASE_URL trong bien moi truong");
  }

  return neon(databaseUrl);
}
