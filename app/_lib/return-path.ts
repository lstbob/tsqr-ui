const BASE = "http://local.invalid";

export function safeReturnPath(from: string | null, fallback = "/portal"): string {
  if (!from) return fallback;
  try {
    const url = new URL(from, BASE);
    if (url.origin !== BASE || url.pathname.startsWith("//")) return fallback;
    return url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }
}
