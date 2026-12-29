// api/src/modules/files/file-storage.ts
import { randomUUID } from "node:crypto";
import { mkdir, open, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Readable } from "node:stream";

/** Port for private files. An S3-compatible adapter can replace the local one without touching the services. */
export interface FileStorage {
  save(content: Buffer): Promise<string>;
  read(key: string): Promise<Readable>;
  remove(key: string): Promise<void>;
}

export class LocalFileStorage implements FileStorage {
  private readonly root: string;

  constructor(directory: string) {
    this.root = path.resolve(directory);
  }

  async save(content: Buffer): Promise<string> {
    await mkdir(this.root, { recursive: true, mode: 0o700 });
    const key = `${randomUUID()}.pdf`;
    await writeFile(this.locate(key), content, { flag: "wx", mode: 0o600 });
    return key;
  }

  async read(key: string): Promise<Readable> {
    const handle = await open(this.locate(key), "r"); // rejects here when the file is missing, before headers are sent
    return handle.createReadStream();
  }

  async remove(key: string): Promise<void> {
    await rm(this.locate(key), { force: true });
  }

  /** Keys are generated here, but a wrong one must still never leave the folder. */
  private locate(key: string): string {
    if (!/^[0-9a-f-]{36}\.pdf$/.test(key)) throw new Error("Invalid storage key");
    return path.join(this.root, key);
  }
}
