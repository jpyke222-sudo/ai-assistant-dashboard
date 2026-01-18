import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return { ctx };
}

describe("tasks", () => {
  it("creates a new task successfully", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const task = await caller.tasks.create({
      taskDescription: "Add dark mode toggle to landing page",
      priority: "high",
      source: "manual",
    });

    expect(task).toBeDefined();
    expect(task.taskDescription).toBe("Add dark mode toggle to landing page");
    expect(task.priority).toBe("high");
    expect(task.source).toBe("manual");
    expect(task.status).toBe("pending");
    expect(task.userId).toBe(1);
  });

  it("creates a task with voice transcription", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const task = await caller.tasks.create({
      taskDescription: "Create a settings page",
      voiceTranscription: "Hey, can you create a settings page for me?",
      priority: "medium",
      source: "voice",
    });

    expect(task).toBeDefined();
    expect(task.voiceTranscription).toBe("Hey, can you create a settings page for me?");
    expect(task.source).toBe("voice");
  });

  it("lists tasks for the authenticated user", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // Create a few tasks
    await caller.tasks.create({
      taskDescription: "Task 1",
      priority: "low",
      source: "manual",
    });

    await caller.tasks.create({
      taskDescription: "Task 2",
      priority: "high",
      source: "voice",
    });

    const tasks = await caller.tasks.list();

    expect(tasks).toBeDefined();
    expect(Array.isArray(tasks)).toBe(true);
    expect(tasks.length).toBeGreaterThanOrEqual(2);
    expect(tasks.every(t => t.userId === 1)).toBe(true);
  });

  it("gets a specific task by id", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const created = await caller.tasks.create({
      taskDescription: "Test task",
      priority: "medium",
      source: "manual",
    });

    const task = await caller.tasks.get({ id: created.id });

    expect(task).toBeDefined();
    expect(task?.id).toBe(created.id);
    expect(task?.taskDescription).toBe("Test task");
  });

  it("updates task status", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const created = await caller.tasks.create({
      taskDescription: "Task to update",
      priority: "medium",
      source: "manual",
    });

    const result = await caller.tasks.updateStatus({
      id: created.id,
      status: "processing",
    });

    expect(result.success).toBe(true);

    const updated = await caller.tasks.get({ id: created.id });
    expect(updated?.status).toBe("processing");
  });
});
