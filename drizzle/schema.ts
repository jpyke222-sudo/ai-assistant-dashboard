import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, json } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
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

/**
 * Tasks table - stores voice input and task requests from 11Labs
 */
export const tasks = mysqlTable("tasks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  voiceTranscription: text("voiceTranscription"),
  taskDescription: text("taskDescription").notNull(),
  status: mysqlEnum("status", ["pending", "processing", "completed", "failed"]).default("pending").notNull(),
  priority: mysqlEnum("priority", ["low", "medium", "high"]).default("medium").notNull(),
  source: varchar("source", { length: 50 }).default("voice").notNull(), // voice, manual, api
  metadata: json("metadata"), // Store additional data like 11Labs conversation ID
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Task = typeof tasks.$inferSelect;
export type InsertTask = typeof tasks.$inferInsert;

/**
 * Workflows table - tracks n8n workflow executions
 */
export const workflows = mysqlTable("workflows", {
  id: int("id").autoincrement().primaryKey(),
  taskId: int("taskId").notNull(),
  n8nExecutionId: varchar("n8nExecutionId", { length: 255 }),
  workflowName: varchar("workflowName", { length: 255 }).notNull(),
  status: mysqlEnum("status", ["pending", "running", "success", "error"]).default("pending").notNull(),
  openaiAnalysis: text("openaiAnalysis"),
  cursorAgentId: varchar("cursorAgentId", { length: 255 }),
  cursorStatus: varchar("cursorStatus", { length: 50 }),
  errorMessage: text("errorMessage"),
  executionData: json("executionData"), // Store full workflow execution details
  startedAt: timestamp("startedAt"),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Workflow = typeof workflows.$inferSelect;
export type InsertWorkflow = typeof workflows.$inferInsert;

/**
 * Repositories table - stores connected GitHub repositories
 */
export const repositories = mysqlTable("repositories", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  repoUrl: varchar("repoUrl", { length: 500 }).notNull(),
  repoName: varchar("repoName", { length: 255 }).notNull(),
  repoOwner: varchar("repoOwner", { length: 255 }).notNull(),
  defaultBranch: varchar("defaultBranch", { length: 100 }).default("main"),
  isActive: boolean("isActive").default(true).notNull(),
  lastSyncAt: timestamp("lastSyncAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Repository = typeof repositories.$inferSelect;
export type InsertRepository = typeof repositories.$inferInsert;

/**
 * Pull requests table - tracks PRs created by Cursor agent
 */
export const pullRequests = mysqlTable("pullRequests", {
  id: int("id").autoincrement().primaryKey(),
  workflowId: int("workflowId").notNull(),
  repositoryId: int("repositoryId").notNull(),
  prNumber: int("prNumber"),
  prUrl: varchar("prUrl", { length: 500 }),
  prTitle: text("prTitle"),
  prDescription: text("prDescription"),
  branchName: varchar("branchName", { length: 255 }),
  status: mysqlEnum("status", ["open", "merged", "closed"]).default("open").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PullRequest = typeof pullRequests.$inferSelect;
export type InsertPullRequest = typeof pullRequests.$inferInsert;

/**
 * Notifications table - stores alerts and error reports
 */
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  taskId: int("taskId"),
  type: mysqlEnum("type", ["success", "error", "warning", "info"]).default("info").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  isRead: boolean("isRead").default(false).notNull(),
  metadata: json("metadata"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

/**
 * Settings table - stores user configuration and API keys
 */
export const settings = mysqlTable("settings", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  cursorApiKey: text("cursorApiKey"),
  githubToken: text("githubToken"),
  notificationEmail: varchar("notificationEmail", { length: 320 }),
  notificationPreferences: json("notificationPreferences"), // { email: boolean, inApp: boolean }
  defaultRepository: int("defaultRepository"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Settings = typeof settings.$inferSelect;
export type InsertSettings = typeof settings.$inferInsert;
