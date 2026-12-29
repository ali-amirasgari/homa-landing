// api/src/server.ts
import { createApp } from "./app.js";
import { loadEnv } from "./config/env.js";
import { connect } from "./db/client.js";
import { logger } from "./shared/logger.js";

const env = loadEnv();
const database = connect(env.DATABASE_URL);
await database.migrate();

const server = createApp(database.db, env).listen(env.PORT, () => logger.info("api started", { port: env.PORT }));
server.requestTimeout = 60_000; // a slow upload may take a while, but not forever
server.headersTimeout = 15_000;

let stopping = false;
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    if (stopping) return;
    stopping = true;
    server.close(() => void database.close().then(() => process.exit(0)));
  });
}
