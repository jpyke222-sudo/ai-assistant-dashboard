import { eq, desc, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, 
  tasks, InsertTask, Task,
  workflows, InsertWorkflow, Workflow,
  repositories, InsertRepository, Repository,
  pullRequests, InsertPullRequest, PullRequest,
  notifications, InsertNotification, Notification,
  settings, InsertSettings, Settings
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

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

// ============= User Management =============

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
    const values: InsertUser = { openId: user.openId };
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

// ============= Task Management =============

export async function createTask(task: InsertTask): Promise<Task> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(tasks).values(task);
  const insertedId = Number(result[0].insertId);
  
  const created = await db.select().from(tasks).where(eq(tasks.id, insertedId)).limit(1);
  return created[0]!;
}

export async function getTasksByUserId(userId: number): Promise<Task[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(tasks).where(eq(tasks.userId, userId)).orderBy(desc(tasks.createdAt));
}

export async function getTaskById(taskId: number): Promise<Task | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(tasks).where(eq(tasks.id, taskId)).limit(1);
  return result[0];
}

export async function updateTaskStatus(taskId: number, status: Task['status']): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(tasks).set({ status, updatedAt: new Date() }).where(eq(tasks.id, taskId));
}

// ============= Workflow Management =============

export async function createWorkflow(workflow: InsertWorkflow): Promise<Workflow> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(workflows).values(workflow);
  const insertedId = Number(result[0].insertId);
  
  const created = await db.select().from(workflows).where(eq(workflows.id, insertedId)).limit(1);
  return created[0]!;
}

export async function getWorkflowsByTaskId(taskId: number): Promise<Workflow[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(workflows).where(eq(workflows.taskId, taskId)).orderBy(desc(workflows.createdAt));
}

export async function getWorkflowById(workflowId: number): Promise<Workflow | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(workflows).where(eq(workflows.id, workflowId)).limit(1);
  return result[0];
}

export async function updateWorkflowStatus(workflowId: number, status: Workflow['status'], errorMessage?: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updates: Partial<Workflow> = { 
    status, 
    updatedAt: new Date(),
    ...(status === 'success' || status === 'error' ? { completedAt: new Date() } : {}),
    ...(errorMessage ? { errorMessage } : {})
  };

  await db.update(workflows).set(updates).where(eq(workflows.id, workflowId));
}

export async function updateWorkflowCursorInfo(workflowId: number, cursorAgentId: string, cursorStatus: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(workflows).set({ 
    cursorAgentId, 
    cursorStatus,
    updatedAt: new Date()
  }).where(eq(workflows.id, workflowId));
}

// ============= Repository Management =============

export async function createRepository(repo: InsertRepository): Promise<Repository> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(repositories).values(repo);
  const insertedId = Number(result[0].insertId);
  
  const created = await db.select().from(repositories).where(eq(repositories.id, insertedId)).limit(1);
  return created[0]!;
}

export async function getRepositoriesByUserId(userId: number): Promise<Repository[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(repositories).where(eq(repositories.userId, userId)).orderBy(desc(repositories.createdAt));
}

export async function getActiveRepositoriesByUserId(userId: number): Promise<Repository[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(repositories)
    .where(and(eq(repositories.userId, userId), eq(repositories.isActive, true)))
    .orderBy(desc(repositories.createdAt));
}

// ============= Pull Request Management =============

export async function createPullRequest(pr: InsertPullRequest): Promise<PullRequest> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(pullRequests).values(pr);
  const insertedId = Number(result[0].insertId);
  
  const created = await db.select().from(pullRequests).where(eq(pullRequests.id, insertedId)).limit(1);
  return created[0]!;
}

export async function getPullRequestsByWorkflowId(workflowId: number): Promise<PullRequest[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(pullRequests).where(eq(pullRequests.workflowId, workflowId));
}

// ============= Notification Management =============

export async function createNotification(notification: InsertNotification): Promise<Notification> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(notifications).values(notification);
  const insertedId = Number(result[0].insertId);
  
  const created = await db.select().from(notifications).where(eq(notifications.id, insertedId)).limit(1);
  return created[0]!;
}

export async function getNotificationsByUserId(userId: number): Promise<Notification[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt));
}

export async function markNotificationAsRead(notificationId: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(notifications).set({ isRead: true }).where(eq(notifications.id, notificationId));
}

// ============= Settings Management =============

export async function getSettings(userId: number): Promise<Settings | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(settings).where(eq(settings.userId, userId)).limit(1);
  return result[0];
}

export async function upsertSettings(userId: number, settingsData: Partial<Omit<Settings, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const values: InsertSettings = {
    userId,
    ...settingsData
  };

  await db.insert(settings).values(values).onDuplicateKeyUpdate({
    set: { ...settingsData, updatedAt: new Date() },
  });
}
