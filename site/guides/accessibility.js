import { values } from './tokens.js';

// Contrast between two of the kit's colours, worked out from tokens.css
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4);
const light = hex => rgb(hex).reduce((sum, c, i) => sum + c * [.2126, .7152, .0722][i], 0);
export const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
// [name, text, background, the least it needs]
const PAIRS = [
  ['Text on the page', 'ink', 'bg', 4.5], ['Text on a card', 'ink', 'surface', 4.5], ['Muted text on the page', 'muted', 'bg', 4.5], ['Muted text on a card', 'muted', 'surface', 4.5], ['Muted text in a field', 'muted', 'field', 4.5],
  ['Link on the page', 'blue', 'bg', 4.5], ['Link on a card', 'blue', 'surface', 4.5], ['Primary Button', 'on-ink', 'ink', 4.5], ['Danger Button', 'on-danger', 'danger', 4.5],
  ['Info', 'info-text', 'info-bg', 4.5], ['Success', 'success-text', 'success-bg', 4.5], ['Warning', 'warning-text', 'warning-bg', 4.5], ['Error', 'error-text', 'error-bg', 4.5],
  ['Edge of an empty checkbox on a card', 'line-field', 'surface', 3], ['Edge of a field with an error on a card', 'danger', 'surface', 3], ['Focus ring on the page', 'blue', 'bg', 3],
];
/** @param {string} source tokens.css */
export const ratios = source => { const all = values(source), at = (mode, a, b) => contrast(all[mode].get(`color-${a}`), all[mode].get(`color-${b}`)); return PAIRS.map(([name, a, b, need]) => ({ name, need, light: at('light', a, b), dark: at('dark', a, b) })); };
const to1 = n => `${(Math.floor(n * 10) / 10).toFixed(1)} to 1`;

export default function (source) {
  const all = values(source), edge = (mode, a, b) => contrast(all[mode].get(`color-${a}`), all[mode].get(`color-${b}`));
  return {
    slug: 'accessibility', title: 'Accessibility', lead: 'What the kit does, what’s left for you to do, and what was tested. The target is WCAG 2.2, level AA.', also: 'a11y, wcag, contrast, keyboard, screen reader, focus, aria, high contrast, reduced motion',
    sections: [
      { id: 'built', title: 'Built in', parts: [{ name: 'Built in', heads: [['Need', 'name'], ['What the kit does', 'words']], rows: [
        ['Keyboard', 'Every control works without a mouse. The keys are in the Accessibility section of each component’s page'],
        ['Focus', 'A blue ring or edge shows where the keyboard is. Dialog, Drawer, Menu and Popover take the focus when they open, and give it back when they close'],
        ['Screen readers', 'Controls are the browser’s own elements where there is one, such as a real button, checkbox or dialog. Loading, errors and toasts are read out'],
        ['Colour', 'Colour is never the only sign. A field with an error also has words, and each Callout has its own icon'],
        ['Reduced motion', 'Most movement becomes a fade, or stops, when the computer asks for it'],
        ['More contrast', 'Soft edges become darker lines when the computer asks for it'],
        ['High contrast', 'On Windows, edges and selected items use the colours of the person’s theme'],
        ['Touch', 'On touch screens, most controls can be pressed in an area at least 44 px high. Two are smaller: an option of a Segmented control is 36 px, and a Checkbox with `hideLabel` is 22 px'],
      ] }] },
      { id: 'yours', title: 'What you add', sub: 'A component can’t know these.', parts: [{ name: 'What you add', heads: [['Need', 'name'], ['What to do', 'words']], rows: [
        ['Labels', 'Give every field a `label`. Use `hideLabel` if it’s clear without one: screen readers still read it. An icon-only Button needs an `aria-label`'],
        ['Headings', 'Keep the levels in order. Set `level` on an Accordion, and on a Card with a title'],
        ['Links', 'Say where the link goes, such as “Read the brand rules”, not “Click here”'],
        ['Fields', 'Always give them a label, because their fill is pale. Put them on a Card or in a Dialog, not straight on the page'],
        ['Errors', 'Say what to do next, not only what’s wrong'],
        ['Pictures', 'Write an `alt`. Leave it empty if the picture adds nothing'],
        ['Pages', 'Give each one its own title, and set `lang` on the html element. If your app changes pages without loading, move the focus to the new one'],
        ['Your colours', 'If you change a token, check its contrast again in light and dark'],
      ] }] },
      { id: 'contrast', title: 'Contrast', sub: 'Worked out from the tokens. Text needs at least 4.5 to 1. The edge of a control needs 3 to 1.', parts: [{ name: 'Contrast', heads: [['Colours', 'name'], ['Light', 'set'], ['Dark', 'set'], ['Needs', 'set']], rows: ratios(source).map(r => [r.name, to1(r.light), to1(r.dark), `${r.need} to 1`]) },
        { heading: 'Below the target', name: 'Below the target', heads: [['Colours', 'name'], ['What happens', 'words']], rows: [
          ['A field on a card', `${edge('light', 'field', 'surface').toFixed(1)} to 1 in light and ${edge('dark', 'field', 'surface').toFixed(1)} to 1 in dark. A field has no edge until it has the focus or an error, so its label shows where it is. It gets a dark edge when the computer asks for more contrast`],
          ['Edge of an empty checkbox on the page', `${edge('light', 'line-field', 'bg').toFixed(2)} to 1 in light. Put it on a Card or in a Dialog, where it reaches 3 to 1`],
          ['Edge of a field with an error, in a dark Dialog', `${edge('dark', 'danger', 'floating').toFixed(2)} to 1. The message under the field and the field’s own colour show the error too`],
        ] }] },
      { id: 'tests', title: 'What was tested', sub: 'These tests are in the kit’s repository. They run again before each version is published. The results of each component are in the Accessibility section of its page.', parts: [
        { name: 'Tested', heads: [['Test', 'name'], ['Result', 'words']], rows: [
          ['Automatic checks', 'axe finds no problems on any page of this website, in light and dark. It can’t find everything'],
          ['Keyboard', 'Opening, choosing, closing and returning the focus work in Dialog, Menu and Popover, in the engines of Chrome, Firefox and Safari'],
          ['Contrast', 'The words in every example and picture are measured in light and dark. The lowest result is on each component’s page'],
          ['Focus', 'Tab goes through the example on every page that isn’t in its own window, and each stop can be seen'],
          ['Narrow windows', 'Every component’s page fits a window 320 px wide without scrolling sideways'],
          ['Small windows', 'Every button in a Dialog or a Drawer can be reached in a window 320 px wide and 256 px high. That’s a full screen at 400% zoom'],
        ] },
        { heading: 'Not tested yet', name: 'Not tested yet', heads: [['Test', 'name'], ['What’s missing', 'words']], rows: [
          ['Screen readers', 'VoiceOver, NVDA and TalkBack'],
          ['Real phones', 'Only phone-sized windows on a computer'],
          ['Windows', 'High contrast on a real computer'],
          ['People', 'Nobody who uses these tools every day has tried it'],
        ] },
      ] },
    ],
  };
}
