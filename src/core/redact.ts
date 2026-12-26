export function redactHeaders(
  headers: Record<string, string | string[] | undefined>, blocked: string[]
): Record<string, string | string[] | undefined> {
  const hidden = new Set(blocked.map(x => x.toLowerCase()));
  return Object.fromEntries(Object.entries(headers).map(([key, value]) =>
    [key, hidden.has(key.toLowerCase()) ? "[REDACTED]" : value]));
}