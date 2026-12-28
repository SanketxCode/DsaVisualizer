export function parseNumbers(text: string, min: number, max: number, lo = -99, hi = 999): number[] | null {
  const parts = text.split(/[\s,]+/).filter(Boolean);
  if (parts.length < min || parts.length > max) return null;
  const nums = parts.map(Number);
  return nums.every((n) => Number.isInteger(n) && n >= lo && n <= hi) ? nums : null;
}
