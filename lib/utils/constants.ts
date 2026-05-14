// ============================================
// MEX Rewards Bot - App Constants
// ============================================
// Constants are values that NEVER change during runtime.
// By putting them in one file, we can easily find and update
// them later without searching through the whole codebase.
//
// Why constants instead of magic numbers?
// Bad:  if (points > 20) ...  ← What does 20 mean?
// Good: if (points > REFERRAL_BONUS_INVITER) ... ← Crystal clear!

// --- Point Rewards ---
// How many points users earn for each action
export const POINTS = {
  DAILY_CHECKIN: 2,        // Points for daily check-in
  REFERRAL_INVITER: 20,    // Points for the person who shared the referral
  REFERRAL_INVITED: 5,     // Points for the new user who used a referral
} as const;

// --- Time Limits ---
export const TIME = {
  DAILY_COOLDOWN_HOURS: 24,         // Hours between daily check-ins
  DAILY_COOLDOWN_MS: 24 * 60 * 60 * 1000,  // Same value in milliseconds
} as const;

// --- Rate Limiting ---
// Prevents spam/abuse by limiting how fast users can send commands
export const RATE_LIMIT = {
  MAX_MESSAGES_PER_MINUTE: 30,  // Max bot commands per minute per user
  WINDOW_MS: 60 * 1000,        // Time window: 1 minute in milliseconds
} as const;

// --- Referral Codes ---
export const REFERRAL = {
  CODE_LENGTH: 8,               // Length of generated referral codes
  CODE_ALPHABET: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",  // Characters used
} as const;

// --- Leaderboard ---
export const LEADERBOARD = {
  TOP_COUNT: 10,  // How many users to show on leaderboard
} as const;

// --- Bot Messages ---
// All bot reply messages in one place for easy editing
export const MESSAGES = {
  WELCOME: (name: string, referralCode: string, botUsername: string) =>
    `🎉 Welcome to MEX Rewards, ${name}!\n\n` +
    `You've joined the MEX community! Here's what you can do:\n\n` +
    `📋 /tasks — Complete tasks to earn points\n` +
    `🎁 /daily — Claim daily reward (+${POINTS.DAILY_CHECKIN} pts)\n` +
    `🏆 /leaderboard — See top earners\n` +
    `👤 /profile — View your profile\n` +
    `🔗 /referral — Get your referral link\n\n` +
    `💡 Your referral link:\nhttps://t.me/${botUsername}?start=${referralCode}\n\n` +
    `Share it with friends to earn +${POINTS.REFERRAL_INVITER} points per invite!`,

  WELCOME_BACK: (name: string) =>
    `👋 Welcome back, ${name}! You're already registered. Here's what you can do:\n\n` +
    `📋 /tasks — Complete tasks to earn points\n` +
    `🎁 /daily — Claim daily reward (+${POINTS.DAILY_CHECKIN} pts)\n` +
    `🏆 /leaderboard — See top earners\n` +
    `👤 /profile — View your profile\n` +
    `🔗 /referral — Get your referral link`,

  REFERRAL_SUCCESS: (name: string) =>
    `🎊 You were invited by a friend! You earned +${POINTS.REFERRAL_INVITED} bonus points!\n\n` +
    `Welcome to MEX Rewards, ${name}!`,

  DAILY_SUCCESS: (points: number, total: number) =>
    `✅ Daily check-in complete!\n\n` +
    `💰 +${points} points earned\n` +
    `💎 Total points: ${total}\n\n` +
    `Come back tomorrow for more!`,

  DAILY_COOLDOWN: (timeLeft: string) =>
    `⏰ You've already checked in today!\n\n` +
    `Next check-in available in: ${timeLeft}\n\n` +
    `While you wait, try /tasks to earn more points!`,

  BANNED: () =>
    `🚫 Your account has been suspended. Contact an admin for help.`,

  RATE_LIMITED: () =>
    `⚠️ Slow down! You're sending commands too fast. Please wait a moment.`,

  ERROR: () =>
    `❌ Something went wrong. Please try again later.`,

  NOT_REGISTERED: () =>
    `📝 You haven't registered yet! Send /start to get started.`,

  ADMIN_ONLY: () =>
    `🔒 This command is for admins only.`,
} as const;
