// ============================================
// MEX Rewards Bot - JWT Authentication Utilities
// ============================================
// JWT (JSON Web Token) is a way to prove identity.
//
// How it works:
// 1. User proves who they are (via Telegram)
// 2. Server creates a "token" — an encrypted string containing user info
// 3. User sends this token with every request to the web dashboard
// 4. Server verifies the token is valid and reads the user info from it
//
// Think of it like a wristband at a concert — once you get in,
// you show the wristband instead of your ticket every time.

import jwt from "jsonwebtoken";
import { JwtPayload } from "@/types";

// The secret key used to sign/verify tokens.
// Like a stamp that only we have — if someone tries to fake a token,
// they won't have this stamp and we'll know it's fake.
const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret-change-me";

/**
 * Create a JWT token for a user.
 *
 * @param payload - User data to embed in the token
 * @returns Signed JWT string
 */
export function createToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: "7d",  // Token expires in 7 days
  });
}

/**
 * Verify a JWT token and extract the payload.
 *
 * @param token - The JWT string to verify
 * @returns The decoded payload, or null if invalid/expired
 */
export function verifyToken(token: string): JwtPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    return decoded;
  } catch {
    // Token is invalid, expired, or tampered with
    return null;
  }
}
