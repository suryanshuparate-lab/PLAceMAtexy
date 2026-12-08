export function isValidDateString(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  const parsed = new Date(y, m - 1, d);
  return (
    parsed.getFullYear() === y &&
    parsed.getMonth() === m - 1 &&
    parsed.getDate() === d
  );
}

export function isValidUrl(url: string): boolean {
  if (!url.trim()) return true; // Optional URLs are allowed when empty
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidEmail(email: string): boolean {
  if (!email.trim()) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isPositiveNumber(value: unknown): boolean {
  const num = Number(value);
  return !Number.isNaN(num) && Number.isFinite(num) && num > 0;
}

export function isNonNegativeNumber(value: unknown): boolean {
  const num = Number(value);
  return !Number.isNaN(num) && Number.isFinite(num) && num >= 0;
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
