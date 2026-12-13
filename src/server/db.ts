import { neon } from "@neondatabase/serverless";

/** One lazily created Neon client (HTTP driver: no connection pool to manage in serverless). */
let client: ReturnType<typeof neon> | null = null;

export function sql() {
  if (!client) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set");
    client = neon(url);
  }
  return client;
}
