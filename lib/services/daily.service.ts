// ============================================
// MEX Rewards Bot - Daily Check-In Service
// ============================================
// Handles the /daily command logic.
//
// Rules:
// - Users can check in once every 24 hours
// - Each check-in awards points (defined in constants)
// - Check-ins are logged for analytics
//
// The cooldown is calculated by comparing the current time
// to the user's lastDailyAt timestamp.

import { prisma } from "@/lib/prisma/client";
import { POINTS, TIME } from "@/lib/utils/constants";
import { formatTimeLeft } from "@/lib/utils/helpers";
import { addPoints } from "./points.service";
import { TransactionType, DailyCheckInResult } from "@/types";

/**
 * Attempt a daily check-in for a user.
 *
 * Flow:
 * 1. Check if user exists
 * 2. Check if 24 hours have passed since last check-in
 * 3. If yes: award points, log check-in, update timestamp
 * 4. If no: calculate remaining time and tell the user
 *
 * @param telegramId - The user's Telegram ID
 * @returns Result object with success status and message
 */
export async function performDailyCheckIn(
  telegramId: string
): Promise<DailyCheckInResult> {
  // Step 1: Find the user
  const user = await prisma.user.findUnique({
    where: { telegramId },
  });

  if (!user) {
    return {
      success: false,
      pointsEarned: 0,
      nextCheckInAt: null,
      message: "NOT_REGISTERED",
    };
  }

  if (user.isBanned) {
    return {
      success: false,
      pointsEarned: 0,
      nextCheckInAt: null,
      message: "BANNED",
    };
  }

  const now = new Date();

  // Step 2: Check cooldown
  if (user.lastDailyAt) {
    const timeSinceLastCheckIn = now.getTime() - user.lastDailyAt.getTime();
    const timeRemaining = TIME.DAILY_COOLDOWN_MS - timeSinceLastCheckIn;

    if (timeRemaining > 0) {
      // Cooldown hasn't expired yet
      const nextCheckInAt = new Date(
        user.lastDailyAt.getTime() + TIME.DAILY_COOLDOWN_MS
      );
      return {
        success: false,
        pointsEarned: 0,
        nextCheckInAt,
        message: formatTimeLeft(timeRemaining),
      };
    }
  }

  // Step 3: Award points (this also creates a transaction record)
  await addPoints(
    user.id,
    POINTS.DAILY_CHECKIN,
    TransactionType.DAILY_CHECKIN,
    "Daily check-in reward"
  );

  // Step 4: Update last check-in timestamp AND create check-in record
  // Using a transaction to ensure both operations succeed
  await prisma.$transaction([
    // Update the user's lastDailyAt
    prisma.user.update({
      where: { id: user.id },
      data: { lastDailyAt: now },
    }),
    // Create a check-in record for analytics
    prisma.checkIn.create({
      data: { userId: user.id },
    }),
  ]);

  return {
    success: true,
    pointsEarned: POINTS.DAILY_CHECKIN,
    nextCheckInAt: new Date(now.getTime() + TIME.DAILY_COOLDOWN_MS),
    message: "SUCCESS",
  };
}
