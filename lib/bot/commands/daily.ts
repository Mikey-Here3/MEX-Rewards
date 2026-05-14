// ============================================
// MEX Rewards Bot - /daily Command Handler
// ============================================
// Awards users points for checking in daily.
// Users can only check in once every 24 hours.

import { Context } from "telegraf";
import { performDailyCheckIn } from "@/lib/services/daily.service";
import { findUserByTelegramId } from "@/lib/services/user.service";
import { MESSAGES } from "@/lib/utils/constants";

/**
 * Handle the /daily command.
 *
 * @param ctx - Telegraf context
 */
export async function handleDaily(ctx: Context) {
  try {
    const from = ctx.from;
    if (!from) return;

    const telegramId = from.id.toString();

    // Check if user is registered
    const user = await findUserByTelegramId(telegramId);
    if (!user) {
      await ctx.reply(MESSAGES.NOT_REGISTERED());
      return;
    }

    // Attempt the check-in
    const result = await performDailyCheckIn(telegramId);

    if (result.success) {
      // Check-in successful!
      const totalPoints = user.points + result.pointsEarned;
      await ctx.reply(MESSAGES.DAILY_SUCCESS(result.pointsEarned, totalPoints));
    } else if (result.message === "BANNED") {
      await ctx.reply(MESSAGES.BANNED());
    } else if (result.message === "NOT_REGISTERED") {
      await ctx.reply(MESSAGES.NOT_REGISTERED());
    } else {
      // On cooldown — show time remaining
      await ctx.reply(MESSAGES.DAILY_COOLDOWN(result.message));
    }
  } catch (error) {
    console.error("Error in /daily command:", error);
    await ctx.reply(MESSAGES.ERROR());
  }
}
