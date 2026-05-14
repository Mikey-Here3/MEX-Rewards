// ============================================
// MEX Rewards Bot - Bot Instance (Singleton)
// ============================================
// This file creates the Telegraf bot instance and
// registers ALL command handlers and middleware.
//
// Think of this as the "main switchboard" — it connects
// Telegram messages to the right handler functions.
//
// SINGLETON PATTERN:
// We only create ONE bot instance, even if this file
// is imported from multiple places. This prevents
// duplicate message processing.

import { Telegraf } from "telegraf";
import { rateLimitMiddleware } from "./middleware/rateLimit";
import { bannedUserMiddleware } from "./middleware/auth";
import { handleStart } from "./commands/start";
import { handleDaily } from "./commands/daily";
import { handleLeaderboard } from "./commands/leaderboard";
import { handleProfile, handleReferral } from "./commands/profile";
import { handleTasks, handleTaskCallback } from "./commands/tasks";
import {
  handleAddPoints,
  handleRemovePoints,
  handleBan,
  handleUnban,
  handleBroadcast,
  handleStats,
} from "./commands/admin";

// Get the bot token from environment variables
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;

// Create the bot instance
// We use a placeholder during build to prevent the Next.js build from crashing.
// At runtime, the real token MUST be provided in the environment variables.
const bot = new Telegraf(BOT_TOKEN || "BUILD_PLACEHOLDER");

if (!BOT_TOKEN && process.env.NODE_ENV === "production") {
  console.warn(
    "⚠️ TELEGRAM_BOT_TOKEN is missing! The bot will not work until you add it to your environment variables."
  );
}

// ============================================
// MIDDLEWARE (runs on EVERY message, in order)
// ============================================

// 1. Rate limiting — blocks spam before anything else
bot.use(rateLimitMiddleware());

// 2. Banned user check — blocks banned users
bot.use(bannedUserMiddleware());

// ============================================
// COMMAND HANDLERS
// ============================================

// User commands
bot.command("start", handleStart);       // /start — Register
bot.command("daily", handleDaily);       // /daily — Daily check-in
bot.command("leaderboard", handleLeaderboard);  // /leaderboard
bot.command("profile", handleProfile);   // /profile — User stats
bot.command("referral", handleReferral); // /referral — Referral link
bot.command("tasks", handleTasks);       // /tasks — Task list

// Admin commands
bot.command("addpoints", handleAddPoints);
bot.command("removepoints", handleRemovePoints);
bot.command("ban", handleBan);
bot.command("unban", handleUnban);
bot.command("broadcast", handleBroadcast);
bot.command("stats", handleStats);

// ============================================
// CALLBACK QUERY HANDLERS (inline button taps)
// ============================================

// When a user taps an inline button that starts with "complete_task:"
bot.action(/^complete_task:/, handleTaskCallback);

// ============================================
// HELP COMMAND
// ============================================
bot.command("help", async (ctx) => {
  await ctx.reply(
    `📖 **MEX Rewards Bot — Commands**\n\n` +
    `👤 /start — Register or view welcome message\n` +
    `🎁 /daily — Claim daily reward\n` +
    `📋 /tasks — View and complete tasks\n` +
    `🏆 /leaderboard — See top earners\n` +
    `👤 /profile — View your profile\n` +
    `🔗 /referral — Get your referral link\n` +
    `📖 /help — Show this help message`,
    { parse_mode: "Markdown" }
  );
});

// ============================================
// ERROR HANDLER
// ============================================
bot.catch((err, ctx) => {
  console.error(`Bot error for ${ctx.updateType}:`, err);
});

export { bot };
