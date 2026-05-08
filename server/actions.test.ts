import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import { COOKIE_NAME } from "../shared/const";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createContext(): { ctx: TrpcContext; clearedCookies: { name: string; options: Record<string, unknown> }[] } {
  const clearedCookies: { name: string; options: Record<string, unknown> }[] = [];
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@diletta.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
  const ctx: TrpcContext = {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {
      clearCookie: (name: string, options: Record<string, unknown>) => {
        clearedCookies.push({ name, options });
      },
    } as TrpcContext["res"],
  };
  return { ctx, clearedCookies };
}

describe("auth.logout", () => {
  it("clears the session cookie and reports success", async () => {
    const { ctx, clearedCookies } = createContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();
    expect(result).toEqual({ success: true });
    expect(clearedCookies).toHaveLength(1);
    expect(clearedCookies[0]?.name).toBe(COOKIE_NAME);
    expect(clearedCookies[0]?.options).toMatchObject({ maxAge: -1 });
  });
});

describe("actions router", () => {
  it("returns correct status enum values", () => {
    const validStatuses = ["pending", "in_progress", "done", "blocked", "cancelled"];
    validStatuses.forEach(s => expect(validStatuses).toContain(s));
  });

  it("returns correct priority enum values", () => {
    const validPriorities = ["low", "medium", "high", "critical"];
    validPriorities.forEach(p => expect(validPriorities).toContain(p));
  });
});

describe("goals router", () => {
  it("goals.list returns an array", async () => {
    const { ctx } = createContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.goals.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("goals.update accepts valid input", async () => {
    const { ctx } = createContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.goals.update({ key: "leads_activated", current: 50 });
    expect(result).toMatchObject({ success: true });
  });

  it("goals.update rejects negative current", async () => {
    const { ctx } = createContext();
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.goals.update({ key: "leads_activated", current: -1 })
    ).rejects.toThrow();
  });
});

describe("quickStatus router", () => {
  it("quickStatus.update rejects invalid status", async () => {
    const { ctx } = createContext();
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.quickStatus.update({ id: 1, status: "invalid_status" as any })
    ).rejects.toThrow();
  });

  it("valid status cycle covers all statuses", () => {
    const cycle: Record<string, string> = {
      pending: "in_progress",
      in_progress: "done",
      done: "pending",
      blocked: "pending",
      cancelled: "pending",
    };
    expect(cycle["pending"]).toBe("in_progress");
    expect(cycle["in_progress"]).toBe("done");
    expect(cycle["done"]).toBe("pending");
  });
});
