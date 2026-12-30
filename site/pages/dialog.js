import { ANY, BUTTONS, el, I, bar, chip, tab, enter, propControls, given, attr, safe, quote, fourWays, imports, sheets, tag, rest, press, button, KEYS, keycap, similarTiles, stateTiles, behaviourTiles, pageOf } from '../site.js';
import { smallScreen } from '../small-screen.js';
import { textField } from '../../src/text-field/text-field-html.js';
import { P } from './popover.js';
import { DR } from './drawer.js';
import { TO } from './toast.js';
import { T } from './text-field.js';
import { A } from './text-area.js';

const CROSS = `<button type="button" class="crumb-button crumb-dialog-close" data-variant="ghost" data-size="small" data-icon-only data-close aria-label="Close"><span class="crumb-button-label">${I.cross}</span></button>`;
/** What's inside a dialog or a drawer */
export const parts = ({ title, description, content, actions, cross = true, form }) => { const t = form ? 'form' : 'div'; return `<${t} class="crumb-dialog-form"><div class="crumb-dialog-head"><h2 class="crumb-dialog-title">${title}</h2>${description ? `<p class="crumb-dialog-text">${description}</p>` : ''}</div>${content ? `<div class="crumb-dialog-content">${content}</div>` : ''}${actions ? `<div class="crumb-dialog-actions">${actions}</div>` : ''}</${t}>${cross ? CROSS : ''}`; };
/** A dialog held open, for examples */
export const D = (o, size = 'small') => `<div class="crumb-dialog" role="group" aria-label="${o.title}" data-size="${size}" data-open>${parts(o).replace(/<(\/?)h2/g, '<$1div')}</div>`;
const cancel = button('Cancel', { variant: 'ghost', close: true });
export const DELETE = { title: 'Delete the file?', description: 'This can’t be undone.', actions: cancel + button('Delete', { variant: 'danger', close: true }), cross: false };
/** The page behind it, for the example at the top. `opener` is the button on it */
export const pageBehind = opener => `<div class="lines"><div class="page-top">${bar('30%', 12)}${opener}</div>${[92, 86, 90, 64, 0, 88, 93, 80, 58].map(w => bar(w + '%')).join('')}</div>`;
/** A small page with a window over it, for pictures. `opener` is a button on the page */
export const over = (win, opener = '') => `<div class="behind screen"><div class="lines"><div class="page-top">${bar('40%', 12)}${opener}</div>${[90, 74, 82, 50].map(w => bar(w + '%')).join('')}</div>${win}</div>`;
/** The same, to play. `open` opens and closes it, from the button on the page */
export const playable = (win, opener) => {
  const d = el('div', '', over(win, opener)).firstChild; d.win = d.querySelector('.crumb-dialog'); d.opener = d.querySelector('.lines .crumb-button'); d.content = d.querySelector('.crumb-dialog-content');
  d.open = yes => {
    // It grows from the middle of the button, the same as the real one
    if (d.opener && d.win.offsetWidth) { const b = d.opener.getBoundingClientRect(), p = d.getBoundingClientRect(); d.win.style.setProperty('--x', b.left + b.width / 2 - p.left - d.win.offsetLeft + 'px'); d.win.style.setProperty('--y', b.top + b.height / 2 - p.top - d.win.offsetTop + 'px'); }
    d.win.toggleAttribute('data-open', yes); d.toggleAttribute('data-shut', !yes);
  };
  // Scrolls what's inside, with a hairline where there's more
  d.scroll = async to => { const c = d.content, end = c.scrollHeight - c.clientHeight, from = c.scrollTop; for (let i = 1; i <= 24; i++) { c.scrollTop = from + (to * end - from) * (.5 - Math.cos(i / 24 * Math.PI) / 2); c.toggleAttribute('data-above', c.scrollTop > 1); c.toggleAttribute('data-below', end - c.scrollTop > 1); await rest(24); } };
  return d;
};
export const shut = d => { d.open(false); return d; };
const RULES = ['Keep the clear space around the logo the same as the height of its first letter.', 'Use the full-colour version on white and on pale photos. On dark photos, use the white one.', 'Don’t stretch it, turn it, add a shadow or change its colours.', 'The smallest it can be is 24 high on a screen and 8 millimetres in print.', 'Put it in the top left corner on websites, and the bottom right on posters.', 'If a partner’s logo sits beside it, both are the same height with a gap the width of one letter.', 'Send new uses to the studio before they go to print. Most are checked within two working days.'];
const paragraphs = n => RULES.slice(0, n).map(r => `<p>${r}</p>`).join('');

export default function () {
  const TITLE = 'New project';
  // The example at the top. It starts on the defaults
  const set = { title: TITLE, description: '', children: '2 fields', actions: '2 Buttons', size: 'default', role: 'dialog' }, must = () => set.role === 'alertdialog'; let it;
  // What alertdialog is for: a question that has to be answered
  const ASK = DELETE.title, WARNING = DELETE.description, asks = () => must() && !set.children, first = () => asks() ? ASK : TITLE, opener = () => asks() ? 'Delete' : TITLE;
  const t = k => safe(set[k].trim()), form = () => set.children === '2 fields';
  const stage = smallScreen('Dialog', ({ modal }, page) => {
    it?.stop(); const content = { '2 fields': T({ label: 'Project name' }) + A({ label: 'What it’s for' }), 'Long text': paragraphs() }[set.children], main = asks() ? button('Delete', { variant: 'danger', close: true }) : button(form() ? 'Create' : 'Done', { variant: 'primary', close: true }), two = cancel + main, third = button(asks() ? 'Archive' : form() ? 'Save draft' : 'Copy text');
    page.innerHTML = `${pageBehind(button(opener()))}<dialog class="crumb-dialog" data-size="${set.size}"${must() ? ' role="alertdialog"' : ''}>${parts({ title: t('title') || first(), description: t('description'), content, actions: { '1 Button': main, '2 Buttons': two, '3 Buttons': cancel + third + main }[set.actions], cross: !must() })}</dialog>`;
    it = modal(page.lastChild, { button: page.querySelector('.page-top .crumb-button') }); it.set(true);
  }, 480);
  const controls = propControls(set, k => {
    // Without a cross, there has to be a Cancel button
    const few = ['', '1 Button'].includes(set.actions); if (k === 'role' && must() && few) controls.put('actions', '2 Buttons'); if (k === 'actions' && few && must()) { controls.put('role', 'dialog'); k = 'role'; }
    // Each role shows what it's for: a question, or a short form. The words follow, unless someone has changed them
    if (k === 'role' && set.children === (must() ? '2 fields' : '')) controls.put('children', must() ? '' : '2 fields');
    if (k === 'role' || k === 'children') { if ([TITLE, ASK].includes(set.title)) controls.put('title', first()); if (['', WARNING].includes(set.description)) controls.put('description', asks() ? WARNING : ''); }
    stage.show(); add.draw();
  }, [['title', null, first], ['description', null, null, 'You can change this later'], ['children', ['', '2 fields', 'Long text']], ['size', ['small', 'default', 'large']], ['role', ['dialog', 'alertdialog']], ['actions', ['', '1 Button', '2 Buttons', '3 Buttons']]], { description: 'Keep it short. It doesn’t scroll', children: ANY, role: 'alertdialog needs a Cancel Button', actions: BUTTONS });
  const react = () => {
    const main = asks() ? '\n    <Button variant="danger" data-close onClick={deleteFile}>Delete</Button>' : form() ? '\n    <Button variant="primary" type="submit" data-close>Create</Button>' : '\n    <Button variant="primary" data-close>Done</Button>', no = '\n    <Button variant="ghost" data-close>Cancel</Button>', third = `\n    <Button onClick={${asks() ? 'archive' : form() ? 'saveDraft' : 'copyText'}}>${asks() ? 'Archive' : form() ? 'Save draft' : 'Copy text'}</Button>`, acts = { '1 Button': main, '2 Buttons': no + main, '3 Buttons': no + third + main }[set.actions];
    return imports('Button', 'Dialog', ...(form() ? ['TextField', 'TextArea'] : [])) + tag('Dialog', [`trigger={<Button>${opener()}</Button>}`, given(set, 'title') || attr('title', first()), given(set, 'description'), set.size !== 'default' && `size="${set.size}"`, must() && 'role="alertdialog"', form() && 'onSubmit={create}', acts && `actions={<>${acts}\n  </>}`], { '2 fields': '  <TextField label="Project name" />\n  <TextArea label="What it’s for" />', 'Long text': '  <p>Keep the clear space around the logo…</p>' }[set.children]);
  };
  const html = () => sheets('button', 'dialog') + `<button type="button" class="crumb-button" id="open">\n  <span class="crumb-button-label">${opener()}</span>\n</button>\n<dialog class="crumb-dialog" id="window"${set.size === 'default' ? '' : ` data-size="${set.size}"`}${must() ? ' role="alertdialog"' : ''}>\n  <div class="crumb-dialog-form">\n    <div class="crumb-dialog-head">\n      <h2 class="crumb-dialog-title">${quote(set.title.trim() || first())}</h2>\n${set.description.trim() ? `      <p class="crumb-dialog-text">${quote(set.description.trim())}</p>\n` : ''}    </div>\n${set.children ? `    <div class="crumb-dialog-content"><!-- ${form() ? 'fields' : 'text'} --></div>\n` : ''}${set.actions ? '    <div class="crumb-dialog-actions"><!-- Buttons. data-close closes it --></div>\n' : ''}  </div>\n${must() ? '' : '  <!-- the cross: a Button with the class crumb-dialog-close -->\n'}</dialog>\n\n<script type="module">\n  import { modal } from "../../src/dialog/modal.js"\n  modal(document.querySelector("#window"), { button: document.querySelector("#open") })\n</script>`;
  const add = fourWays('dialog', react, html, 'Needs modal.js. It uses the browser’s own dialog, so nothing else has to be installed.', 'Includes the usage rules, such as how to word the buttons.', 'Installs as a package. A Button with data-close also closes the dialog.');

  // Usage: this kit's own misuses
  const NEW = o => ({ title: 'Invite the client', content: T({ label: 'Email', ...o }), actions: cancel + button('Send invite', { variant: 'primary', close: true }) }), LONG = { title: 'Logo rules', content: paragraphs(4), actions: button('Done', { variant: 'primary' }) };
  const usage = [
    [D(DELETE), 'Alert dialog', `Set ${chip('role')} to alertdialog when closing it by accident would lose something. Always include Cancel.`, 'Don’t leave Cancel out. There’s no close button, so only Escape would close it.'],
    [D(NEW({ value: 'sam@example.com' })), 'Form', `Pass ${chip('onSubmit')} to Dialog, and ${chip('type="submit"')} to the main Button. Return sends it.`, `Don’t put your own form inside. The Buttons in ${chip('actions')} would be outside it.`],
    [D({ title: 'Send the invoice?', description: 'It goes to Harbour Swim Club today.', actions: cancel + button('Send', { variant: 'primary' }) }), 'Buttons', 'Put the main Button last, and the safe one first.', `Don’t put Delete first with ${chip('role')} set to alertdialog. The first one has the focus when it opens.`],
    [D({ title: 'Share “Logo final”', description: 'Anyone with the link can see it.', actions: button('Copy link') + button('Done', { variant: 'primary', close: true }) }), 'Closing', `Add ${chip('data-close')} to a Button that should also close it, such as Done.`, 'Don’t expect every Button to close it. Without that, the dialog stays open.'],
    [D(LONG).replace('crumb-dialog-content"', 'crumb-dialog-content" data-below'), 'Long content', `Put it in ${chip('children')}. It scrolls between the title and the Buttons.`, `Don’t put it in ${chip('description')}. That doesn’t scroll.`],
    [D({ title: 'Leave this project?', description: 'You can be invited again.', actions: cancel + button('Leave', { variant: 'primary' }) }), 'Size', `Use ${chip('small')} for a question, and ${chip('large')} only for something wide, such as a table.`, `Don’t use ${chip('large')} for a question. The Buttons end up far from the words.`],
  ];
  const similar = similarTiles('Dialog', [
    [D(DELETE), 'Dialog', '', 'A question that has to be answered first, or a short form'],
    [over(DR({ title: 'Feedback', description: '2 comments', content: '<p>Can we see it on the packaging?</p>' })), 'Drawer', '', 'Detail or a longer form, with the page still in view'],
    [P({ title: 'Shared with 3 people', description: 'Mia, Tom and Ana can open this file.' }), 'Popover', '', 'A small task next to its button. The rest of the page still works'],
    [TO({ title: 'File deleted', action: 'Undo' }), 'Toast', '', 'Something that can be undone. Do it, then offer Undo'],
  ]);
  const states = stateTiles(['one'], [
    ['Closed', 'The default. Only the button shows', [], () => shut(playable(D(NEW()), button('Invite')))],
    ['Open', 'The page behind is dimmed', ['open'], () => playable(D(NEW()), button('Invite'))],
  ], 'windows');

  // Behaviour. Each picture rests on its result. Play goes back to the start and runs it once
  const OPEN = button('Delete'), scene = (o, words = OPEN) => playable(D(o), words), look = (n, v) => v ? n.dataset.look = v : delete n.dataset.look;
  const asked = scene(DELETE), tabbed = scene(DELETE), long = scene(LONG, button('Logo rules')); long.content.dataset.below = '';
  const ring = i => [...tabbed.win.querySelectorAll('.crumb-button')].forEach((b, n) => look(b, n === i && 'focus')); ring(0); keycap(tabbed, tab);
  const wrong = scene(NEW({ error: 'Add their email' }), button('Invite')), box = wrong.win.querySelector('.crumb-field'), api = textField(box); look(box, 'focus');
  const behaviour = behaviourTiles([
    ['Opening it', 'The dialog scales up from its button, and the page behind dims and can’t be used.', scene(DELETE), async d => { d.open(false); await rest(900); await press(d.opener); d.open(true); await rest(500); }, 'window'],
    ['Closing it', `The close button, Escape, pressing outside, or any Button with ${chip('data-close')} closes it.`, shut(scene({ ...DELETE, cross: true })), async d => { d.open(true); await rest(1100); await press(d.win.querySelector('.crumb-dialog-close')); d.open(false); await rest(500); }, 'window'],
    ['Pressing outside', `With ${chip('role')} set to alertdialog, it stays open and scales up briefly.`, asked, async d => { await rest(200); for (let i = 0; i < 2; i++) { d.win.dataset.nudge = ''; await rest(380); delete d.win.dataset.nudge; await rest(400); } }, 'window'],
    ['Moving with Tab', 'Focus stays inside. After the last control, it returns to the first.', tabbed, async d => { d.lift(); ring(1); await rest(900); await d.type(() => ring(0)); await rest(400); }, 'window'],
    ['Scrolling it', 'The title and Buttons stay in view. A hairline marks the hidden part.', long, async d => { await rest(200); await d.scroll(1); await rest(700); await d.scroll(0); await rest(200); }, 'window'],
    ['Submitting with errors', 'The dialog stays open and focus moves to the first invalid field.', wrong, async d => { api.setError(''); look(box); await rest(1100); await press(d.win.querySelector('[data-variant="primary"]')); api.setError('Add their email'); look(box, 'focus'); await rest(500); }, 'window'],
  ]);

  return pageOf({
    top: { title: 'Dialog', lead: 'A window over the page, for something that has to be done or answered first.', md: 'dialog.md', stage, controls },
    add, usage, tall: true,
    similar: ['Choose by whether the page has to wait.', similar],
    states: ['A chip names the prop that sets the state.', states],
    behaviour,
    access: [
      [tab, 'Moves through the controls inside'], [KEYS.escape, 'Closes the dialog. An open list inside closes first'], [enter, 'Submits the form'],
      ['Screen readers', 'Read the title and description when it opens. The page behind is hidden'],
      ['Focus', 'Moves to the first text field, except on touch. Returns to the button on close'],
      ['High contrast', 'Adds an outline with <code class="chip">prefers-contrast: more</code>'], ['Reduced motion', 'The dialog fades in without scaling'],
    ],
    props: [
      ['trigger', 'Button', null, 'Button that opens it. Not needed when <code class="chip">open</code> is set'],
      ['title', 'ReactNode', 'Required', 'Heading. Also the name read by screen readers'],
      ['description', 'ReactNode', null, 'Text under the title'],
      ['children', 'ReactNode', null, 'Any content, such as fields or text. Scrolls when it’s long'],
      ['size', '"small" | "default" | "large"', '"default"', 'Width: 384, 480 or 720. Never wider than the screen'],
      ['role', '"dialog" | "alertdialog"', '"dialog"', 'alertdialog removes the close button, and pressing outside doesn’t close it'],
      ['actions', 'ReactNode', null, 'Up to three Buttons at the bottom, with the main one last. They wrap when there’s no room'],
      ['onSubmit', '(event) => void', null, 'Wraps the content in a form. Called on submit'],
      ['open', 'boolean', null, 'Controlled value. Use with <code class="chip">onOpenChange</code>'],
      ['onOpenChange', '(open) => void', null, 'Called when it opens or closes'],
      ['labels', '{ close }', 'English', 'Overrides the close button’s screen reader label, for translation'],
    ],
  });
}
