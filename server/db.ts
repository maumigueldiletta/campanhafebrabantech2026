import { eq, desc, asc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, actions, actionComments, activityLog, campaignGoals, fairNotes, InsertAction, InsertActionComment, InsertCampaignGoal, InsertFairNote } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ─── Actions ────────────────────────────────────────────────────────────────

export async function getAllActions() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(actions).where(eq(actions.isArchived, false)).orderBy(actions.sortOrder, actions.id);
}

export async function getActionById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(actions).where(eq(actions.id, id)).limit(1);
  return result[0];
}

export async function createAction(data: InsertAction) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.insert(actions).values(data);
}

export async function updateAction(id: number, data: Partial<InsertAction>) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(actions).set(data).where(eq(actions.id, id));
}

export async function deleteAction(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(actions).set({ isArchived: true }).where(eq(actions.id, id));
}

// ─── Comments ───────────────────────────────────────────────────────────────

export async function getCommentsByActionId(actionId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(actionComments).where(eq(actionComments.actionId, actionId)).orderBy(actionComments.createdAt);
}

export async function createComment(data: InsertActionComment) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.insert(actionComments).values(data);
}

// ─── Activity Log ────────────────────────────────────────────────────────────

export async function getRecentActivity(limit = 20) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(activityLog).orderBy(desc(activityLog.createdAt)).limit(limit);
}

export async function logActivity(data: { actionId?: number; actorName: string; eventType: string; description: string }) {
  const db = await getDb();
  if (!db) return;
  await db.insert(activityLog).values(data);
}

// ─── Campaign Goals ──────────────────────────────────────────────────────────

const DEFAULT_GOALS: InsertCampaignGoal[] = [
  { key: "leads_activated",   label: "Leads Ativados da Base Diletta", target: 2000, current: 0, unit: "leads",    icon: "users" },
  { key: "demos_scheduled",   label: "Demos Pré-Agendadas",           target: 150,  current: 0, unit: "demos",    icon: "calendar" },
  { key: "stand_visits",      label: "Visitas ao Estande",            target: 1000, current: 0, unit: "visitas",  icon: "map-pin" },
  { key: "new_leads",         label: "Novos Leads Gerados",           target: 400,  current: 0, unit: "leads",    icon: "user-plus" },
  { key: "meetings_post_fair",label: "Reuniões Pós-Feira",            target: 150,  current: 0, unit: "reuniões", icon: "handshake" },
  { key: "email_open_rate",   label: "Taxa de Abertura de Email",     target: 25,   current: 0, unit: "%",        icon: "mail" },
];

export async function getAllGoals() {
  const db = await getDb();
  if (!db) return DEFAULT_GOALS.map((g, i) => ({ ...g, id: i + 1, updatedAt: new Date() }));
  const rows = await db.select().from(campaignGoals);
  if (rows.length === 0) {
    // seed defaults
    await db.insert(campaignGoals).values(DEFAULT_GOALS);
    return db.select().from(campaignGoals);
  }
  return rows;
}

export async function updateGoal(key: string, current: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(campaignGoals).set({ current }).where(eq(campaignGoals.key, key));
}

// Fair Notes
export async function getAllFairNotes() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(fairNotes).orderBy(desc(fairNotes.pinned), desc(fairNotes.createdAt));
}

export async function createFairNote(data: Omit<InsertFairNote, "id" | "createdAt" | "updatedAt">) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.insert(fairNotes).values(data);
}

export async function updateFairNote(id: number, content: string) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(fairNotes).set({ content }).where(eq(fairNotes.id, id));
}

export async function deleteFairNote(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(fairNotes).where(eq(fairNotes.id, id));
}

export async function toggleFairNotePin(id: number, pinned: boolean) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(fairNotes).set({ pinned }).where(eq(fairNotes.id, id));
}
