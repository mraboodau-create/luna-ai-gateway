import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function databaseUrlWithTls() {
  const value = process.env.DATABASE_URL;
  if (!value || value.includes("sslaccept=") || !value.includes("tidbcloud.com")) return value;
  return value.includes("?") ? `${value}&sslaccept=strict` : `${value}?sslaccept=strict`;
}

export const db = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  datasources: { db: { url: databaseUrlWithTls() } }
});

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
