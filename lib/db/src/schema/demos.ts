import { pgTable, serial, text, date, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const demoStatusEnum = pgEnum("demo_status", [
  "dispatched",
  "with_client",
  "return_initiated",
  "received_back",
]);

export const demosTable = pgTable("demos", {
  id: serial("id").primaryKey(),
  clientName: text("client_name").notNull(),
  contactPerson: text("contact_person").notNull(),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone").notNull(),
  address: text("address"),
  chairModel: text("chair_model").notNull(),
  chairId: text("chair_id").notNull(),
  dispatchDate: date("dispatch_date").notNull(),
  expectedReturnDate: date("expected_return_date").notNull(),
  actualReturnDate: date("actual_return_date"),
  status: demoStatusEnum("status").notNull().default("dispatched"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertDemoSchema = createInsertSchema(demosTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertDemo = z.infer<typeof insertDemoSchema>;
export type Demo = typeof demosTable.$inferSelect;
