// ============================================
// MEX Rewards Bot - Shared TypeScript Types
// ============================================
// These types define the "shape" of data used across the app.
// Think of them as contracts — every function that uses
// these types must follow these exact shapes.

import { User, Task, PointTransaction, CheckIn, Role, TaskType, TransactionType } from "@prisma/client";

// Re-export Prisma types so other files import from here
export type { User, Task, PointTransaction, CheckIn };
export { Role, TaskType, TransactionType };

// ============================================
// Bot Context Types
// ============================================

/**
 * Data extracted from a Telegram message.
 * When someone sends /start, Telegram gives us this info.
 */
export interface TelegramUserData {
  telegramId: string;
  username?: string;
  firstName?: string;
  lastName?: string;
}

/**
 * The result of trying to register a new user.
 */
export interface RegistrationResult {
  success: boolean;
  isNewUser: boolean;
  user: User;
  referrerRewarded: boolean;
  message: string;
}

/**
 * The result of a daily check-in attempt.
 */
export interface DailyCheckInResult {
  success: boolean;
  pointsEarned: number;
  nextCheckInAt: Date | null;
  message: string;
}

/**
 * A leaderboard entry for display.
 */
export interface LeaderboardEntry {
  rank: number;
  username: string;
  firstName: string;
  points: number;
  isCurrentUser: boolean;
}

/**
 * Analytics summary for the dashboard.
 */
export interface AnalyticsSummary {
  totalUsers: number;
  activeUsersToday: number;
  activeUsersWeek: number;
  totalReferrals: number;
  totalCheckIns: number;
  totalTaskCompletions: number;
  growthData: GrowthDataPoint[];
}

/**
 * A single data point for growth charts.
 */
export interface GrowthDataPoint {
  date: string;
  users: number;
  checkIns: number;
  referrals: number;
}

/**
 * API response wrapper for consistent API responses.
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

/**
 * JWT payload stored in the token.
 */
export interface JwtPayload {
  userId: string;
  telegramId: string;
  role: Role;
}
