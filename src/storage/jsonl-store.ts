import { mkdir, appendFile, readFile } from "node:fs/promises";
import { join } from "node:path";
import type { TraceRecord } from "../core/types.js";
export class JsonlStore {
  constructor(private readonly directory: string) {}
  private get file(): string { return join(this.directory, "traces.jsonl"); }
  async append(record: TraceRecord): Promise<void> {
    await mkdir(this.directory, { recursive: true, mode: 0o700 });
    await appendFile(this.file, JSON.stringify(record) + "\n", { mode: 0o600 });
  }
  async all(): Promise<TraceRecord[]> {
    try {
      const raw = await readFile(this.file, "utf8");
      return raw.split("\n").filter(Boolean).map(line => JSON.parse(line) as TraceRecord);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
      throw error;
    }
  }
}