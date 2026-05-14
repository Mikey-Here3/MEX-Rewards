// ============================================
// MEX Rewards Bot - Leaderboard API Route
// ============================================
// Public API endpoint that returns leaderboard data.
// Used by the web dashboard to display rankings.

import { NextResponse } from "next/server";
import { getTopUsers } from "@/lib/services/user.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const topUsers = await getTopUsers(50);

    const leaderboard = topUsers.map((user, index) => ({
      rank: index + 1,
      username: user.username || "Anonymous",
      firstName: user.firstName || "User",
      points: user.points,
    }));

    return NextResponse.json({ success: true, data: leaderboard });
  } catch (error) {
    console.error("Leaderboard API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch leaderboard" },
      { status: 500 }
    );
  }
}
