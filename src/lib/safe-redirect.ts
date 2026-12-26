export function resolveSafeRedirectTarget(
  raw: string | null | undefined,
  fallback: string,
): string {
  if (raw && raw.startsWith("/") && !raw.startsWith("//") && !raw.includes("\\")) {
    return raw;
  }
  return fallback;
}
