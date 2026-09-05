export const OFFICIAL_IGOT_PORTAL_URL = 'https://igotkarmayogi.gov.in/';
export const OFFICIAL_IGOT_EXPLORE_URL = 'https://igotkarmayogi.gov.in/';

/**
 * Validates whether a URL is a legitimate, well-formed external HTTP or HTTPS URL.
 * Strictly guards against undefined, null, empty strings, malformed strings,
 * and placeholder / template strings.
 */
export function isValidHttpUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;

  const lower = trimmed.toLowerCase();

  // Guard against template / fake placeholder patterns
  if (
    lower.includes('placeholder') ||
    lower.includes('sample') ||
    lower.includes('dummy') ||
    lower.includes('example.com') ||
    lower.includes('/igot-stat-') ||
    lower.includes('/igot-tech-') ||
    lower.includes('/igot-gov-') ||
    lower.includes('/igot-beh-') ||
    lower.includes('${') ||
    lower.includes('{courseid}') ||
    lower.includes('fake') ||
    lower === '#' ||
    lower.startsWith('javascript:')
  ) {
    return false;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
