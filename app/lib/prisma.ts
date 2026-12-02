import path from "node:path";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "../generated/prisma/client";
import { stripWrappingQuotes } from "./env";

export function resolveLibSqlConfig(): { url: string; authToken?: string } {
  const isVercel = Boolean(process.env.VERCEL);
  const defaultLocalUrl = isVercel ? "file:/tmp/aeterna.db" : "file:./prisma/dev.db";
  let rawUrl = stripWrappingQuotes(process.env.DATABASE_URL) || defaultLocalUrl;
  const authToken = stripWrappingQuotes(process.env.TURSO_AUTH_TOKEN) || undefined;

  // Vercel Serverless hanya dapat menulis ke /tmp; cegah gagal tulis jika .env lokal (file:./...) tersalin.
  if (isVercel && rawUrl.startsWith("file:")) {
    const filePart = rawUrl.slice("file:".length);
    if (!filePart.startsWith("/tmp/")) {
      rawUrl = "file:/tmp/aeterna.db";
    }
  }

  if (rawUrl.startsWith("file:")) {
    const filePart = rawUrl.slice("file:".length);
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

/**
 * Inisialisasi lazy agar error konfigurasi database saat cold start
 * tidak menjatuhkan module load route /api/health menjadi HTTP 500.
 */
export function getPrismaClient(): PrismaClient {
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = createPrismaClient();
  }
  return globalForPrisma.prisma;
}

export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getPrismaClient();
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
