import http from "node:http";
import net from "node:net";
import { randomUUID } from "node:crypto";
import { performance } from "node:perf_hooks";
import type { TraceConfig, TraceRecord } from "../core/types.js";
import { redactHeaders } from "../core/redact.js";
import { JsonlStore } from "../storage/jsonl-store.js";

export class CaptureProxy {
  private readonly server: http.Server;
  private readonly store: JsonlStore;
  constructor(private readonly config: TraceConfig) {
    this.store = new JsonlStore(config.storageDir);
    this.server = http.createServer((req, res) => { void this.forward(req, res); });
    this.server.on("connect", (req, client, head) => this.tunnel(req, client, head));
  }
  listen(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.server.once("error", reject);
      this.server.listen(this.config.port, this.config.host, () => {
        this.server.removeListener("error", reject); resolve();
      });
    });
  }
  close(): Promise<void> {
    return new Promise((resolve, reject) => this.server.close(err => err ? reject(err) : resolve()));
  }
  private async forward(req: http.IncomingMessage, res: http.ServerResponse): Promise<void> {
    const started = new Date().toISOString(); const clock = performance.now();
    const rawUrl = req.url ?? "/";
    let target: URL;
    try { target = new URL(rawUrl); }
    catch { res.writeHead(400); res.end("TraceForge: proxy expects an absolute URL"); return; }
    if (!["http:", "https:"].includes(target.protocol)) { res.writeHead(400); res.end("Unsupported protocol"); return; }
    if (target.protocol === "https:") { res.writeHead(501); res.end("Use CONNECT tunneling for HTTPS; payload decryption is not enabled."); return; }
    const upstream = http.request({
      hostname: target.hostname, port: Number(target.port || 80), method: req.method,
      path: target.pathname + target.search, headers: { ...req.headers, host: target.host }
    }, upstreamRes => {
      const responseHeaders = upstreamRes.headers;
      res.writeHead(upstreamRes.statusCode ?? 502, responseHeaders);
      let responseBytes = 0;
      upstreamRes.on("data", chunk => { responseBytes += Buffer.byteLength(chunk); });
      upstreamRes.pipe(res);
      upstreamRes.on("end", () => {
        const record: TraceRecord = {
          id: randomUUID(), startedAt: started, durationMs: Number((performance.now() - clock).toFixed(2)),
          method: req.method ?? "GET", url: target.toString(), statusCode: upstreamRes.statusCode ?? null,
          requestHeaders: redactHeaders(req.headers, this.config.redactHeaders),
          responseHeaders: redactHeaders(responseHeaders, this.config.redactHeaders),
          requestBytes: Number(req.headers["content-length"] ?? 0), responseBytes,
          protocol: "http"
        };
        void this.store.append(record).catch(err => process.stderr.write(`[TraceForge] storage error: ${String(err)}\n`));
      });
    });
    upstream.on("error", err => { if (!res.headersSent) res.writeHead(502); res.end("Upstream error"); });
    req.pipe(upstream);
  }
  private tunnel(req: http.IncomingMessage, client: net.Socket, head: Buffer): void {
    const [hostname, portText] = (req.url ?? "").split(":");
    const port = Number(portText || 443);
    if (!hostname || !Number.isInteger(port) || port < 1 || port > 65535) { client.end("HTTP/1.1 400 Bad Request\r\n\r\n"); return; }
    const upstream = net.connect(port, hostname, () => {
      client.write("HTTP/1.1 200 Connection Established\r\n\r\n");
      if (head.length) upstream.write(head);
      upstream.pipe(client); client.pipe(upstream);
    });
    upstream.on("error", () => client.destroy());
    client.on("error", () => upstream.destroy());
  }
}