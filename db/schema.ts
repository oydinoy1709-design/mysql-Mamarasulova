import { integer, pgTable, timestamp, varchar } from "drizzle-orm/pg-core";

export const names = pgTable("names", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: varchar({ length: 100 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
