// ==========================================
// Prisma Database Connection
// Creates one reusable Prisma client.
// ==========================================

import { PrismaClient } from "@prisma/client";

// Next.js reloads files often during development.
// Reusing one client prevents extra database connections.
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Use the existing Prisma client or create the first one.
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient();

// Save the client globally during development.
if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}