/** True when the driver could not open a TCP connection to Postgres. */
export function isDbConnectionError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false

  const walk = (node: unknown, depth: number): boolean => {
    if (!node || typeof node !== "object" || depth > 6) return false
    const e = node as { code?: string; cause?: unknown; errno?: number }
    if (e.code === "ECONNREFUSED" || e.code === "ENOTFOUND" || e.code === "ETIMEDOUT") {
      return true
    }
    if (e.cause) return walk(e.cause, depth + 1)
    return false
  }

  return walk(error, 0)
}