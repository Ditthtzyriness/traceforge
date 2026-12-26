#!/usr/bin/env sh
set -eu
# Start TraceForge separately: npm start -- proxy
curl --proxy http://127.0.0.1:8787 http://httpbin.org/anything
