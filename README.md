# TraceForge

**Observe deeper. Debug smarter.**

TraceForge is a local-first HTTP traffic capture and inspection CLI for Linux and Android Termux. It starts with a deliberately small, dependency-light proxy and a portable JSONL session store.

> **Current scope (v0.1.0):** HTTP requests are forwarded and recorded. HTTPS CONNECT is passed through as an encrypted TCP tunnel. TraceForge does **not** decrypt HTTPS, generate certificates, bypass certificate pinning, or capture traffic that is not explicitly routed to its proxy.

## Features

- Local HTTP forward proxy, bound to `127.0.0.1` by default.
- HTTPS CONNECT tunnel pass-through (no TLS interception).
- Request method, URL, headers, response status/headers, byte counts and elapsed time.
- Automatic redaction of common credential headers.
- JSONL session storage with restrictive file permissions where supported.
- HAR 1.2 export and terminal request listing.
- No database daemon, cloud account, telemetry, or `.env` file required.

## Requirements

- Node.js 20 or newer
- npm

## Install

```bash
git clone https://github.com/Ditthtzyriness/traceforge.git
cd traceforge
npm install
npm run build
```

For development without building:

```bash
npm run dev -- proxy
```

## Quick start

Terminal 1:

```bash
npm start -- proxy
```

Terminal 2 — route a request through the local proxy:

```bash
curl -x http://127.0.0.1:8787 http://httpbin.org/get
```

View captures:

```bash
npm start -- list
npm start -- export --output session.har
```

Use the proxy only with systems and applications you own or are authorized to test. HTTPS traffic is tunnelled without decryption.

## Configuration

Edit `traceforge.config.json` directly:

| Key | Default | Description |
|---|---:|---|
| `host` | `127.0.0.1` | Bind address. Keep loopback unless you deliberately need LAN access. |
| `port` | `8787` | Proxy port |
| `storageDir` | `.traceforge` | Local capture directory |
| `maxBodyBytes` | `1048576` | Reserved body-capture limit for future body inspection |
| `captureBodies` | `false` | Reserved; bodies are not persisted in v0.1 |
| `redactHeaders` | common secret headers | Header names replaced before storage |

## Termux

```bash
pkg update
pkg install nodejs-lts git
git clone https://github.com/Ditthtzyriness/traceforge.git
cd traceforge
npm install
npm run build
npm start -- proxy
```

Keep the app running in the terminal. Use another Termux session for curl or your own test client.

## Architecture

```text
CLI (Commander)
   ├── Config loader
   ├── Capture proxy (HTTP forward + CONNECT tunnel)
   │      └── Header redaction
   ├── JSONL session store
   └── HAR 1.2 exporter
```

The code is split by responsibility: `core` owns shared types/configuration, `capture` handles network forwarding, `storage` persists records, and `exporters` maps records to interchange formats.

## Roadmap

- [x] Local HTTP proxy and HTTPS tunnel pass-through
- [x] Request/response metadata capture
- [x] Credential-header redaction
- [x] JSONL storage and HAR export
- [ ] Rich body inspector with strict size limits
- [ ] Search, filters, request diff and timing breakdown
- [ ] Replay with explicit confirmation
- [ ] HTTPS inspection for explicitly opted-in local test clients, with managed local CA
- [ ] Interactive terminal dashboard
- [ ] Local web dashboard and plugin API
- [ ] Automated integration/security test suite

## Security model

- Loopback binding is the default; do not expose the proxy to untrusted networks.
- HTTPS CONNECT is opaque pass-through in this release.
- Never install an untrusted root CA or disable TLS verification to make interception work.
- Secrets in configured headers are redacted before writing records.
- Captures can contain sensitive URLs and metadata. Treat `.traceforge/` and exported HAR files as private.
- Use only against targets for which you have permission.

See [SECURITY.md](SECURITY.md) for reporting guidance.

## License

MIT. See [LICENSE](LICENSE).
