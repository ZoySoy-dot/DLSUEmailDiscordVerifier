import { PrismaClient } from "@prisma/client";

// In dev, Next.js hot-reloads modules and would otherwise leak a new
// PrismaClient (and its connection pool) on every reload. Stash the client on
// globalThis so subsequent reloads reuse it.
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
