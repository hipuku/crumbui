import { el, svg, chip, propControls, given, inside, quote, safe, fourWays, imports, sheets, tag, rest, button, tab, similarTiles, behaviourTiles, pageOf } from '../site.js';
import { ICONS } from '../../src/callout/icons.js';
import { T } from './text-field.js';
import { TO } from './toast.js';
import { D, DELETE } from './dialog.js';

const ICON = variant => svg(`<path d="${ICONS[variant]}"/>`);
/** A callout. `later` is for one that appears after the page has loaded */
export const CO = ({ variant = 'neutral', title, text, icon = true, action, later }) => `<div class="crumb-callout" data-variant="${variant}"${later ? ` role="${variant === 'error' ? 'alert' : 'status'}"` : ''}><div class="crumb-callout-row">${icon ? ICON(variant) : ''}<div class="crumb-callout-words">${title ? `<p class="crumb-callout-title">${title}</p>` : ''}${text ? `<div class="crumb-callout-text">${text}</div>` : ''}</div>${action ? `<div class="crumb-callout-end">${button(action, { size: 'small' })}</div>` : ''}</div></div>`;
const WORDS = { neutral: ['This project is archived', 'You can read it, but not change it.', 'Bring back'], info: ['The guidelines have changed', 'Version 4 has new spacing rules.', 'Read them'], success: ['The client approved everything', 'You can send the final files.', 'Send files'], warning: ['2 files need your approval', 'The client can’t see them until you do.', 'Review'], error: ['3 files didn’t upload', 'They’re over 100 MB. Make them smaller, then add them again.', 'Choose files'] };

export default function () {
  // The example at the top. It starts on the defaults
  const set = { title: WORDS.neutral[0], children: WORDS.neutral[1], variant: 'neutral', icon: true, action: false }, stage = el('div', 'callout-stage crumb-card'); let was = 'neutral';
  const t = k => set[k].trim(), draw = () => { stage.innerHTML = CO({ variant: set.variant, title: safe(t('title')), text: safe(t('children')), icon: set.icon, action: set.action && WORDS[set.variant][2] }); };
  const controls = propControls(set, k => {
    // The words follow the variant, unless someone has changed them
    if (k === 'variant') { ['title', 'children'].forEach((n, i) => { if (set[n] === WORDS[was][i]) controls.put(n, WORDS[set.variant][i]); }); was = set.variant; }
    draw(); add.draw();
  }, [['title', null, () => t('children') ? '' : WORDS[set.variant][0]], ['children', null, () => t('title') ? '' : WORDS[set.variant][1]], ['variant', ['neutral', 'info', 'success', 'warning', 'error']], ['icon'], ['action']]);
  const react = () => imports('Callout', ...(set.action ? ['Button'] : [])) + tag('Callout', [set.variant !== 'neutral' && `variant="${set.variant}"`, given(set, 'title'), !set.icon && 'icon={false}', set.action && `action={<Button size="small">${WORDS[set.variant][2]}</Button>}`], t('children') && `  ${inside(t('children'))}`);
  const html = () => sheets(...(set.action ? ['button'] : []), 'callout') + `<div class="crumb-callout"${set.variant === 'neutral' ? '' : ` data-variant="${set.variant}"`}>\n  <div class="crumb-callout-row">\n${set.icon ? `    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="${ICONS[set.variant]}" /></svg>\n` : ''}    <div class="crumb-callout-words">\n${t('title') ? `      <p class="crumb-callout-title">${quote(t('title'))}</p>\n` : ''}${t('children') ? `      <div class="crumb-callout-text">${quote(t('children'))}</div>\n` : ''}    </div>\n${set.action ? `    <div class="crumb-callout-end">\n      <button type="button" class="crumb-button" data-size="small">\n        <span class="crumb-button-label">${WORDS[set.variant][2]}</span>\n      </button>\n    </div>\n` : ''}  </div>\n</div>`;
  const add = fourWays('callout', react, html, 'No script.', 'Includes the usage rules, such as when to use Toast instead.');
  draw();

  // Usage: this kit's own misuses
  const one = o => `<div class="fill-w">${CO(o)}</div>`, file = '<div class="crumb-card"><div class="crumb-card-head"><div class="crumb-card-words"><div class="crumb-card-title">Logo final</div><p class="crumb-card-text">Version 3</p></div></div></div>';
  const usage = [
    [one({ variant: 'success', title: 'The client approved everything', text: 'You can send the final files.' }), 'Variant', `Set ${chip('variant')} by what it means: ${chip('info')} is new, ${chip('success')} worked, ${chip('warning')} needs someone, ${chip('error')} is wrong.`, 'Don’t choose one because its colour suits the page.'],
    [one({ variant: 'warning', title: '2 files need your approval' }), 'One at a time', 'Show the most important one.', 'Don’t stack several. People skip them all.'],
    [one({ variant: 'warning', title: '2 files to approve', action: 'Review' }), 'Button', `Pass one small Button to ${chip('action')}.`, 'Don’t use a primary or danger Button. It competes with the page’s main action.'],
    [one({ variant: 'info', title: 'Version 4 is here', action: 'Got it' }), 'Closing', `It has no cross. For something people only read once, pass a Got it Button to ${chip('action')}.`, 'Don’t use it for something that just happened. Use Toast.'],
    [`<div class="fill-w stack">${CO({ variant: 'error', title: '3 files didn’t upload' })}${file}</div>`, 'Appearing later', `Set ${chip('role')} to status on one that appears after the page has loaded, or to alert if it’s an error. Screen readers then read it out.`, 'Don’t set it on one that was there from the start.'],
    [one({ variant: 'info', title: 'The guidelines have changed' }), 'Icon', `Each variant has its own. Pass another to ${chip('icon')}, or false for none.`, 'Don’t pass one with its own colours. It takes the colour of the words.'],
  ];
  const similar = similarTiles('Callout', [
    [one({ variant: 'warning', title: '2 files need your approval', text: 'The client can’t see them until you do.' }), 'Callout', '', 'Something people need to know while they’re here. It stays'],
    [`<div class="fill-w">${TO({ title: 'File deleted', action: 'Undo' })}</div>`, 'Toast', '', 'Something that just happened. It goes away by itself'],
    [`<div class="mock">${T({ label: 'Email', value: 'sam@example', error: 'Add the end, such as .com' })}</div>`, 'Text field', 'error', 'One field is wrong'],
    [D(DELETE), 'Dialog', '', 'It has to be answered before anything else'],
  ]);

  // Behaviour. Each picture rests on its result. Play goes back to the start and runs it once
  const O = { variant: 'error', title: '3 files didn’t upload', later: true }, slots = el('div', 'fill-w stack', `<div class="slot">${CO(O)}</div>${file}`);
  const narrow = el('div', 'fill-w', CO({ variant: 'warning', title: '2 files to approve', action: 'Review' })), NARROW = 'width: 224px; margin-inline: auto;'; narrow.firstChild.style.cssText = NARROW;
  const behaviour = behaviourTiles([
    ['Appearing later', `With ${chip('role')} set, it makes room for itself, then its words fade in.`, slots, async d => { const s = d.querySelector('.slot'); s.innerHTML = ''; await rest(900); s.innerHTML = CO(O); await rest(900); }, 'one-col'],
    ['In a narrow space', 'The button goes under the words.', narrow, async d => { const c = d.firstChild; c.style.cssText = 'margin-inline: auto;'; await rest(900); const wide = c.offsetWidth; if (!matchMedia('(prefers-reduced-motion:reduce)').matches) c.style.transition = 'width var(--crumb-time-turn) var(--crumb-ease-out)'; c.style.width = wide + 'px'; c.offsetWidth; c.style.width = '224px'; await rest(1100); c.style.cssText = NARROW; }, 'one-col'],
  ]);

  return pageOf({
    top: { title: 'Callout', lead: 'A message that stays on the page, beside the content it refers to. Some kits call it Alert.', md: 'callout.md', stage, controls },
    add, usage,
    similar: ['Choose by how long it matters, and what it’s about.', similar],
    behaviour,
    access: [
      ['Screen readers', 'Read it in page order. With <code class="chip">role</code> set, it’s announced when it appears: at once for alert, after a pause for status'],
      [tab, 'Goes to its button'], ['Colour', 'Each variant has its own icon, and the words say what happened, so the colour is never the only sign'],
      ['High contrast', 'Adds an outline with <code class="chip">prefers-contrast: more</code>'], ['Reduced motion', 'It fades in without moving'],
    ],
    props: [
      ['title', 'ReactNode', null, 'Heading'],
      ['children', 'ReactNode', null, 'Body text'],
      ['variant', '"neutral" | "info" | "success" | "warning" | "error"', '"neutral"', 'Status, shown by colour and icon'],
      ['icon', 'ReactNode', 'true', 'Each variant has its own. Pass another to replace it, 16 by 16, or false for none'],
      ['action', 'ReactNode', null, 'A small Button, at the end'],
      ['role', '"status" | "alert"', null, 'For one that appears after the page has loaded. Screen readers read it out, and it makes room for itself. Use alert for errors'],
    ],
  });
}
