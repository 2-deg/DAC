/** Shared auth URL helpers. */

/** Ensures a `next` target is a safe relative path (no open redirects). */
export const safeNextPath = (raw: string | null | undefined, fallback = '/'): string => {
  if (raw && raw.startsWith('/') && !raw.startsWith('//') && !raw.includes('://')) return raw
  return fallback
}
