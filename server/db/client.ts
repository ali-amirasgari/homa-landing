// server/db/client.ts
import path from "node:path";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";
import { getEnv } from "../config/env";
import * as schema from "./schema";

export type Database = NodePgDatabase<typeof schema>;
export type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0];
export type Executor = Database | Transaction;

export interface DatabaseHandle {
  db: Database;
  migrate(): Promise<void>;
  close(): Promise<void>;
}

export function connect(url: string): DatabaseHandle {
  const pool = new pg.Pool({ connectionString: url, max: 10, statement_timeout: 10_000, connectionTimeoutMillis: 5_000 });
  pool.on("error", (error) => console.error(JSON.stringify({ level: "error", message: "idle database connection failed", error: error.message })));
  const db = drizzle(pool, { schema });
  return {
    db,
    migrate: () => migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") }),
    close: () => pool.end(),
  };
}

// Next.js bundles routes and pages apart and reloads them in development. One pool for all of them lives on globalThis.
const shared = globalThis as typeof globalThis & { homaDatabase?: DatabaseHandle };

export const getDatabase = (): DatabaseHandle => (shared.homaDatabase ??= connect(getEnv().DATABASE_URL));
