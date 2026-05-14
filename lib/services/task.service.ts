// ============================================
// MEX Rewards Bot - Task Service
// ============================================
// Handles the task system where users complete tasks for points.
//
// Tasks are pre-created by admins and stored in the database.
// When a user views /tasks, they see all active tasks.
// When they claim a task, we verify and award points.
//
// The @@unique([userId, taskId]) constraint in the schema
// ensures a user can only complete each task once.

import { prisma } from "@/lib/prisma/client";
import { addPoints } from "./points.service";
import { TransactionType } from "@/types";
import { TaskType } from "@prisma/client";

/**
 * Get all active tasks that a user hasn't completed yet.
 *
 * @param userId - The user's database ID (to check completions)
 * @returns Array of tasks with completion status
 */
export async function getAvailableTasks(userId: string) {
  // Fetch all active tasks
  const tasks = await prisma.task.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "asc" },
    include: {
      completions: {
        where: { userId },
        select: { id: true },
      },
    },
  });

  // Map to a simpler format with "completed" boolean
  return tasks.map((task) => ({
    id: task.id,
    title: task.title,
    description: task.description,
    points: task.points,
    type: task.type,
    url: task.url,
    completed: task.completions.length > 0, // true if user already did this
  }));
}

/**
 * Complete a task for a user.
 *
 * @param userId - The user's database ID
 * @param taskId - The task's database ID
 * @returns Object with success status and points earned
 */
export async function completeTask(
  userId: string,
  taskId: string
): Promise<{
  success: boolean;
  pointsEarned: number;
  taskTitle: string;
  error?: string;
}> {
  // Step 1: Find the task
  const task = await prisma.task.findUnique({
    where: { id: taskId },
  });

  if (!task) {
    return { success: false, pointsEarned: 0, taskTitle: "", error: "Task not found" };
  }

  if (!task.isActive) {
    return { success: false, pointsEarned: 0, taskTitle: task.title, error: "Task is no longer active" };
  }

  // Step 2: Check if already completed
  const existingCompletion = await prisma.taskCompletion.findUnique({
    where: {
      userId_taskId: {
        userId,
        taskId,
      },
    },
  });

  if (existingCompletion) {
    return {
      success: false,
      pointsEarned: 0,
      taskTitle: task.title,
      error: "You've already completed this task",
    };
  }

  // Step 3: Create completion record AND award points
  await prisma.taskCompletion.create({
    data: { userId, taskId },
  });

  await addPoints(
    userId,
    task.points,
    TransactionType.TASK_COMPLETION,
    `Completed task: ${task.title}`
  );

  return {
    success: true,
    pointsEarned: task.points,
    taskTitle: task.title,
  };
}

/**
 * Create a new task (admin function).
 *
 * @param data - Task details
 * @returns The created task
 */
export async function createTask(data: {
  title: string;
  description: string;
  points: number;
  type: TaskType;
  url?: string;
}) {
  return prisma.task.create({ data });
}

/**
 * Seed initial tasks (run once during setup).
 *
 * Creates starter tasks if none exist in the database.
 */
export async function seedTasks() {
  const count = await prisma.task.count();
  if (count > 0) return; // Tasks already exist

  await prisma.task.createMany({
    data: [
      {
        title: "📢 Join MEX Community",
        description: "Join our official Telegram group",
        points: 10,
        type: "JOIN_GROUP",
        url: "https://t.me/MEXCommunity",
      },
      {
        title: "🐦 Follow on Twitter",
        description: "Follow @MEXRewards on Twitter",
        points: 10,
        type: "FOLLOW_SOCIAL",
        url: "https://twitter.com/MEXRewards",
      },
      {
        title: "👥 Invite 3 Friends",
        description: "Invite 3 friends using your referral link",
        points: 30,
        type: "INVITE_FRIENDS",
      },
      {
        title: "🔥 7-Day Streak",
        description: "Check in daily for 7 consecutive days",
        points: 25,
        type: "DAILY_ACTIVITY",
      },
      {
        title: "📱 Share on Social Media",
        description: "Share your MEX referral link on any social media",
        points: 15,
        type: "CUSTOM",
      },
    ],
  });
}
