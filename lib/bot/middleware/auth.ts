// ============================================
// MEX Rewards Bot - Auth Middleware
// ============================================
// Checks if a user is banned or if an admin command
// is being used by a non-admin.

import { Context, MiddlewareFn } from "telegraf";
import { findUserByTelegramId } from "@/lib/services/user.service";
import { getAdminIds } from "@/lib/utils/helpers";
import { MESSAGES } from "@/lib/utils/constants";

/**
 * Middleware that blocks banned users.
 *
 * Every message passes through this check. If the user
 * is banned in our database, they get a "suspended" message
 * and their command is not processed.
 */
export function bannedUserMiddleware(): MiddlewareFn<Context> {
  return async (ctx, next) => {
    const telegramId = ctx.from?.id?.toString();
    if (!telegramId) return;

    const user = await findUserByTelegramId(telegramId);

    // If user exists and is banned, block them
    if (user?.isBanned) {
      await ctx.reply(MESSAGES.BANNED());
      return; // Stop processing
    }

    return next(); // User is not banned, continue
  };
}

/**
 * Check if a Telegram user ID belongs to an admin.
 *
 * Reads from the ADMIN_TELEGRAM_IDS environment variable.
 *
 * @param telegramId - The Telegram user ID to check
 * @returns true if the user is an admin
 */
export function isAdmin(telegramId: string): boolean {
  const adminIds = getAdminIds();
  return adminIds.includes(telegramId);
}

/**
 * Middleware that restricts a command to admins only.
 *
 * Usage in command handler:
 *   if (!isAdmin(ctx.from.id.toString())) {
 *     return ctx.reply(MESSAGES.ADMIN_ONLY());
 *   }
 */
export function requireAdmin(): MiddlewareFn<Context> {
  return async (ctx, next) => {
    const telegramId = ctx.from?.id?.toString();
    if (!telegramId) return;

    if (!isAdmin(telegramId)) {
      await ctx.reply(MESSAGES.ADMIN_ONLY());
      return;
    }

    return next();
  };
}
