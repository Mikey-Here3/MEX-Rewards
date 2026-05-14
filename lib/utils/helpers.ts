// ============================================
// MEX Rewards Bot - Helper Functions
// ============================================
// Small utility functions used across the app.
// Each function does ONE thing well.

import { customAlphabet } from "nanoid";
import { REFERRAL } from "./constants";

/**
 * Generate a unique referral code.
 *
 * What is nanoid?
 * It's a library that generates short, random, unique strings.
 * We customize it to only use uppercase letters and numbers
 * so the codes are easy to read and share.
 *
 * Example output: "K7X2M9AB"
 */
const generateId = customAlphabet(REFERRAL.CODE_ALPHABET, REFERRAL.CODE_LENGTH);

export function generateReferralCode(): string {
  return generateId();
}

/**
 * Format a duration in milliseconds to human-readable text.
 *
 * Example: 7200000ms → "2h 0m"
 * Used to show users how long until they can check in again.
 *
 * @param ms - Duration in milliseconds
 * @returns Formatted string like "5h 23m"
 */
export function formatTimeLeft(ms: number): string {
  if (ms <= 0) return "0m";

  const hours = Math.floor(ms / (1000 * 60 * 60));
  const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}

/**
 * Format a date to a readable string.
 *
 * Example: "May 14, 2024"
 *
 * @param date - JavaScript Date object
 * @returns Formatted date string
 */
export function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/**
 * Get the rank emoji for leaderboard positions.
 *
 * Position 1 → 🥇
 * Position 2 → 🥈
 * Position 3 → 🥉
 * Position 4+ → the number
 *
 * @param position - 1-based rank position
 * @returns Emoji or number string
 */
export function getRankEmoji(position: number): string {
  switch (position) {
    case 1: return "🥇";
    case 2: return "🥈";
    case 3: return "🥉";
    default: return `${position}.`;
  }
}

/**
 * Sanitize user input to prevent injection attacks.
 *
 * Why? Users can send ANY text to the bot. If we put it
 * directly into a database query or HTML, malicious users
 * could inject harmful code. This function removes dangerous
 * characters.
 *
 * @param input - Raw user input string
 * @returns Cleaned string safe for display
 */
export function sanitizeInput(input: string): string {
  return input
    .replace(/[<>]/g, "")        // Remove HTML brackets
    .replace(/[&]/g, "&amp;")    // Escape ampersands
    .trim()                       // Remove leading/trailing spaces
    .slice(0, 500);              // Limit length to prevent abuse
}

/**
 * Check if a string is a valid Telegram user ID.
 * Telegram IDs are positive integers.
 *
 * @param id - String to validate
 * @returns true if valid
 */
export function isValidTelegramId(id: string): boolean {
  return /^\d+$/.test(id) && parseInt(id) > 0;
}

/**
 * Parse admin Telegram IDs from the environment variable.
 *
 * The .env file stores them as: ADMIN_TELEGRAM_IDS=123,456,789
 * This function splits them into an array: ["123", "456", "789"]
 *
 * @returns Array of admin Telegram ID strings
 */
export function getAdminIds(): string[] {
  const adminIds = process.env.ADMIN_TELEGRAM_IDS || "";
  return adminIds
    .split(",")
    .map((id) => id.trim())
    .filter((id) => id.length > 0);
}
