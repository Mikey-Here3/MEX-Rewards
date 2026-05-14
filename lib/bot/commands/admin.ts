// ============================================
// MEX Rewards Bot - Admin Command Handlers
// ============================================
// Commands restricted to admin users only.
// Admin IDs are set in the ADMIN_TELEGRAM_IDS env variable.

import { Context } from "telegraf";
import { isAdmin } from "@/lib/bot/middleware/auth";
import { findUserByTelegramId, setUserBanned, getAllActiveTelegramIds } from "@/lib/services/user.service";
import { addPoints, removePoints } from "@/lib/services/points.service";
import { getAnalyticsSummary } from "@/lib/services/analytics.service";
import { TransactionType } from "@/types";
import { MESSAGES } from "@/lib/utils/constants";
import { isValidTelegramId } from "@/lib/utils/helpers";

// Admin check helper
function checkAdmin(ctx: Context): boolean {
  const telegramId = ctx.from?.id?.toString();
  if (!telegramId || !isAdmin(telegramId)) {
    ctx.reply(MESSAGES.ADMIN_ONLY());
    return false;
  }
  return true;
}

/** /addpoints <telegramId> <amount> */
export async function handleAddPoints(ctx: Context) {
  try {
    if (!checkAdmin(ctx)) return;
    const message = ctx.message;
    if (!message || !("text" in message)) return;

    const parts = message.text.split(" ");
    if (parts.length < 3) {
      await ctx.reply("Usage: /addpoints <telegramId> <amount>\nExample: /addpoints 123456789 50");
      return;
    }

    const targetTelegramId = parts[1];
    const amount = parseInt(parts[2]);

    if (!isValidTelegramId(targetTelegramId) || isNaN(amount) || amount <= 0) {
      await ctx.reply("❌ Invalid input. Use: /addpoints <telegramId> <positive_number>");
      return;
    }

    const user = await findUserByTelegramId(targetTelegramId);
    if (!user) {
      await ctx.reply("❌ User not found.");
      return;
    }

    await addPoints(user.id, amount, TransactionType.ADMIN_ADD, `Admin added ${amount} points`);
    await ctx.reply(`✅ Added ${amount} points to ${user.firstName || user.username || targetTelegramId}.\nNew total: ${user.points + amount}`);
  } catch (error) {
    console.error("Error in /addpoints:", error);
    await ctx.reply(MESSAGES.ERROR());
  }
}

/** /removepoints <telegramId> <amount> */
export async function handleRemovePoints(ctx: Context) {
  try {
    if (!checkAdmin(ctx)) return;
    const message = ctx.message;
    if (!message || !("text" in message)) return;

    const parts = message.text.split(" ");
    if (parts.length < 3) {
      await ctx.reply("Usage: /removepoints <telegramId> <amount>");
      return;
    }

    const targetTelegramId = parts[1];
    const amount = parseInt(parts[2]);

    if (!isValidTelegramId(targetTelegramId) || isNaN(amount) || amount <= 0) {
      await ctx.reply("❌ Invalid input.");
      return;
    }

    const user = await findUserByTelegramId(targetTelegramId);
    if (!user) {
      await ctx.reply("❌ User not found.");
      return;
    }

    await removePoints(user.id, amount, TransactionType.ADMIN_REMOVE, `Admin removed ${amount} points`);
    await ctx.reply(`✅ Removed ${amount} points from ${user.firstName || targetTelegramId}.`);
  } catch (error) {
    console.error("Error in /removepoints:", error);
    await ctx.reply(MESSAGES.ERROR());
  }
}

/** /ban <telegramId> */
export async function handleBan(ctx: Context) {
  try {
    if (!checkAdmin(ctx)) return;
    const message = ctx.message;
    if (!message || !("text" in message)) return;

    const parts = message.text.split(" ");
    if (parts.length < 2) {
      await ctx.reply("Usage: /ban <telegramId>");
      return;
    }

    const targetTelegramId = parts[1];
    if (!isValidTelegramId(targetTelegramId)) {
      await ctx.reply("❌ Invalid Telegram ID.");
      return;
    }

    await setUserBanned(targetTelegramId, true);
    await ctx.reply(`🚫 User ${targetTelegramId} has been banned.`);
  } catch (error) {
    console.error("Error in /ban:", error);
    await ctx.reply(MESSAGES.ERROR());
  }
}

/** /unban <telegramId> */
export async function handleUnban(ctx: Context) {
  try {
    if (!checkAdmin(ctx)) return;
    const message = ctx.message;
    if (!message || !("text" in message)) return;

    const parts = message.text.split(" ");
    if (parts.length < 2) {
      await ctx.reply("Usage: /unban <telegramId>");
      return;
    }

    await setUserBanned(parts[1], false);
    await ctx.reply(`✅ User ${parts[1]} has been unbanned.`);
  } catch (error) {
    console.error("Error in /unban:", error);
    await ctx.reply(MESSAGES.ERROR());
  }
}

/** /broadcast <message> */
export async function handleBroadcast(ctx: Context) {
  try {
    if (!checkAdmin(ctx)) return;
    const message = ctx.message;
    if (!message || !("text" in message)) return;

    const broadcastText = message.text.replace("/broadcast ", "").trim();
    if (!broadcastText) {
      await ctx.reply("Usage: /broadcast <your message>");
      return;
    }

    const telegramIds = await getAllActiveTelegramIds();
    let sent = 0;
    let failed = 0;

    for (const id of telegramIds) {
      try {
        await ctx.telegram.sendMessage(id, `📢 **Announcement**\n\n${broadcastText}`, { parse_mode: "Markdown" });
        sent++;
        // Telegram rate limit: max 30 messages/second
        await new Promise((r) => setTimeout(r, 50));
      } catch {
        failed++;
      }
    }

    await ctx.reply(`📢 Broadcast complete!\n✅ Sent: ${sent}\n❌ Failed: ${failed}`);
  } catch (error) {
    console.error("Error in /broadcast:", error);
    await ctx.reply(MESSAGES.ERROR());
  }
}

/** /stats — Admin analytics */
export async function handleStats(ctx: Context) {
  try {
    if (!checkAdmin(ctx)) return;

    const stats = await getAnalyticsSummary();
    const statsText =
      `📊 **MEX Rewards Analytics**\n\n` +
      `👥 Total Users: ${stats.totalUsers}\n` +
      `🟢 Active Today: ${stats.activeUsersToday}\n` +
      `📅 Active This Week: ${stats.activeUsersWeek}\n` +
      `🔗 Total Referrals: ${stats.totalReferrals}\n` +
      `✅ Total Check-ins: ${stats.totalCheckIns}\n` +
      `📋 Tasks Completed: ${stats.totalTaskCompletions}`;

    await ctx.reply(statsText, { parse_mode: "Markdown" });
  } catch (error) {
    console.error("Error in /stats:", error);
    await ctx.reply(MESSAGES.ERROR());
  }
}
