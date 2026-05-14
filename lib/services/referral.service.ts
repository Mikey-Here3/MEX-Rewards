// ============================================
// MEX Rewards Bot - Referral Service
// ============================================
// Handles the referral system logic.
//
// How referrals work:
// 1. Existing user shares their referral link:
//    https://t.me/MEXRewardsBot?start=ABC123
// 2. New user clicks the link, opens Telegram, presses Start
// 3. Telegram sends: /start ABC123
// 4. We extract "ABC123", find the inviter, link the users
// 5. Inviter gets +20 points, new user gets +5 points
//
// Anti-abuse measures:
// - Users can't refer themselves
// - Users can't be referred twice
// - Banned users can't refer or be referred

import { prisma } from "@/lib/prisma/client";
import { addPoints } from "./points.service";
import { findUserByReferralCode } from "./user.service";
import { POINTS } from "@/lib/utils/constants";
import { TransactionType } from "@/types";

/**
 * Process a referral when a new user joins via a referral link.
 *
 * This function is called during user registration (/start).
 * It handles all the validation and point rewards.
 *
 * @param newUserId - The database ID of the newly registered user
 * @param newUserTelegramId - Telegram ID of the new user (for self-referral check)
 * @param referralCode - The referral code from the deep link
 * @returns Object with success status and the inviter's info
 */
export async function processReferral(
  newUserId: string,
  newUserTelegramId: string,
  referralCode: string
): Promise<{
  success: boolean;
  inviterName?: string;
  error?: string;
}> {
  // Step 1: Find the user who owns this referral code
  const inviter = await findUserByReferralCode(referralCode);

  if (!inviter) {
    return {
      success: false,
      error: "Invalid referral code",
    };
  }

  // Step 2: Anti-abuse checks

  // Check: Can't refer yourself
  if (inviter.telegramId === newUserTelegramId) {
    return {
      success: false,
      error: "You cannot refer yourself",
    };
  }

  // Check: Inviter must not be banned
  if (inviter.isBanned) {
    return {
      success: false,
      error: "Inviter is banned",
    };
  }

  // Step 3: Link the new user to the inviter
  await prisma.user.update({
    where: { id: newUserId },
    data: { invitedById: inviter.id },
  });

  // Step 4: Award points to BOTH users

  // Inviter gets the big bonus
  await addPoints(
    inviter.id,
    POINTS.REFERRAL_INVITER,
    TransactionType.REFERRAL_BONUS,
    `Referral bonus: invited a new user`
  );

  // New user gets a welcome bonus
  await addPoints(
    newUserId,
    POINTS.REFERRAL_INVITED,
    TransactionType.REFERRAL_INVITE,
    `Welcome bonus: joined via referral`
  );

  return {
    success: true,
    inviterName: inviter.firstName || inviter.username || "Someone",
  };
}

/**
 * Get referral statistics for a user.
 *
 * @param userId - The user's database ID
 * @returns Object with referral count and total bonus earned
 */
export async function getReferralStats(userId: string) {
  const [referralCount, bonusTransactions] = await Promise.all([
    // Count how many users this person invited
    prisma.user.count({
      where: { invitedById: userId },
    }),
    // Sum up all referral bonus points
    prisma.pointTransaction.aggregate({
      where: {
        userId,
        type: TransactionType.REFERRAL_BONUS,
      },
      _sum: { amount: true },
    }),
  ]);

  return {
    totalReferrals: referralCount,
    totalBonusPoints: bonusTransactions._sum.amount || 0,
  };
}
