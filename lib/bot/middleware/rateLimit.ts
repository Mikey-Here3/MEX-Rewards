// ============================================
// MEX Rewards Bot - Rate Limit Middleware
// ============================================
// Prevents users from spamming the bot with commands.
//
// HOW IT WORKS:
// We use a "sliding window" algorithm:
// 1. Track when each user sends a message
// 2. Keep a count of messages in the last 60 seconds
// 3. If count exceeds MAX_MESSAGES_PER_MINUTE, block the message
//
// WHY IN-MEMORY (not database)?
// Rate limiting needs to be FAST. A database query adds ~50ms.
// An in-memory Map lookup takes <1ms. Since rate limits reset
// every minute, we don't need persistence.
//
// CAVEAT: On Vercel (serverless), each function instance has
// its own memory. This means rate limiting isn't shared across
// instances. For a small bot, this is fine. For large scale,
// you'd use Redis instead.

import { Context, MiddlewareFn } from "telegraf";
import { RATE_LIMIT, MESSAGES } from "@/lib/utils/constants";

// Store: userId → { count, windowStart }
// Map is like a dictionary: key → value
const rateLimitMap = new Map<
  string,
  { count: number; windowStart: number }
>();

/**
 * Telegraf middleware that rate-limits users.
 *
 * Middleware is like a security checkpoint — every message
 * passes through it before reaching the command handler.
 * If the check fails, the message is blocked.
 *
 * Usage: bot.use(rateLimitMiddleware());
 */
export function rateLimitMiddleware(): MiddlewareFn<Context> {
  return async (ctx, next) => {
    // Get the user's Telegram ID
    const userId = ctx.from?.id?.toString();
    if (!userId) return; // No user info, skip

    const now = Date.now();
    const userLimit = rateLimitMap.get(userId);

    if (!userLimit) {
      // First message from this user — start tracking
      rateLimitMap.set(userId, { count: 1, windowStart: now });
      return next(); // Allow the message through
    }

    // Check if the time window has expired
    if (now - userLimit.windowStart > RATE_LIMIT.WINDOW_MS) {
      // Window expired — reset the counter
      rateLimitMap.set(userId, { count: 1, windowStart: now });
      return next();
    }

    // Window is still active — increment counter
    userLimit.count++;

    if (userLimit.count > RATE_LIMIT.MAX_MESSAGES_PER_MINUTE) {
      // User is sending too many messages — block
      await ctx.reply(MESSAGES.RATE_LIMITED());
      return; // Don't call next() — message is blocked
    }

    return next(); // Allow the message through
  };
}

// Clean up old entries every 5 minutes to prevent memory leaks
setInterval(() => {
  const now = Date.now();
  for (const [userId, data] of rateLimitMap.entries()) {
    if (now - data.windowStart > RATE_LIMIT.WINDOW_MS * 2) {
      rateLimitMap.delete(userId);
    }
  }
}, 5 * 60 * 1000);
