// PHONE helpers. To support other countries later, change ONLY this file.
export function normalizePhone(input: string): string | null {
  const s = String(input || '').replace(/[\s\-()]/g, '');
  if (/^[6-9]\d{9}$/.test(s)) return '+91' + s;
  if (/^91[6-9]\d{9}$/.test(s)) return '+' + s;
  if (/^\+91[6-9]\d{9}$/.test(s)) return s;
  return null;
}
// Use in logs so full numbers never appear there.
export const maskPhone = (p: string) => p.slice(0, 3) + '*****' + p.slice(-2);
