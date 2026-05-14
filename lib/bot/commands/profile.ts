// ============================================
// MEX Rewards Bot - /profile Command Handler
// ============================================
// Shows a user their personal stats:
// - Name, points, rank, referrals, join date, referral link

import { Context } from "telegraf";
import {
  findUserByTelegramId,
  getUserRank,
  getReferralCount,
} from "@/lib/services/user.service";
import { formatDate } from "@/lib/utils/helpers";
import { MESSAGES } from "@/lib/utils/constants";

/**
 * Handle the /profile command.
 *
 * @param ctx - Telegraf context
 */
export async function handleProfile(ctx: Context) {
  try {
    const from = ctx.from;
    if (!from) return;

    const telegramId = from.id.toString();
    const user = await findUserByTelegramId(telegramId);

    if (!user) {
      await ctx.reply(MESSAGES.NOT_REGISTERED());
      return;
    }

    // Get additional stats
    const [rank, referralCount] = await Promise.all([
      getUserRank(user.points),
      getReferralCount(user.id),
    ]);

    const botUsername = process.env.NEXT_PUBLIC_BOT_USERNAME || "MEXRewardsBot";

    const profileText =
      `👤 **Your Profile**\n\n` +
      `📛 Name: ${user.firstName || "Not set"}${user.lastName ? " " + user.lastName : ""}\n` +
      `🆔 Username: ${user.username ? "@" + user.username : "Not set"}\n` +
      `💎 Points: ${user.points.toLocaleString()}\n` +
      `🏆 Rank: #${rank}\n` +
      `👥 Referrals: ${referralCount}\n` +
      `📅 Joined: ${formatDate(user.joinedAt)}\n\n` +
      `🔗 Your Referral Link:\nhttps://t.me/${botUsername}?start=${user.referralCode}\n\n` +
      `Share your link to earn points!`;

    await ctx.reply(profileText, { parse_mode: "Markdown" });
  } catch (error) {
    console.error("Error in /profile command:", error);
    await ctx.reply(MESSAGES.ERROR());
  }
}

/**
 * Handle the /referral command.
 * Shows the user's referral link and referral stats.
 */
export async function handleReferral(ctx: Context) {
  try {
    const from = ctx.from;
    if (!from) return;

    const telegramId = from.id.toString();
    const user = await findUserByTelegramId(telegramId);

    if (!user) {
      await ctx.reply(MESSAGES.NOT_REGISTERED());
      return;
    }

    const referralCount = await getReferralCount(user.id);
    const botUsername = process.env.NEXT_PUBLIC_BOT_USERNAME || "MEXRewardsBot";

    const referralText =
      `🔗 **Your Referral Link**\n\n` +
      `https://t.me/${botUsername}?start=${user.referralCode}\n\n` +
      `📊 **Referral Stats:**\n` +
      `👥 Friends invited: ${referralCount}\n` +
      `💰 Points earned from referrals: ${referralCount * 20}\n\n` +
      `💡 How it works:\n` +
      `1️⃣ Share your link with friends\n` +
      `2️⃣ They click it and press Start\n` +
      `3️⃣ You earn +20 pts, they earn +5 pts\n\n` +
      `The more friends you invite, the higher you climb! 🚀`;

    await ctx.reply(referralText, { parse_mode: "Markdown" });
  } catch (error) {
    console.error("Error in /referral command:", error);
    await ctx.reply(MESSAGES.ERROR());
  }
}
