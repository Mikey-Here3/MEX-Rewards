// ============================================
// MEX Rewards Bot - /start Command Handler
// ============================================
// This is the FIRST command every user sends.
// It handles:
// 1. New user registration
// 2. Referral processing (if user came via referral link)
// 3. Welcome message with instructions
//
// How Telegram deep links work:
// When someone clicks: https://t.me/MEXRewardsBot?start=ABC123
// Telegram sends to us: /start ABC123
// The "ABC123" part is called the "payload" and contains
// the referral code of the person who shared the link.

import { Context } from "telegraf";
import { findUserByTelegramId, createUser } from "@/lib/services/user.service";
import { processReferral } from "@/lib/services/referral.service";
import { seedTasks } from "@/lib/services/task.service";
import { MESSAGES, POINTS } from "@/lib/utils/constants";

/**
 * Handle the /start command.
 *
 * @param ctx - Telegraf context (contains message info, reply function, etc.)
 */
export async function handleStart(ctx: Context) {
  try {
    // Extract user info from the Telegram message
    const from = ctx.from;
    if (!from) return;

    const telegramId = from.id.toString();
    const username = from.username || undefined;
    const firstName = from.first_name || "User";
    const lastName = from.last_name || undefined;

    // Check if user already exists
    const existingUser = await findUserByTelegramId(telegramId);

    if (existingUser) {
      // User already registered — send welcome back message
      await ctx.reply(MESSAGES.WELCOME_BACK(firstName));
      return;
    }

    // --- New User Registration ---

    // Step 1: Create the user in the database
    const newUser = await createUser({
      telegramId,
      username,
      firstName,
      lastName,
    });

    // Step 2: Seed default tasks (only runs once, on first user)
    await seedTasks();

    // Step 3: Check for referral code in the /start payload
    // ctx.message is narrowed to text message type
    const message = ctx.message;
    let referralProcessed = false;

    if (message && "text" in message) {
      const text = message.text;
      // /start ABC123 → parts = ["/start", "ABC123"]
      const parts = text.split(" ");

      if (parts.length > 1) {
        const referralCode = parts[1].trim().toUpperCase();

        if (referralCode.length > 0) {
          // Process the referral
          const result = await processReferral(
            newUser.id,
            telegramId,
            referralCode
          );

          if (result.success) {
            referralProcessed = true;
          }
        }
      }
    }

    // Step 4: Send appropriate welcome message
    const botUsername = process.env.NEXT_PUBLIC_BOT_USERNAME || "MEXRewardsBot";

    if (referralProcessed) {
      // User was referred — mention the bonus
      await ctx.reply(
        `🎊 Welcome to MEX Rewards, ${firstName}!\n\n` +
        `✅ You earned +${POINTS.REFERRAL_INVITED} bonus points for joining via a referral!\n\n` +
        `📋 /tasks — Complete tasks to earn points\n` +
        `🎁 /daily — Claim daily reward (+${POINTS.DAILY_CHECKIN} pts)\n` +
        `🏆 /leaderboard — See top earners\n` +
        `👤 /profile — View your profile\n` +
        `🔗 /referral — Get your referral link\n\n` +
        `💡 Your referral link:\nhttps://t.me/${botUsername}?start=${newUser.referralCode}\n\n` +
        `Share it with friends to earn +${POINTS.REFERRAL_INVITER} points per invite!`
      );
    } else {
      // Normal registration
      await ctx.reply(
        MESSAGES.WELCOME(firstName, newUser.referralCode, botUsername)
      );
    }
  } catch (error) {
    console.error("Error in /start command:", error);
    await ctx.reply(MESSAGES.ERROR());
  }
}
