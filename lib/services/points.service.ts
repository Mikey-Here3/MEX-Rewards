// ============================================
// MEX Rewards Bot - Points Service
// ============================================
// Handles ALL point additions and removals.
//
// IMPORTANT: Every point change creates TWO database operations:
// 1. Update the user's total points
// 2. Create a PointTransaction record (audit trail)
//
// This means we can always answer questions like:
// - "Why does this user have 500 points?"
// - "When did they earn those points?"
// - "Who gave them admin-added points?"
//
// We use Prisma "transactions" to ensure BOTH operations
// succeed or BOTH fail. This prevents data inconsistency.

import { prisma } from "@/lib/prisma/client";
import { TransactionType } from "@/types";

/**
 * Add points to a user and log the transaction.
 *
 * Uses a Prisma transaction: both the point update AND
 * the transaction log happen together. If one fails, both
 * are rolled back (undone).
 *
 * @param userId - The user's database ID
 * @param amount - Number of points to add (must be positive)
 * @param type - Why points are being added
 * @param description - Optional human-readable note
 * @returns The updated user
 */
export async function addPoints(
  userId: string,
  amount: number,
  type: TransactionType,
  description?: string
) {
  // Prisma.$transaction ensures atomicity (all-or-nothing)
  return prisma.$transaction(async (tx) => {
    // Step 1: Update the user's total points
    const updatedUser = await tx.user.update({
      where: { id: userId },
      data: {
        points: { increment: amount }, // Add to existing points
      },
    });

    // Step 2: Create an audit trail entry
    await tx.pointTransaction.create({
      data: {
        userId,
        amount,
        type,
        description,
      },
    });

    return updatedUser;
  });
}

/**
 * Remove points from a user and log the transaction.
 *
 * Points cannot go below 0.
 *
 * @param userId - The user's database ID
 * @param amount - Number of points to remove (must be positive)
 * @param type - Why points are being removed
 * @param description - Optional human-readable note
 * @returns The updated user
 */
export async function removePoints(
  userId: string,
  amount: number,
  type: TransactionType,
  description?: string
) {
  return prisma.$transaction(async (tx) => {
    // First, check the user's current points
    const user = await tx.user.findUnique({
      where: { id: userId },
      select: { points: true },
    });

    if (!user) throw new Error("User not found");

    // Don't let points go negative
    const actualRemoval = Math.min(amount, user.points);

    // Step 1: Decrease points
    const updatedUser = await tx.user.update({
      where: { id: userId },
      data: {
        points: { decrement: actualRemoval },
      },
    });

    // Step 2: Log it (negative amount = removal)
    await tx.pointTransaction.create({
      data: {
        userId,
        amount: -actualRemoval,
        type,
        description,
      },
    });

    return updatedUser;
  });
}

/**
 * Get a user's point transaction history.
 *
 * @param userId - The user's database ID
 * @param limit - How many transactions to return
 * @returns Array of transactions (newest first)
 */
export async function getPointHistory(userId: string, limit: number = 20) {
  return prisma.pointTransaction.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}
