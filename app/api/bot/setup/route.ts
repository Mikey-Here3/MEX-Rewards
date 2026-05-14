// ============================================
// MEX Rewards Bot - Webhook Setup API Route
// ============================================
// One-time endpoint to register the webhook with Telegram.
// Visit: /api/bot/setup?secret=your_webhook_secret
// This tells Telegram where to send bot updates.

import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const secret = searchParams.get("secret");
    const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET;

    // Simple security: require the webhook secret to set up
    if (!secret || secret !== expectedSecret) {
      return NextResponse.json({ error: "Invalid secret" }, { status: 401 });
    }

    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const webhookUrl = process.env.TELEGRAM_WEBHOOK_URL;

    if (!botToken || !webhookUrl) {
      return NextResponse.json(
        { error: "Missing TELEGRAM_BOT_TOKEN or TELEGRAM_WEBHOOK_URL" },
        { status: 500 }
      );
    }

    // Call the Telegram API to register our webhook
    const telegramApiUrl = `https://api.telegram.org/bot${botToken}/setWebhook`;
    const response = await fetch(telegramApiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url: webhookUrl,
        secret_token: expectedSecret,
        allowed_updates: ["message", "callback_query"],
      }),
    });

    const result = await response.json();

    return NextResponse.json({
      success: true,
      message: "Webhook registration attempted",
      telegram_response: result,
    });
  } catch (error) {
    console.error("Webhook setup error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to set webhook" },
      { status: 500 }
    );
  }
}
