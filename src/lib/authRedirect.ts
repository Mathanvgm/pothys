/**
 * Validates and returns a safe relative URL for post-authentication redirects,
 * preventing open-redirect security vulnerabilities.
 */
export function getValidRedirect(redirectParam: string | null | undefined, defaultUrl = '/'): string {
  if (!redirectParam) return defaultUrl;
  try {
    const decoded = decodeURIComponent(redirectParam).trim();
    if (decoded.startsWith('/') && !decoded.startsWith('//') && !decoded.includes('://')) {
      return decoded;
    }
  } catch {
    // Malformed URI string fallback
  }
  return defaultUrl;
}
