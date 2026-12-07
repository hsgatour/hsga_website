import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

let client: NeonQueryFunction<false, false> | undefined;

/** The Neon database. Created on first use so builds without a database still work. */
export function db() {
  if (!client) {
    const url = process.env.DATABASE_URL ?? process.env.STORAGE_URL;
    if (!url) throw new Error("DATABASE_URL is not set");
    client = neon(url);
  }
  return client;
}
