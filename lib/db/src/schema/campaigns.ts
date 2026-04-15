import {
  pgTable,
  text,
  serial,
  timestamp,
  numeric,
  integer,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const campaignsTable = pgTable("campaigns", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  productName: text("product_name").notNull(),
  productDescription: text("product_description").notNull(),
  productImageUrl: text("product_image_url"),
  totalBudget: numeric("total_budget", { precision: 12, scale: 2 }).notNull().default("0"),
  spentBudget: numeric("spent_budget", { precision: 12, scale: 2 }).notNull().default("0"),
  dailyBudget: numeric("daily_budget", { precision: 12, scale: 2 }).notNull().default("0"),
  targetAudience: text("target_audience").notNull(),
  platforms: text("platforms").array().notNull().default([]),
  status: text("status").notNull().default("draft"),
  roas: numeric("roas", { precision: 8, scale: 2 }),
  impressions: integer("impressions").notNull().default(0),
  clicks: integer("clicks").notNull().default(0),
  conversions: integer("conversions").notNull().default(0),
  revenue: numeric("revenue", { precision: 12, scale: 2 }).notNull().default("0"),
  ctr: numeric("ctr", { precision: 6, scale: 4 }),
  cpc: numeric("cpc", { precision: 8, scale: 2 }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertCampaignSchema = createInsertSchema(campaignsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertCampaign = z.infer<typeof insertCampaignSchema>;
export type Campaign = typeof campaignsTable.$inferSelect;
