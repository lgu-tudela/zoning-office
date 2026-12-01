/**
 * Generates a unique, human-readable application reference number.
 * Format: TUD-ZNG-YYYYMMDD-XXXXXX
 */
export function generateReferenceNumber() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');

  const charset = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const bytes = new Uint8Array(6);
    crypto.getRandomValues(bytes);
    for (let i = 0; i < 6; i += 1) {
      suffix += charset[bytes[i] % charset.length];
    }
  } else {
    for (let i = 0; i < 6; i += 1) {
      suffix += charset[Math.floor(Math.random() * charset.length)];
    }
  }

  return `TUD-ZNG-${y}${m}${d}-${suffix}`;
}
