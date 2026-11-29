import { getDatabase } from "@netlify/database";
import { drizzle } from "drizzle-orm/netlify-db";

function createDb() {
  return drizzle({ client: getDatabase() });
}

let database: ReturnType<typeof createDb> | undefined;

export function getDb() {
  return database ??= createDb();
}
