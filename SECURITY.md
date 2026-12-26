# Security Policy

## Supported versions

Security fixes target the latest version on the default branch.

## Scope and safe use

TraceForge is intended for debugging software and services you own or are authorized to test. The proxy binds to loopback by default. HTTPS CONNECT is currently passed through without decryption.

Do not expose the proxy to public networks. Do not use it to intercept third-party traffic without authorization. Do not install certificates from unknown sources or disable certificate validation.

## Reporting a vulnerability

Please do not publish credentials, private captures, or exploit details in a public issue. Contact the repository owner privately through GitHub's security reporting feature when available, and include affected version, impact, and reproducible steps with secrets removed.
