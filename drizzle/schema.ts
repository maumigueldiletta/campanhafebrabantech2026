import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Campaign Actions / Tasks
export const actions = mysqlTable("actions", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  month: varchar("month", { length: 50 }).notNull(),
  startDate: varchar("startDate", { length: 50 }).notNull(),
  endDate: varchar("endDate", { length: 50 }),
  channel: varchar("channel", { length: 100 }).notNull(),
  status: mysqlEnum("status", ["pending", "in_progress", "done", "blocked", "cancelled"])
    .default("pending")
    .notNull(),
  priority: mysqlEnum("priority", ["low", "medium", "high", "critical"])
    .default("medium")
    .notNull(),
  assignee: varchar("assignee", { length: 100 }),
  metrics: text("metrics"),
  notes: text("notes"),
  meetingNotes: text("meetingNotes"),
  sortOrder: int("sortOrder").default(0),
  isArchived: boolean("isArchived").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Action = typeof actions.$inferSelect;
export type InsertAction = typeof actions.$inferInsert;

// Comments on actions
export const actionComments = mysqlTable("action_comments", {
  id: int("id").autoincrement().primaryKey(),
  actionId: int("actionId").notNull(),
  authorName: varchar("authorName", { length: 100 }).notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ActionComment = typeof actionComments.$inferSelect;
export type InsertActionComment = typeof actionComments.$inferInsert;

// Activity log
export const activityLog = mysqlTable("activity_log", {
  id: int("id").autoincrement().primaryKey(),
  actionId: int("actionId"),
  actorName: varchar("actorName", { length: 100 }).notNull(),
  eventType: varchar("eventType", { length: 100 }).notNull(),
  description: text("description").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ActivityLog = typeof activityLog.$inferSelect;

// Campaign Goals / Metas da campanha
export const campaignGoals = mysqlTable("campaign_goals", {
  id: int("id").autoincrement().primaryKey(),
  key: varchar("key", { length: 100 }).notNull().unique(),
  label: varchar("label", { length: 200 }).notNull(),
  target: int("target").notNull(),
  current: int("current").default(0).notNull(),
  unit: varchar("unit", { length: 50 }).default("").notNull(),
  icon: varchar("icon", { length: 50 }).default("target").notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CampaignGoal = typeof campaignGoals.$inferSelect;
export type InsertCampaignGoal = typeof campaignGoals.$inferInsert;

// Anotações da FebrabanTech
export const fairNotes = mysqlTable("fair_notes", {
  id: int("id").autoincrement().primaryKey(),
  content: text("content").notNull(),
  category: varchar("category", { length: 64 }).default("geral").notNull(),
  authorName: varchar("authorName", { length: 128 }).default("Você").notNull(),
  pinned: boolean("pinned").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type FairNote = typeof fairNotes.$inferSelect;
export type InsertFairNote = typeof fairNotes.$inferInsert;

// Dependências entre ações
export const actionDependencies = mysqlTable("action_dependencies", {
  id: int("id").autoincrement().primaryKey(),
  actionId: int("actionId").notNull(),       // ação que depende
  dependsOnId: int("dependsOnId").notNull(), // ação que precisa ser concluída antes
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ActionDependency = typeof actionDependencies.$inferSelect;
export type InsertActionDependency = typeof actionDependencies.$inferInsert;

// Pipeline de Leads FebrabanTech
export const leads = mysqlTable("leads", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  company: varchar("company", { length: 200 }).notNull(),
  role: varchar("role", { length: 150 }),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 50 }),
  interest: mysqlEnum("interest", ["coreflow", "lia", "both", "undefined"]).default("undefined").notNull(),
  temperature: mysqlEnum("temperature", ["hot", "warm", "cold"]).default("warm").notNull(),
  status: mysqlEnum("status", ["new", "contacted", "demo_scheduled", "proposal", "closed_won", "closed_lost"]).default("new").notNull(),
  nextAction: text("nextAction"),
  notes: text("notes"),
  capturedAt: varchar("capturedAt", { length: 50 }), // data de captura (ex: "24 Ago")
  capturedBy: varchar("capturedBy", { length: 100 }).default("Você"),
  isArchived: boolean("isArchived").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Lead = typeof leads.$inferSelect;
export type InsertLead = typeof leads.$inferInsert;

// Configurações da plataforma (para senha do modo leitura, etc.)
export const platformSettings = mysqlTable("platform_settings", {
  id: int("id").autoincrement().primaryKey(),
  key: varchar("key", { length: 100 }).notNull().unique(),
  value: text("value").notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PlatformSetting = typeof platformSettings.$inferSelect;
