/**
 * Utility to resolve the public shareable URL for teachers and MGMP.
 * Avoids sharing developer preview URLs (-dev-) which trigger Google 403 Forbidden.
 */

export const PUBLIC_HOSTED_APP_URL =
  'https://ais-pre-vsy3cbugzeqx5xaoxlwbl6-884557108858.asia-southeast1.run.app';

export function getPublicShareUrl(): string {
  if (typeof window === 'undefined') {
    return PUBLIC_HOSTED_APP_URL;
  }

  const origin = window.location.origin;

  // In AI Studio developer preview, origin contains '-dev-'.
  // Sharing '-dev-' URLs with external users causes Google 403 error (broken robot).
  // Always convert '-dev-' to '-pre-' (the publicly accessible URL).
  if (origin.includes('-dev-')) {
    return origin.replace('-dev-', '-pre-');
  }

  // If running locally, return the production public URL
  if (origin.includes('localhost') || origin.includes('127.0.0.1')) {
    return PUBLIC_HOSTED_APP_URL;
  }

  return origin;
}
