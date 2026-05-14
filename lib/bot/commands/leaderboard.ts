// ============================================
// MEX Rewards Bot - /leaderboard Command Handler
// ============================================
// Shows the top 10 users ranked by points.
// Also shows the requesting user's own rank at the bottom.

import { Context } from "telegraf";
import {
  getTopUsers,
  getUserRank,
  findUserByTelegramId,
} from "@/lib/services/user.service";
import { getRankEmoji } from "@/lib/utils/helpers";
import { MESSAGES, LEADERBOARD } from "@/lib/utils/constants";

/**
 * Handle the /leaderboard command.
 *
 * @param ctx - Telegraf context
 */
export async function handleLeaderboard(ctx: Context) {
  try {
    const from = ctx.from;
    if (!from) return;

    const telegramId = from.id.toString();

    // Get top users
    const topUsers = await getTopUsers(LEADERBOARD.TOP_COUNT);

    if (topUsers.length === 0) {
      await ctx.reply("🏆 No users on the leaderboard yet. Be the first!");
      return;
    }

    // Build the leaderboard text
    let leaderboardText = "🏆 **MEX Rewards Leaderboard** 🏆\n\n";

    topUsers.forEach((user, index) => {
      const rank = index + 1;
      const emoji = getRankEmoji(rank);
      const displayName = user.firstName || user.username || "Anonymous";
      const isMe = user.telegramId === telegramId;
      const marker = isMe ? " ← You!" : "";

      leaderboardText += `${emoji} ${displayName} — ${user.points.toLocaleString()} pts${marker}\n`;
    });

    // Show the requesting user's rank if they're not in the top
    const currentUser = await findUserByTelegramId(telegramId);
    if (currentUser) {
      const isInTop = topUsers.some((u) => u.telegramId === telegramId);
      if (!isInTop) {
        const rank = await getUserRank(currentUser.points);
        leaderboardText += `\n━━━━━━━━━━━━━━━━━━\n`;
        leaderboardText += `📍 Your rank: #${rank} — ${currentUser.points.toLocaleString()} pts`;
      }
    }

    leaderboardText += `\n\n💡 Earn more points with /daily and /tasks!`;

    await ctx.reply(leaderboardText, { parse_mode: "Markdown" });
  } catch (error) {
    console.error("Error in /leaderboard command:", error);
    await ctx.reply(MESSAGES.ERROR());
  }
}
