// Shared decimal syntax and binary64 safety policy; engineering ranges belong to individual engines.
// Reject subnormal nonzero magnitudes and integers outside the safe integer range.
const MIN_NORMAL = 2 ** -1022;
export function parseCalculatorNumber(raw) {
  if (typeof raw !== 'number' && typeof raw !== 'string') return { error: 'invalid' };
  const text = String(raw).trim();
  if (!text) return { error: 'required' };
  if (!/^[+-]?(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(text)) return { error: 'invalid' };
  const cleaned = text.replace(/,/g, '');
  const value = Number(cleaned);
  if (!Number.isFinite(value) || (value === 0 && /[1-9]/.test(cleaned.split(/[eE]/)[0]))) return { error: 'range' };
  if ((value !== 0 && Math.abs(value) < MIN_NORMAL) ||
      (Number.isInteger(value) && !Number.isSafeInteger(value))) return { error: 'range' };
  return { value };
}
