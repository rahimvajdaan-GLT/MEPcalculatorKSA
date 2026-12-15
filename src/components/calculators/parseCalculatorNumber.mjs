// Shared decimal syntax only; engineering ranges belong to individual engines.
export function parseCalculatorNumber(raw) {
  if (typeof raw !== 'number' && typeof raw !== 'string') return { error: 'invalid' };
  const text = String(raw).trim();
  if (!text) return { error: 'required' };
  if (!/^[+-]?(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(text)) return { error: 'invalid' };
  const cleaned = text.replace(/,/g, '');
  const value = Number(cleaned);
  if (!Number.isFinite(value) || (value === 0 && /[1-9]/.test(cleaned.split(/[eE]/)[0]))) return { error: 'range' };
  return { value };
}
