import type { TraceRecord } from "../core/types.js";
export function toHar(records: TraceRecord[]) {
  return {
    log: {
      version: "1.2", creator: { name: "TraceForge", version: "0.1.0" },
      entries: records.map(r => ({
        startedDateTime: r.startedAt, time: r.durationMs,
        request: { method: r.method, url: r.url, httpVersion: r.protocol,
          headers: Object.entries(r.requestHeaders).map(([name, value]) => ({ name, value: String(value ?? "") })),
          queryString: [], headersSize: -1, bodySize: r.requestBytes },
        response: { status: r.statusCode ?? 0, statusText: "", httpVersion: r.protocol,
          headers: Object.entries(r.responseHeaders).map(([name, value]) => ({ name, value: String(value ?? "") })),
          content: { size: r.responseBytes, mimeType: String(r.responseHeaders["content-type"] ?? "application/octet-stream") },
          redirectURL: "", headersSize: -1, bodySize: r.responseBytes },
        cache: {}, timings: { send: 0, wait: r.durationMs, receive: 0 },
        comment: r.error ?? ""
      }))
    }
  };
}