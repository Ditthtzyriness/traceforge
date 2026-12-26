# Contributing

1. Open an issue describing the bug or proposed change.
2. Keep changes focused and preserve the Linux/Termux compatibility goal.
3. Use strict TypeScript and Node.js built-ins where practical.
4. Never commit captures, credentials, private keys, or local config overrides.
5. Run `npm run typecheck` and `npm run build` before submitting a pull request.

Network features must default to loopback, redact secrets, and document their authorization and privacy implications.
