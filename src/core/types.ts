export interface TraceRecord {
  id: string;
  startedAt: string;
  durationMs: number;
  method: string;
  url: string;
  statusCode: number | null;
  requestHeaders: Record<string, string | string[] | undefined>;
  responseHeaders: Record<string, string | string[] | undefined>;
  requestBytes: number;
  responseBytes: number;
  protocol: "http" | "https-tunnel";
  error?: string;
}
export interface TraceConfig {
  host: string; port: number; storageDir: string; maxBodyBytes: number;
  captureBodies: boolean; redactHeaders: string[];
}