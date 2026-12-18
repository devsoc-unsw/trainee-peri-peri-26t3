// Small helpers for reading request input.

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

// Postgres throws on malformed ids, so check before querying.
export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID.test(value);
}

// Reads ?limit=, falling back to the default if it isn't a number and capping it at max.
export function parseLimit(value: unknown, defaultLimit: number, max: number): number {
  const limit = Number.parseInt(String(value), 10);
  if (Number.isNaN(limit)) return defaultLimit;
  return Math.min(Math.max(limit, 1), max);
}
