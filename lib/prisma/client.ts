// ============================================
// MEX Rewards Bot - Prisma Client Singleton
// ============================================
// This file creates ONE database connection that gets reused
// across all requests. This is critical for serverless platforms
// like Vercel.
//
// WHY A SINGLETON?
// On Vercel, each request might create a new function instance.
// Without a singleton, each request would open a NEW database
// connection. PostgreSQL has a connection limit (usually ~100).
// With many users, we'd quickly exhaust all connections and
// the app would crash.
//
// The singleton pattern ensures we reuse the same connection.
// In development, Next.js hot-reloads your code, which would
// create new PrismaClient instances each time. The globalThis
// trick prevents that.

import { PrismaClient } from "@prisma/client";

// Extend the global object to include our Prisma instance.
// This is a TypeScript trick to store the client globally.
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Create the client OR reuse the existing one.
// In production: only log errors (not every query).
// In development: log queries too for debugging.
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  });

// In development, save the client to the global object
// so it survives hot-reloads.
if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
