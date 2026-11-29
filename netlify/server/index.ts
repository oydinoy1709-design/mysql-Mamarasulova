import type { Config } from "@netlify/server";
import { desc } from "drizzle-orm";
import { getDb } from "../../db/index.ts";
import { names } from "../../db/schema.ts";

export const config: Config = { path: "/api/names" };

function json(data: unknown, status = 200, headers: Record<string, string> = {}) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

export default async function handleRequest(request: Request) {
  if (new URL(request.url).pathname !== config.path) {
    return json({ error: "Not found" }, 404);
  }

  try {
    if (request.method === "GET") {
      const rows = await getDb().select().from(names).orderBy(desc(names.id));
      return json(rows);
    }

    if (request.method === "POST") {
      const contentType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
      if (contentType !== "application/json") {
        return json({ error: "Expected application/json" }, 415);
      }

      const body = await request.json().catch(() => null);
      const name = typeof body?.name === "string" ? body.name.trim() : "";
      if (!name || name.length > 100 || name.includes("\u0000")) {
        return json({ error: "Enter a name between 1 and 100 characters" }, 400);
      }

      const [saved] = await getDb().insert(names).values({ name }).returning();
      return json(saved, 201);
    }

    return json({ error: "Method not allowed" }, 405, { Allow: "GET, POST" });
  } catch {
    console.error("Names database request failed");
    return json({ error: "Names are temporarily unavailable" }, 503);
  }
}
