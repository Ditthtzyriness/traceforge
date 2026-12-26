import test from "node:test";
import assert from "node:assert/strict";
import { redactHeaders } from "./redact.js";
test("redacts sensitive headers case-insensitively", () => {
  const result = redactHeaders({ Authorization: "Bearer secret", Accept: "application/json" }, ["authorization"]);
  assert.equal(result.Authorization, "[REDACTED]");
  assert.equal(result.Accept, "application/json");
});
