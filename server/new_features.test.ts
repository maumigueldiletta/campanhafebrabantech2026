import { describe, it, expect, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";

// ─── Mock DB helpers ──────────────────────────────────────────────────────────
vi.mock("./db", async (importOriginal) => {
  const original = await importOriginal<typeof import("./db")>();
  return {
    ...original,
    getAllLeads: vi.fn().mockResolvedValue([]),
    getLeadById: vi.fn().mockResolvedValue(null),
    createLead: vi.fn().mockResolvedValue({ id: 1 }),
    updateLead: vi.fn().mockResolvedValue({ id: 1 }),
    deleteLead: vi.fn().mockResolvedValue({ id: 1 }),
    getAllDependencies: vi.fn().mockResolvedValue([]),
    getDependenciesForAction: vi.fn().mockResolvedValue([]),
    getDependentsOfAction: vi.fn().mockResolvedValue([]),
    addActionDependency: vi.fn().mockResolvedValue({ id: 1 }),
    removeActionDependency: vi.fn().mockResolvedValue({ id: 1 }),
    getSetting: vi.fn().mockResolvedValue(null),
    setSetting: vi.fn().mockResolvedValue(undefined),
    getAllActions: vi.fn().mockResolvedValue([]),
    logActivity: vi.fn().mockResolvedValue(undefined),
  };
});

function createCtx(user?: { id: number; name: string; email: string; role: string }) {
  return {
    req: {} as any,
    res: { clearCookie: vi.fn() } as any,
    user: user ?? null,
  };
}

// ─── Leads Tests ─────────────────────────────────────────────────────────────
describe("leads router", () => {
  it("lists leads via public procedure", async () => {
    const caller = appRouter.createCaller(createCtx());
    const result = await caller.leads.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("creates a lead successfully", async () => {
    const { createLead } = await import("./db");
    const caller = appRouter.createCaller(createCtx({ id: 1, name: "Test User", email: "test@test.com", role: "user" }));
    const result = await caller.leads.create({
      name: "João Silva",
      company: "Banco XYZ",
      role: "CTO",
      interest: "coreflow",
      temperature: "hot",
      status: "new",
    });
    expect(result.success).toBe(true);
    expect(createLead).toHaveBeenCalledWith(expect.objectContaining({
      name: "João Silva",
      company: "Banco XYZ",
      interest: "coreflow",
      temperature: "hot",
    }));
  });

  it("deletes a lead successfully", async () => {
    const { getLeadById, deleteLead } = await import("./db");
    vi.mocked(getLeadById).mockResolvedValueOnce({ id: 5, name: "Test Lead" } as any);
    const caller = appRouter.createCaller(createCtx({ id: 1, name: "Test User", email: "test@test.com", role: "user" }));
    const result = await caller.leads.delete({ id: 5 });
    expect(result.success).toBe(true);
    expect(deleteLead).toHaveBeenCalledWith(5);
  });
});

// ─── Settings / Read Password Tests ──────────────────────────────────────────
describe("settings.verifyReadPassword", () => {
  it("accepts correct default password when none set", async () => {
    const { getSetting } = await import("./db");
    vi.mocked(getSetting).mockResolvedValueOnce(null); // no password stored
    const caller = appRouter.createCaller(createCtx());
    const result = await caller.settings.verifyReadPassword({ password: "febrabantech2026" });
    expect(result.valid).toBe(true);
  });

  it("rejects wrong password", async () => {
    const { getSetting } = await import("./db");
    vi.mocked(getSetting).mockResolvedValueOnce(null);
    const caller = appRouter.createCaller(createCtx());
    const result = await caller.settings.verifyReadPassword({ password: "wrongpassword" });
    expect(result.valid).toBe(false);
  });

  it("accepts custom password when set", async () => {
    const { getSetting } = await import("./db");
    vi.mocked(getSetting).mockResolvedValueOnce("minhaSenhaCustom");
    const caller = appRouter.createCaller(createCtx());
    const result = await caller.settings.verifyReadPassword({ password: "minhaSenhaCustom" });
    expect(result.valid).toBe(true);
  });

  it("sets a setting value", async () => {
    const { setSetting } = await import("./db");
    const caller = appRouter.createCaller(createCtx());
    const result = await caller.settings.set({ key: "read_password", value: "nova_senha" });
    expect(result.success).toBe(true);
    expect(setSetting).toHaveBeenCalledWith("read_password", "nova_senha");
  });
});

// ─── Dependencies Tests ───────────────────────────────────────────────────────
describe("dependencies router", () => {
  it("lists all dependencies", async () => {
    const caller = appRouter.createCaller(createCtx());
    const result = await caller.dependencies.listAll();
    expect(Array.isArray(result)).toBe(true);
  });

  it("adds a dependency between actions", async () => {
    const { addActionDependency } = await import("./db");
    const caller = appRouter.createCaller(createCtx());
    const result = await caller.dependencies.add({ actionId: 2, dependsOnId: 1 });
    expect(result.success).toBe(true);
    expect(addActionDependency).toHaveBeenCalledWith({ actionId: 2, dependsOnId: 1 });
  });

  it("removes a dependency", async () => {
    const { removeActionDependency } = await import("./db");
    const caller = appRouter.createCaller(createCtx());
    const result = await caller.dependencies.remove({ actionId: 2, dependsOnId: 1 });
    expect(result.success).toBe(true);
    expect(removeActionDependency).toHaveBeenCalledWith(2, 1);
  });
});
