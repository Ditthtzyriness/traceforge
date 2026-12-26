#!/usr/bin/env node
import { Command } from "commander";
import chalk from "chalk";
import { writeFile, mkdir } from "node:fs/promises";
import { loadConfig } from "../core/config.js";
import { CaptureProxy } from "../capture/proxy.js";
import { JsonlStore } from "../storage/jsonl-store.js";
import { toHar } from "../exporters/har.js";

const cli = new Command();
cli.name("traceforge").description("Local-first HTTP traffic inspector").version("0.1.0");
cli.command("proxy").description("Start the local HTTP capture proxy").option("-c, --config <path>", "config file", "traceforge.config.json").action(async opts => {
  const config = await loadConfig(opts.config);
  const proxy = new CaptureProxy(config);
  await proxy.listen();
  console.log(chalk.bold.cyan("⚡ TraceForge") + chalk.gray(" · local capture proxy"));
  console.log(`Listening: ${chalk.green(`http://${config.host}:${config.port}`)}`);
  console.log(chalk.gray("HTTP requests are recorded. HTTPS CONNECT is tunnel-only; payloads remain encrypted."));
  console.log(chalk.gray("Press Ctrl+C to stop."));
  const stop = async () => { await proxy.close(); process.exit(0); };
  process.once("SIGINT", () => { void stop(); });
  process.once("SIGTERM", () => { void stop(); });
});
cli.command("list").description("List captured requests").option("-c, --config <path>", "config file", "traceforge.config.json").option("-n, --limit <number>", "maximum rows", "30").action(async opts => {
  const cfg = await loadConfig(opts.config); const rows = (await new JsonlStore(cfg.storageDir).all()).slice(-Number(opts.limit));
  if (!rows.length) { console.log(chalk.yellow("No captures yet.")); return; }
  console.log(chalk.bold("METHOD  STATUS  TIME      URL"));
  for (const r of rows) console.log(`${(r.method ?? "").padEnd(7)} ${String(r.statusCode ?? "-").padEnd(7)} ${String(r.durationMs).padEnd(9)} ${r.url}`);
});
cli.command("export").description("Export captured requests to HAR 1.2").option("-c, --config <path>", "config file", "traceforge.config.json").option("-o, --output <path>", "output file", "traceforge.har").action(async opts => {
  const cfg = await loadConfig(opts.config); const records = await new JsonlStore(cfg.storageDir).all();
  await mkdir(new URL(".", `file://${process.cwd()}/`), { recursive: true }).catch(() => undefined);
  await writeFile(opts.output, JSON.stringify(toHar(records), null, 2), { mode: 0o600 });
  console.log(chalk.green(`✓ Exported ${records.length} entries → ${opts.output}`));
});
cli.parseAsync(process.argv).catch(err => { console.error(chalk.red(String(err))); process.exitCode = 1; });
