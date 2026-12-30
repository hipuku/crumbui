// The words shown for a value: prefix, number, suffix.
const places = n => (String(n ?? '').split('.')[1] ?? '').length;

/**
 * A prefix or a suffix that's letters gets a space beside the number: 12 px, but 80%.
 * `format` changes the number itself. Without it, the number has as many decimals as the step, so its width doesn't jump
 * @param {number} value
 * @param {{ prefix?: string, suffix?: string, format?: (value: number) => string, min?: number | string, step?: number | string }} [options]
 */
export function words(value, { prefix = '', suffix = '', format, min, step } = {}) {
  if (/\p{L}$/u.test(prefix)) prefix += ' '; if (/^\p{L}/u.test(suffix)) suffix = ' ' + suffix;
  const text = format ? format(value) : value.toFixed(Math.max(places(min), places(step)));
  return prefix && text.startsWith('-') ? `-${prefix}${text.slice(1)}${suffix}` : prefix + text + suffix;   // -$5, not $-5
}
