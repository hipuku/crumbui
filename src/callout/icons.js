// Callout's icons, one for each variant. Each is one line, 1.5 thick, in a 16 by 16 square. The shapes differ too, not only what's inside
const CIRCLE = 'M14 8A6 6 0 1 1 2 8a6 6 0 0 1 12 0';
/** @type {Record<"neutral" | "info" | "success" | "warning" | "error", string>} */
export const ICONS = {
  neutral: 'M5 2.5h6A2.5 2.5 0 0 1 13.5 5v6a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 11V5A2.5 2.5 0 0 1 5 2.5M5.5 6.5h5M5.5 9.5h3',
  info: CIRCLE + 'M8 7.5v3M8 5.25v.01',
  success: CIRCLE + 'M5.5 8.25l1.75 1.75 3.25-3.5',
  warning: 'M7.13 2.75a1 1 0 0 1 1.74 0l5.25 9.25a1 1 0 0 1-.87 1.5H2.75a1 1 0 0 1-.87-1.5zM8 6.25v3M8 11.25v.01',
  error: 'M5.7 2h4.6L14 5.7v4.6L10.3 14H5.7L2 10.3V5.7zM8 5v3.25M8 10.75v.01',
};
