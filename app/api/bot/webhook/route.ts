// ============================================
// MEX Rewards Bot - Webhook API Route
// ============================================
// This is the endpoint that Telegram calls whenever
// someone sends a message to the bot.
//
// HOW WEBHOOKS WORK:
// 1. We tell Telegram: "Send all updates to this URL"
// 2. When a user messages the bot, Telegram POSTs the
//    message data (as JSON) to this URL
// 3. We process it with Telegraf and send a reply
//
// WHY NOT POLLING?
// Polling = our server repeatedly asks Telegram "any new messages?"
// Webhook = Telegram tells us immediately when there's a message
// Webhooks are faster, more efficient, and required for serverless.

import { NextRequest, NextResponse } from "next/server";
import { bot } from "@/lib/bot";

// Tell Next.js this route is dynamic (don't cache responses)
export const dynamic = "force-dynamic";

// Also tell Next.js to use Node.js runtime (not Edge)
// Telegraf needs Node.js features that Edge runtime doesn't have
export const runtime = "nodejs";

/**
 * Handle POST requests from Telegram.
 *
 * Telegram sends updates as POST requests with JSON body.
 * We pass the JSON directly to Telegraf for processing.
 */
export async function POST(request: NextRequest) {
  try {
    // Security: Verify the webhook secret
    // Telegram sends the secret in the X-Telegram-Bot-Api-Secret-Token header
    const secretHeader = request.headers.get(
      "X-Telegram-Bot-Api-Secret-Token"
    );
    const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET;

    if (expectedSecret && secretHeader !== expectedSecret) {
      // Someone is trying to send fake updates!
      console.warn("Webhook secret mismatch — rejecting request");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Parse the incoming JSON from Telegram
    const body = await request.json();

    // Pass the update to Telegraf for processing
    // handleUpdate tells Telegraf: "here's a new message, process it"
    await bot.handleUpdate(body);

    // Respond with 200 OK so Telegram knows we received it
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Webhook error:", error);
    // Still return 200 to prevent Telegram from retrying
    return NextResponse.json({ ok: true });
  }
}

/**
 * Handle GET requests (for health checks).
 *
 * You can visit this URL in your browser to check if
 * the webhook endpoint is alive.
 */
export async function GET() {
  return NextResponse.json({
    status: "MEX Rewards Bot webhook is active",
    timestamp: new Date().toISOString(),
  });
}
