import path from "node:path";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../generated/prisma/client";

export function resolveLibSqlConfig(): { url: string; authToken?: string } {
  const defaultLocalUrl = process.env.VERCEL ? "file:/tmp/aeterna.db" : "file:./prisma/dev.db";
  const rawUrl = (process.env.DATABASE_URL || defaultLocalUrl).trim();
  const authToken = process.env.TURSO_AUTH_TOKEN?.trim() || undefined;

  if (rawUrl.startsWith("file:")) {
    const filePart = rawUrl.slice("file:".length);
    // Keep absolute paths intact; resolve relative paths against project root
    const isAbsPosix = filePart.startsWith("/");
    const isAbsWin = /^[A-Za-z]:[\\/]/.test(filePart);
    const resolved =
      isAbsPosix || isAbsWin
        ? filePart
        : path.resolve(/*turbopackIgnore: true*/ process.cwd(), filePart);
    return { url: `file:${resolved.replace(/\\/g, "/")}` };
  }

  return { url: rawUrl, authToken };
}

function createPrismaClient(): PrismaClient {
  const config = resolveLibSqlConfig();
  const adapter = new PrismaLibSql(config);
  return new PrismaClient({ adapter });
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
