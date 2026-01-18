import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // Task management
  tasks: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getTasksByUserId(ctx.user.id);
    }),

    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getTaskById(input.id);
      }),

    create: protectedProcedure
      .input(z.object({
        taskDescription: z.string(),
        voiceTranscription: z.string().optional(),
        priority: z.enum(['low', 'medium', 'high']).default('medium'),
        source: z.string().default('manual'),
        metadata: z.any().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const task = await db.createTask({
          userId: ctx.user.id,
          taskDescription: input.taskDescription,
          voiceTranscription: input.voiceTranscription,
          priority: input.priority,
          source: input.source,
          metadata: input.metadata,
        });

        // Create notification
        await db.createNotification({
          userId: ctx.user.id,
          taskId: task.id,
          type: 'info',
          title: 'New Task Created',
          message: `Task "${input.taskDescription}" has been created and is pending processing.`,
        });

        return task;
      }),

    updateStatus: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(['pending', 'processing', 'completed', 'failed']),
      }))
      .mutation(async ({ input }) => {
        await db.updateTaskStatus(input.id, input.status);
        return { success: true };
      }),
  }),

  // Workflow management
  workflows: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const tasks = await db.getTasksByUserId(ctx.user.id);
      const allWorkflows = await Promise.all(
        tasks.map(task => db.getWorkflowsByTaskId(task.id))
      );
      return allWorkflows.flat();
    }),

    getByTaskId: protectedProcedure
      .input(z.object({ taskId: z.number() }))
      .query(async ({ input }) => {
        return await db.getWorkflowsByTaskId(input.taskId);
      }),

    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getWorkflowById(input.id);
      }),

    create: protectedProcedure
      .input(z.object({
        taskId: z.number(),
        workflowName: z.string(),
        n8nExecutionId: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createWorkflow({
          taskId: input.taskId,
          workflowName: input.workflowName,
          n8nExecutionId: input.n8nExecutionId,
          startedAt: new Date(),
        });
      }),

    updateStatus: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(['pending', 'running', 'success', 'error']),
        errorMessage: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.updateWorkflowStatus(input.id, input.status, input.errorMessage);
        return { success: true };
      }),

    updateCursorInfo: protectedProcedure
      .input(z.object({
        id: z.number(),
        cursorAgentId: z.string(),
        cursorStatus: z.string(),
      }))
      .mutation(async ({ input }) => {
        await db.updateWorkflowCursorInfo(input.id, input.cursorAgentId, input.cursorStatus);
        return { success: true };
      }),
  }),

  // Repository management
  repositories: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getRepositoriesByUserId(ctx.user.id);
    }),

    active: protectedProcedure.query(async ({ ctx }) => {
      return await db.getActiveRepositoriesByUserId(ctx.user.id);
    }),

    create: protectedProcedure
      .input(z.object({
        repoUrl: z.string().url(),
        repoName: z.string(),
        repoOwner: z.string(),
        defaultBranch: z.string().default('main'),
      }))
      .mutation(async ({ ctx, input }) => {
        const repo = await db.createRepository({
          userId: ctx.user.id,
          repoUrl: input.repoUrl,
          repoName: input.repoName,
          repoOwner: input.repoOwner,
          defaultBranch: input.defaultBranch,
        });

        await db.createNotification({
          userId: ctx.user.id,
          type: 'success',
          title: 'Repository Connected',
          message: `Repository "${input.repoName}" has been successfully connected.`,
        });

        return repo;
      }),
  }),

  // Pull request tracking
  pullRequests: router({
    getByWorkflowId: protectedProcedure
      .input(z.object({ workflowId: z.number() }))
      .query(async ({ input }) => {
        return await db.getPullRequestsByWorkflowId(input.workflowId);
      }),

    create: protectedProcedure
      .input(z.object({
        workflowId: z.number(),
        repositoryId: z.number(),
        prNumber: z.number().optional(),
        prUrl: z.string().optional(),
        prTitle: z.string().optional(),
        prDescription: z.string().optional(),
        branchName: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createPullRequest(input);
      }),
  }),

  // Notification management
  notifications: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getNotificationsByUserId(ctx.user.id);
    }),

    markAsRead: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.markNotificationAsRead(input.id);
        return { success: true };
      }),

    create: protectedProcedure
      .input(z.object({
        type: z.enum(['success', 'error', 'warning', 'info']),
        title: z.string(),
        message: z.string(),
        taskId: z.number().optional(),
        metadata: z.any().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return await db.createNotification({
          userId: ctx.user.id,
          type: input.type,
          title: input.title,
          message: input.message,
          taskId: input.taskId,
          metadata: input.metadata,
        });
      }),
  }),

  // Settings management
  settings: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      return await db.getSettings(ctx.user.id);
    }),

    update: protectedProcedure
      .input(z.object({
        cursorApiKey: z.string().optional(),
        githubToken: z.string().optional(),
        notificationEmail: z.string().email().optional(),
        notificationPreferences: z.any().optional(),
        defaultRepository: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.upsertSettings(ctx.user.id, input);
        return { success: true };
      }),
  }),

  // Webhook endpoints for external services
  webhooks: router({
    // Webhook from n8n when workflow completes
    n8nCallback: publicProcedure
      .input(z.object({
        workflowId: z.number(),
        status: z.enum(['success', 'error']),
        errorMessage: z.string().optional(),
        openaiAnalysis: z.string().optional(),
        executionData: z.any().optional(),
      }))
      .mutation(async ({ input }) => {
        const workflow = await db.getWorkflowById(input.workflowId);
        if (!workflow) {
          throw new Error('Workflow not found');
        }

        await db.updateWorkflowStatus(input.workflowId, input.status, input.errorMessage);

        // Update task status
        const task = await db.getTaskById(workflow.taskId);
        if (task) {
          await db.updateTaskStatus(workflow.taskId, input.status === 'success' ? 'completed' : 'failed');

          // Create notification
          await db.createNotification({
            userId: task.userId,
            taskId: task.id,
            type: input.status === 'success' ? 'success' : 'error',
            title: input.status === 'success' ? 'Task Completed' : 'Task Failed',
            message: input.status === 'success' 
              ? `Task "${task.taskDescription}" has been completed successfully.`
              : `Task "${task.taskDescription}" failed: ${input.errorMessage || 'Unknown error'}`,
          });
        }

        return { success: true };
      }),

    // Webhook from Cursor Cloud Agent when agent completes
    cursorCallback: publicProcedure
      .input(z.object({
        workflowId: z.number(),
        cursorAgentId: z.string(),
        status: z.string(),
        prUrl: z.string().optional(),
        prNumber: z.number().optional(),
        branchName: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.updateWorkflowCursorInfo(input.workflowId, input.cursorAgentId, input.status);

        if (input.prUrl) {
          const workflow = await db.getWorkflowById(input.workflowId);
          if (workflow) {
            // Create PR record
            await db.createPullRequest({
              workflowId: input.workflowId,
              repositoryId: 1, // TODO: Get from workflow metadata
              prUrl: input.prUrl,
              prNumber: input.prNumber,
              branchName: input.branchName,
            });

            // Create notification
            const task = await db.getTaskById(workflow.taskId);
            if (task) {
              await db.createNotification({
                userId: task.userId,
                taskId: task.id,
                type: 'success',
                title: 'Pull Request Created',
                message: `Cursor agent created a PR for task "${task.taskDescription}": ${input.prUrl}`,
                metadata: { prUrl: input.prUrl },
              });
            }
          }
        }

        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
