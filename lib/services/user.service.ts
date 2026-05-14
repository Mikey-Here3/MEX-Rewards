// ============================================
// MEX Rewards Bot - User Service
// ============================================
// This service handles all USER-related database operations.
//
// WHY A SERVICE LAYER?
// Instead of putting database queries directly in bot commands,
// we put them here. This way:
// 1. Bot commands stay clean and readable
// 2. Web API routes can reuse the same logic
// 3. If we change the database structure, we only update this file
// 4. We can write tests for this logic independently

import { prisma } from "@/lib/prisma/client";
import { TelegramUserData } from "@/types";
import { generateReferralCode } from "@/lib/utils/helpers";

/**
 * Find a user by their Telegram ID.
 *
 * @param telegramId - The user's Telegram numeric ID
 * @returns The User record, or null if not found
 */
export async function findUserByTelegramId(telegramId: string) {
  return prisma.user.findUnique({
    where: { telegramId },
  });
}

/**
 * Find a user by their referral code.
 *
 * @param referralCode - The referral code (e.g., "K7X2M9AB")
 * @returns The User record, or null if not found
 */
export async function findUserByReferralCode(referralCode: string) {
  return prisma.user.findUnique({
    where: { referralCode },
  });
}

/**
 * Create a new user in the database.
 *
 * This is called when someone sends /start for the first time.
 * It generates a unique referral code and optionally links
 * the new user to whoever invited them.
 *
 * @param userData - Telegram user data (id, username, name)
 * @param invitedById - Optional: the database ID of the inviting user
 * @returns The newly created User record
 */
export async function createUser(
  userData: TelegramUserData,
  invitedById?: string
) {
  // Generate a unique referral code.
  // In rare cases, a code might collide with an existing one,
  // so we retry up to 5 times.
  let referralCode = generateReferralCode();
  let attempts = 0;

  while (attempts < 5) {
    const existing = await prisma.user.findUnique({
      where: { referralCode },
    });
    if (!existing) break; // Code is unique, we can use it
    referralCode = generateReferralCode(); // Try again
    attempts++;
  }

  return prisma.user.create({
    data: {
      telegramId: userData.telegramId,
      username: userData.username,
      firstName: userData.firstName,
      lastName: userData.lastName,
      referralCode,
      invitedById, // null if no referral, or the inviter's database ID
    },
  });
}

/**
 * Get the top users by points for the leaderboard.
 *
 * @param limit - How many users to return (default: 10)
 * @returns Array of users sorted by points (highest first)
 */
export async function getTopUsers(limit: number = 10) {
  return prisma.user.findMany({
    where: { isBanned: false },
    orderBy: { points: "desc" },
    take: limit,
    select: {
      id: true,
      telegramId: true,
      username: true,
      firstName: true,
      points: true,
    },
  });
}

/**
 * Get a user's rank (position) on the leaderboard.
 *
 * We count how many non-banned users have MORE points.
 * If 5 users have more points, this user is rank 6.
 *
 * @param userId - The user's database ID
 * @param userPoints - The user's current points
 * @returns The rank number (1-based)
 */
export async function getUserRank(userPoints: number): Promise<number> {
  const usersAbove = await prisma.user.count({
    where: {
      points: { gt: userPoints },
      isBanned: false,
    },
  });
  return usersAbove + 1;
}

/**
 * Count how many users this person has invited.
 *
 * @param userId - The inviter's database ID
 * @returns Number of invited users
 */
export async function getReferralCount(userId: string): Promise<number> {
  return prisma.user.count({
    where: { invitedById: userId },
  });
}

/**
 * Get total number of registered users.
 *
 * @returns Total user count
 */
export async function getTotalUsers(): Promise<number> {
  return prisma.user.count();
}

/**
 * Get all non-banned users (for broadcast messages).
 *
 * @returns Array of all active users' Telegram IDs
 */
export async function getAllActiveTelegramIds(): Promise<string[]> {
  const users = await prisma.user.findMany({
    where: { isBanned: false },
    select: { telegramId: true },
  });
  return users.map((u) => u.telegramId);
}

/**
 * Ban or unban a user.
 *
 * @param telegramId - The user's Telegram ID
 * @param banned - true to ban, false to unban
 */
export async function setUserBanned(telegramId: string, banned: boolean) {
  return prisma.user.update({
    where: { telegramId },
    data: { isBanned: banned },
  });
}
