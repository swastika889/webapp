export const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export function resolveMediaUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return pathOrUrl;
  return /^https?:\/\//i.test(pathOrUrl) ? pathOrUrl : `${API_BASE}${pathOrUrl}`;
}
