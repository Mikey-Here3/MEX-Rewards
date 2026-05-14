// ============================================
// MEX Rewards Bot - Analytics Service
// ============================================
// Provides data for the admin dashboard.
//
// Tracks:
// - Total users and growth over time
// - Active users (daily/weekly)
// - Referral statistics
// - Check-in patterns
// - Task completion rates

import { prisma } from "@/lib/prisma/client";
import { AnalyticsSummary, GrowthDataPoint } from "@/types";

/**
 * Get a comprehensive analytics summary.
 *
 * This powers the admin dashboard with all key metrics
 * in a single function call.
 *
 * @returns Analytics summary object
 */
export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  const now = new Date();

  // Define time boundaries
  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);

  const weekAgo = new Date(now);
  weekAgo.setDate(weekAgo.getDate() - 7);

  // Run all queries in parallel for speed
  // Promise.all runs them simultaneously instead of one-by-one
  const [
    totalUsers,
    activeUsersToday,
    activeUsersWeek,
    totalReferrals,
    totalCheckIns,
    totalTaskCompletions,
    growthData,
  ] = await Promise.all([
    // 1. Total registered users
    prisma.user.count(),

    // 2. Users who checked in today
    prisma.checkIn.groupBy({
      by: ["userId"],
      where: {
        checkedAt: { gte: todayStart },
      },
    }).then((result) => result.length),

    // 3. Users who checked in this week
    prisma.checkIn.groupBy({
      by: ["userId"],
      where: {
        checkedAt: { gte: weekAgo },
      },
    }).then((result) => result.length),

    // 4. Total referrals (users who were invited by someone)
    prisma.user.count({
      where: { invitedById: { not: null } },
    }),

    // 5. Total check-ins ever
    prisma.checkIn.count(),

    // 6. Total task completions
    prisma.taskCompletion.count(),

    // 7. Growth data for the last 30 days (for charts)
    getGrowthData(30),
  ]);

  return {
    totalUsers,
    activeUsersToday,
    activeUsersWeek,
    totalReferrals,
    totalCheckIns,
    totalTaskCompletions,
    growthData,
  };
}

/**
 * Get daily growth data for charts.
 *
 * For each day in the range, we count:
 * - New users who joined
 * - Check-ins that happened
 * - New referrals
 *
 * @param days - How many days of history to return
 * @returns Array of daily data points
 */
async function getGrowthData(days: number): Promise<GrowthDataPoint[]> {
  const dataPoints: GrowthDataPoint[] = [];
  const now = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const dayStart = new Date(now);
    dayStart.setDate(dayStart.getDate() - i);
    dayStart.setHours(0, 0, 0, 0);

    const dayEnd = new Date(dayStart);
    dayEnd.setHours(23, 59, 59, 999);

    const [users, checkIns, referrals] = await Promise.all([
      prisma.user.count({
        where: {
          joinedAt: { gte: dayStart, lte: dayEnd },
        },
      }),
      prisma.checkIn.count({
        where: {
          checkedAt: { gte: dayStart, lte: dayEnd },
        },
      }),
      prisma.user.count({
        where: {
          invitedById: { not: null },
          joinedAt: { gte: dayStart, lte: dayEnd },
        },
      }),
    ]);

    dataPoints.push({
      date: dayStart.toISOString().split("T")[0], // "2024-05-14"
      users,
      checkIns,
      referrals,
    });
  }

  return dataPoints;
}
