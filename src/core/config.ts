import { readFile } from "node:fs/promises";
import type { TraceConfig } from "./types.js";
const defaults: TraceConfig = {
  host: "127.0.0.1", port: 8787, storageDir: ".traceforge",
  maxBodyBytes: 1_048_576, captureBodies: false,
  redactHeaders: ["authorization", "cookie", "set-cookie", "x-api-key", "proxy-authorization"]
};
export async function loadConfig(path = "traceforge.config.json"): Promise<TraceConfig> {
  try {
    const parsed = JSON.parse(await readFile(path, "utf8")) as Partial<TraceConfig>;
    return { ...defaults, ...parsed, host: parsed.host ?? defaults.host,
      port: parsed.port ?? defaults.port,
      redactHeaders: parsed.redactHeaders ?? defaults.redactHeaders };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return defaults;
    throw error;
  }
}
