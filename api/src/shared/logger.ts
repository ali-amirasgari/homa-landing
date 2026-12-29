// api/src/shared/logger.ts
type Fields = Record<string, string | number | boolean | undefined>;

const write = (level: "info" | "error", message: string, fields: Fields = {}): void => {
  const entry = JSON.stringify({ time: new Date().toISOString(), level, message, ...fields });
  if (level === "error") console.error(entry);
  else console.log(entry);
};

/** One JSON line per event. Never pass names, phone numbers, passwords or tokens. */
export const logger = {
  info: (message: string, fields?: Fields): void => write("info", message, fields),
  error: (message: string, error: unknown, fields?: Fields): void =>
    write("error", message, { ...fields, error: error instanceof Error ? (error.stack ?? error.message) : String(error) }),
};
