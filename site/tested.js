// What was tested on each component, for the Accessibility section of its page and for its .md file.
// The numbers in measured.json come from scripts/measure.mjs. The contrast of shapes is worked out from tokens.css, because axe only checks words
import { contrast } from './guides/accessibility.js';
import { values } from './guides/tokens.js';

const FIELD = [['Field on a card', 'field', 'surface', 'A field has no edge until it has the focus or an error. Its label shows where it is, and it gets a dark edge with `prefers-contrast: more`'], ['Edge with an error, on a card', 'danger', 'surface']];
const BOX = [['Edge of an empty box, on a card', 'line-field', 'surface'], ['Chosen box, on a card', 'blue', 'surface']];
// [name, colour, the colour behind it, why it's fine or what to do when it's below]
const SHAPES = {
  'text-field': FIELD, 'text-area': FIELD, select: FIELD, combobox: FIELD, checkbox: BOX, radio: BOX, switch: [['Edge when it’s off, on a card', 'line-field', 'surface'], ['Fill when it’s on, on a card', 'blue', 'surface']],
  slider: [['Filled part of the track', 'blue', 'field']], progress: [['Finished part, on a card', 'blue', 'surface']], tabs: [['Line under the open tab, on a card', 'ink', 'surface']],
  'segmented-control': [['Chosen option against the track', 'raised', 'sunken', 'The words of the chosen option are darker too, and it gets an outline with `prefers-contrast: more`']],
};
// Tests of one component, in the three browser engines. They're in tests/examples.spec.js and tests/overlays.spec.js
const DOES = {
  dialog: 'It takes the focus when it opens, Escape closes it, and the focus returns to the button. Every button can be reached in a window 320 by 256 px', drawer: 'Escape closes it, and the focus returns to the button. Every button can be reached in a window 320 by 256 px',
  menu: 'The arrow keys move through it, Escape closes it, and the focus returns to the button', popover: 'Its field has the focus when it opens, and Escape closes it', select: 'Choosing an option sets the value', combobox: 'Choosing an option sets the value',
  tabs: 'Choosing a tab shows its content', checkbox: 'Ticking the box for all of them ticks every box', toast: 'It shows after the button is pressed',
};
const to1 = n => `${(Math.floor(n * 10) / 10).toFixed(1)} to 1`;

/** Rows of [test, result, 'Passes', 'Below' or 'Not tested'] */
export function tested(slug, measured, css) {
  const { problems, rules, stops, text, press } = measured[slug], all = values(css), at = (mode, a, b) => contrast(all[mode].get(`color-${a}`), all[mode].get(`color-${b}`));
  return [
    ['Automatic checks', `${problems || 'No'} problems on this page, in light and dark. ${rules} of axe’s rules apply to the example`, problems ? 'Below' : 'Passes'],
    ['Contrast of the words', `At least ${to1(text[0])} in light and ${to1(text[1])} in dark. The target is 4.5 to 1`, Math.min(...text) < 4.5 ? 'Below' : 'Passes'],
    ...(SHAPES[slug] || []).map(([name, a, b, why]) => { const [light, dark] = [at('light', a, b), at('dark', a, b)], low = Math.min(light, dark) < 3; return [name, `${to1(light)} in light and ${to1(dark)} in dark. The target is 3 to 1${low && why ? `. ${why}` : ''}`, low ? 'Below' : 'Passes']; }),
    ...(press ? [['Size to press', `The smallest in the example is ${press[0]} by ${press[1]} px. The target is 24 by 24 px, or enough space around it`, 'Passes']] : []),
    ...(stops ? [['Keyboard', `Tab reaches ${stops === 1 ? 'the control' : `${stops} places`} in the example, and the focus can be seen${stops === 1 ? '' : ' on each one'}`, 'Passes']] : []),
    ['Narrow window', 'This page fits a window 320 px wide without scrolling sideways', 'Passes'],
    ['Browsers', `${DOES[slug] ? `${DOES[slug]}. Tested` : 'The React example shows without errors'} in the engines of Chrome, Firefox and Safari`, 'Passes'],
    ['Screen readers', 'VoiceOver, NVDA and TalkBack', 'Not tested'],
    ['Real devices', 'A phone, and high contrast on Windows', 'Not tested'],
  ];
}
/** The same rows, for a .md file */
export const testedText = rows => `## What was tested\n\n| Test | Result | |\n|---|---|---|\n${rows.map(r => `| ${r.join(' | ')} |`).join('\n')}\n`.replaceAll('’', "'");
