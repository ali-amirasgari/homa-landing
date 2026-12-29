// api/src/cli/create-owner.ts
// Creates the first owner, or gives an existing user a new password and the owner role.
//   npm run owner:create -- ali
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { connect } from "../db/client.js";
import { sessions, users } from "../db/schema.js";
import { loadEnv } from "../config/env.js";
import { hashPassword } from "../modules/auth/password.js";
import { createUserInput } from "../modules/users/user.validation.js";
import { eq } from "drizzle-orm";

async function askHidden(question: string): Promise<string> {
  process.stdout.write(question);
  const silent = new Writable({ write: (_chunk, _encoding, done) => done() });
  const reader = createInterface({ input: process.stdin, output: silent, terminal: process.stdin.isTTY });
  const answer = await reader.question("");
  reader.close();
  process.stdout.write("\n");
  return answer;
}

const name = process.argv[2] ?? "";
const password = process.env.OWNER_PASSWORD ?? (await askHidden("Password (at least 12 characters): "));
const input = createUserInput.safeParse({ username: name, displayName: process.argv[3] ?? name, role: "owner", password });
if (!input.success) {
  console.error("Usage: npm run owner:create -- <username> [display name]");
  for (const issue of input.error.issues) console.error(`- ${issue.path.join(".")}: ${issue.message}`);
  process.exit(1);
}

const database = connect(loadEnv().DATABASE_URL);
await database.migrate();
const values = { displayName: input.data.displayName, role: "owner", passwordHash: await hashPassword(password), mustChangePassword: false, isActive: true } as const;
await database.db.transaction(async (tx) => {
  const [user] = await tx.insert(users).values({ username: input.data.username, ...values }).onConflictDoUpdate({ target: users.username, set: values }).returning({ id: users.id });
  if (user) await tx.delete(sessions).where(eq(sessions.userId, user.id));
});
console.log(`Owner "${input.data.username}" is ready.`);
await database.close();
