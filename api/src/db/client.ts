// api/src/db/client.ts
import path from "node:path";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";
import * as schema from "./schema.js";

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
    // same relative path from src/db in development and dist/db in production
    migrate: () => migrate(db, { migrationsFolder: path.resolve(import.meta.dirname, "../../drizzle") }),
    close: () => pool.end(),
  };
}
