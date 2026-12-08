/**
 * Where to send the user after signing in or up: the `redirect` query value
 * when it is a path on this site, else `fallback`. Anything that could leave
 * the site (`//host`, `https://…`, `/\host`) is refused.
 */
export function safeRedirect(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  if (value.includes("\\") || /[\u0000-\u001f]/.test(value)) return fallback;
  return value;
}
