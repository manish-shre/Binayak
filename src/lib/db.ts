import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@/generated/prisma/client";

const globalForDb = globalThis as unknown as { db?: PrismaClient };

function createClient() {
  const adapter = new PrismaMariaDb({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    connectionLimit: 5,
    // MySQL 8 logins need this when the connection is not encrypted.
    allowPublicKeyRetrieval: true,
  });
  return new PrismaClient({ adapter });
}

// A client made before "prisma generate" ran does not know the new tables, so it is replaced.
export const db = globalForDb.db instanceof PrismaClient ? globalForDb.db : createClient();
if (process.env.NODE_ENV !== "production") globalForDb.db = db;
