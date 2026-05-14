// ============================================
// MEX Rewards Bot - Analytics API Route
// ============================================
// Returns analytics data for the admin dashboard.

import { NextResponse } from "next/server";
import { getAnalyticsSummary } from "@/lib/services/analytics.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const analytics = await getAnalyticsSummary();
    return NextResponse.json({ success: true, data: analytics });
  } catch (error) {
    console.error("Analytics API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch analytics" },
      { status: 500 }
    );
  }
}
