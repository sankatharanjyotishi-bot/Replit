import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { users } from "./users";

export const userKundlis = pgTable("user_kundlis", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  dob: text("dob").notNull(),
  birthTime: text("birth_time").notNull(),
  birthPlace: text("birth_place").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertKundliSchema = createInsertSchema(userKundlis).omit({ id: true, createdAt: true });
export type UserKundli = typeof userKundlis.$inferSelect;
export type InsertKundli = z.infer<typeof insertKundliSchema>;
