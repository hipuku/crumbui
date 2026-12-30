// The Tokens page. The values are read from src/tokens.css, so they're always the real ones. Only what each token is for is written here
/** Every token in the CSS, as { light: Map, dark: Map, other: Map }. Names are without --crumb- */
export function values(css) {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, ''), out = {};
  for (const [, selector, body] of clean.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const which = selector.includes('dark') ? 'dark' : selector.includes('light') ? 'light' : 'other';
    out[which] = new Map([...body.matchAll(/--crumb-([\w-]+):([^;]+);/g)].map(([, name, value]) => [name, value.trim()]));
  }
  return out;
}

const COLOURS = {
  'Backgrounds': {
    'color-bg': 'The page', 'color-surface': 'Cards and panels', 'color-sunken': 'A part inside a card that sits lower, such as the track of a Segmented control', 'color-field': 'Inside fields', 'color-floating': 'Dialogs, lists, popovers and toasts', 'color-scrim': 'Dims the page behind a dialog',
  },
  'Text and lines': {
    'color-ink': 'Main text, primary Buttons and tooltips', 'color-muted': 'Text that matters less, such as descriptions', 'color-on-ink': 'Text on ink', 'color-disabled-text': 'Text of a disabled control', 'color-line': 'Lines between things', 'color-line-field': 'The edge of checkboxes, radios and switches',
  },
  'Blue': {
    'color-blue': 'Links, and controls that are on', 'color-blue-tint': 'Selected rows in a Table', 'color-focus': 'The ring around what has the keyboard focus',
  },
  'Buttons': {
    'color-raised': 'Secondary', 'color-raised-hover': 'Secondary, on hover', 'color-raised-press': 'Secondary, held down', 'color-primary-hover': 'Primary, on hover', 'color-primary-press': 'Primary, held down', 'color-danger': 'Danger, and the edge of a field with an error', 'color-danger-hover': 'Danger, on hover', 'color-danger-press': 'Danger, held down', 'color-on-danger': 'Text on danger',
  },
  'See-through greys': {
    'color-ghost-hover': 'Ghost, on hover', 'color-ghost-press': 'Ghost and rows, held down', 'color-row-hover': 'Rows, on hover', 'color-selected': 'The page that’s open, in Side navigation and Pagination', 'color-fill': 'Shapes with no meaning of their own, such as Skeleton and a neutral Badge', 'color-disabled-bg': 'Disabled controls', 'color-hover': 'The highlighted option in a list. The only one here that isn’t see-through',
  },
  'Status': {
    'color-info-bg': 'Info', 'color-info-text': 'Text on info', 'color-success-bg': 'Success', 'color-success-text': 'Text on success', 'color-warning-bg': 'Warning', 'color-warning-text': 'Text on warning', 'color-error-bg': 'Error', 'color-error-text': 'Text on error, and error messages',
  },
  'Code': {
    'color-code-bg': 'Behind code', 'color-code-text': 'Code', 'color-code-quiet': 'Comments and brackets', 'color-code-tag': 'Tags', 'color-code-name': 'Attributes', 'color-code-quote': 'Text in quotes', 'color-code-keyword': 'Keywords, such as import', 'color-code-value': 'Your own values',
  },
};
const TEXT = { 'text-display': 'Page titles', 'text-title': 'Titles inside a page', 'text-heading': 'Section headings', 'text-lead': 'The first sentence of a page', 'text-strong': 'Names and small titles', 'text-body': 'Everything else', 'text-small-strong': 'Small Buttons', 'text-small': 'Descriptions and errors', 'text-label': 'Badges and group titles', 'text-caption': 'The label on a Divider', 'text-code': 'Blocks of code', 'text-code-chip': 'Code in a sentence' };
const SPACE = { 'space-2': 'Between lines that belong together', 'space-4': 'Between an icon and its small label', 'space-8': 'Between a field and its label', 'space-12': 'Inside fields and rows', 'space-16': 'Inside cards, and between controls', 'space-20': 'Inside a large Button', 'space-24': 'Inside dialogs, and cards with a table', 'space-32': 'Between groups', 'space-48': 'Between sections of a page' };
const HEIGHTS = { 'height-label': 'Badges and keys', 'height-small': 'Small controls', 'height-control': 'Controls', 'height-large': 'Large controls, and fields on a touch screen' };
const RADII = { 'radius-box': 'Checkboxes', 'radius-label': 'Badges and tooltips', 'radius-small': 'Small controls', 'radius-control': 'Controls', 'radius-large': 'Large controls', 'radius-menu': 'Lists and toasts', 'radius-card': 'Cards, dialogs and popovers', 'radius-round': 'Avatars, switches and radios' };
const SHADOWS = { 'shadow-thumb': ['Thumb', 'The moving piece of a Segmented control'], 'shadow-raised': ['Raised', 'Secondary Buttons'], 'shadow-card': ['Card', 'Cards that can be pressed'], 'shadow-floating': ['Floating', 'Dialogs, lists, popovers and toasts'] };
const TIMES = { 'time-press': 'Holding something down', 'time-quick': 'A colour on hover', 'time-swap': 'One thing replacing another', 'time-move': 'Something that moves or opens', 'time-settle': 'Something that moves further or changes size', 'time-turn': 'One turn of the Spinner' };
const MOTION = { 'ease-out': 'Starts fast and slows down. For nearly everything', 'ease-settle': 'Goes 1.5% too far, then comes back. For small pieces, such as the handle of a Slider', 'press-scale': 'How small a Button gets while it’s held down', 'travel': 'How far something moves as it appears', 'slow': 'Slows everything down, to look at the movement. 1 is normal speed' };
const EXTRA = { 'font-sans': 'All text', 'font-code': 'Code', 'track-display': 'Letter spacing of the display text', 'track-title': 'Letter spacing of titles', 'track-heading': 'Letter spacing of headings' };

/** What a value looks like in a table: 80ms instead of calc(80ms * …), and a name instead of var(…) */
const short = v => v.replace(/^calc\((\d+)ms.*$/, '$1 ms').replace(/^(\d+)px$/, '$1 px').replace(/^var\(--crumb-(?:color-)?([\w-]+)\)$/, 'Same as $1').replace(/ var\(--crumb-font-(\w+)\)$/, '').replace(/,(?=\S)/g, ', ');
const css = name => `--crumb-${name}`, NAME = ['Name', 'name'], USE = ['Used for', 'words'];
const table = (name, value, picture, list, all) => ({ name, tokens: picture, heads: [NAME, [value, 'set'], USE], rows: Object.entries(list).map(([k, use]) => [css(k), short(all.get(k)), use]) });

/** @param {string} source tokens.css */
export default function (source) {
  const { light, dark, other } = values(source);
  return {
    slug: 'tokens', title: 'Tokens', lead: 'Every colour, space, corner, height and time in the kit is a CSS variable. Their names start with `--crumb-`.', also: 'theme, theming, variables, css variables, colours, colors, spacing, typography, radius, shadow, elevation, motion, animation',
    sections: [
      { id: 'use', title: 'Use and change them', sub: 'Changing a token changes every component that uses it.', parts: [{ name: 'Ways to use tokens', ways: {
        'Use one': ['css', '.panel {\n  padding: var(--crumb-space-16);\n  border-radius: var(--crumb-radius-card);\n  background: var(--crumb-color-surface);\n}', 'In your own styles. Colours change by themselves in dark mode.'],
        'Change one': ['css', ':root {\n  --crumb-color-blue: #0F766E;\n}\n\n[data-theme="dark"] {\n  --crumb-color-blue: #5EEAD4;\n}', 'Import `crumbui/tokens.css` before the file with this. A colour needs both, or dark mode gets the light one. Check its contrast in both. The focus ring follows blue, but selected rows have their own: `--crumb-color-blue-tint`.'],
        'In one place': ['css', '.settings {\n  --crumb-color-blue: #0F766E;\n  --crumb-color-focus: #0F766E;\n}\n\n[data-theme="dark"] .settings {\n  --crumb-color-blue: #5EEAD4;\n  --crumb-color-focus: #5EEAD4;\n}', 'Only the components inside that element change. Here the focus ring needs its own line, because it takes its blue from the whole page.'],
      } }] },
      { id: 'colour', title: 'Colour', parts: Object.entries(COLOURS).map(([group, list]) => ({ heading: group, name: group, tokens: 'colour', heads: [NAME, ['Light', 'set'], ['Dark', 'set'], USE], rows: Object.entries(list).map(([k, use]) => [css(k), short(light.get(k)), short(dark.get(k)), use]) })) },
      { id: 'type', title: 'Text', sub: 'One token sets the weight, the size, the line height and the font. The value is the weight, then the size and line height.', parts: [table('Text styles', 'Value', 'text', TEXT, other), { ...table('Fonts and letter spacing', 'Value', '', EXTRA, other), heading: 'Fonts and letter spacing' }] },
      { id: 'space', title: 'Space', sub: 'The gaps between things, and the room inside them.', parts: [table('Space', 'Value', 'space', SPACE, other)] },
      { id: 'corners', title: 'Corners', sub: 'Bigger things have rounder corners.', parts: [table('Corners', 'Value', 'corner', RADII, other)] },
      { id: 'heights', title: 'Heights', parts: [table('Heights', 'Value', 'height', HEIGHTS, other)] },
      { id: 'shadows', title: 'Shadows', sub: 'A shadow means it can be pressed, or that it’s above the page. Things that are only for reading are flat.', parts: [{ shadows: Object.entries(SHADOWS).map(([k, [name, use]]) => [css(k), name, use]) }] },
      { id: 'movement', title: 'Movement', sub: 'When a computer asks for reduced motion, most movement becomes a fade, or stops.', parts: [{ motion: Object.keys(TIMES).map(k => [css(k), short(other.get(k))]) }, table('Times', 'Value', '', TIMES, other), { ...table('Easing and distance', 'Value', '', MOTION, other), heading: 'Easing and distance' }] },
    ],
  };
}
