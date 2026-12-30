import { ANY, BUTTONS, el, chip, tab, enter, propControls, given, attr, safe, quote, fourWays, imports, sheets, tag, rest, press, button, KEYS, similarTiles, stateTiles, behaviourTiles, pageOf } from '../site.js';
import { smallScreen } from '../small-screen.js';
import { parts, D, DELETE, over, pageBehind, playable, shut } from './dialog.js';
import { P } from './popover.js';
import { T } from './text-field.js';
import { S } from './select.js';
import { G } from './checkbox.js';

const HANDLE = '<span class="crumb-drawer-handle" aria-hidden="true"></span>';
/** A drawer held open, for examples */
export const DR = (o, side = 'right') => `<div class="crumb-dialog crumb-drawer" role="group" aria-label="${o.title}" data-side="${side}" data-open>${parts(o).replace(/<(\/?)h2/g, '<$1div')}${HANDLE}</div>`;
const cancel = button('Cancel', { variant: 'ghost', close: true }), DONE = button('Done', { variant: 'primary', close: true });

export default function () {
  const said = (who, what) => `<div><p class="strong">${who}</p><p>${what}</p></div>`, COMMENTS = said('Mia', 'The logo reads well at this size. Can we see it on the packaging too?') + said('Tom', 'The blue looks darker than the last version.') + said('Ana', 'Approved for the website.');
  const TITLE = 'Feedback on Logo final', EDIT = 'Edit project', trigger = () => set.children === '3 fields' ? EDIT : 'Feedback', first = () => set.children === '3 fields' ? EDIT : TITLE;
  // The example at the top. It starts on the defaults
  const set = { title: TITLE, description: '', children: 'Comments', actions: '1 Button', side: 'right', size: 'default' }; let it, still;
  const t = k => safe(set[k].trim());
  const stage = smallScreen('Drawer', ({ modal, drag }, page) => {
    it?.stop(); still?.(); const fields = set.children === '3 fields', content = { Comments: COMMENTS, '3 fields': T({ label: 'Name', value: 'Harbour Swim Club' }) + S({ label: 'Status', list: ['In review', 'Approved', 'On hold'] }) + T({ label: 'Client’s email', value: 'sam@example.com' }) }[set.children], main = fields ? button('Save', { variant: 'primary', close: true }) : DONE, two = (fields ? cancel : button('Copy link')) + main, three = button(fields ? 'Reset' : 'Export', { variant: fields ? 'ghost' : '' }) + two;
    page.innerHTML = `${pageBehind(button(trigger()))}<dialog class="crumb-dialog crumb-drawer" data-side="${set.side}" data-size="${set.size}">${parts({ title: t('title') || first(), description: t('description'), content, actions: { '1 Button': main, '2 Buttons': two, '3 Buttons': three }[set.actions] })}${HANDLE}</dialog>`;
    const d = page.lastChild; it = modal(d, { button: page.querySelector('.page-top .crumb-button') }); still = drag(d, () => it.set(false)); it.set(true);
  }, 480);
  const controls = propControls(set, k => {
    // From the bottom there's one width
    if (k === 'side' && set.side === 'bottom') controls.put('size', 'default'); if (k === 'size' && set.size === 'large' && set.side === 'bottom') controls.put('side', 'right');
    // The title follows the content, unless someone has changed it
    if (k === 'children' && [TITLE, EDIT].includes(set.title)) { controls.put('title', first()); if (set.actions) controls.put('actions', set.children === '3 fields' ? '2 Buttons' : '1 Button'); }
    stage.show(); add.draw();
  }, [['title', null, first], ['description', null, null, '3 comments'], ['children', ['', 'Comments', '3 fields']], ['side', ['right', 'left', 'bottom']], ['size', ['default', 'large']], ['actions', ['', '1 Button', '2 Buttons', '3 Buttons']]], { description: 'Keep it short. It doesn’t scroll', children: ANY, size: 'large is for left and right only', actions: BUTTONS });
  const react = () => {
    const fields = set.children === '3 fields', main = fields ? '\n    <Button variant="primary" type="submit" data-close>Save</Button>' : '\n    <Button variant="primary" data-close>Done</Button>', two = (fields ? '\n    <Button variant="ghost" data-close>Cancel</Button>' : '\n    <Button onClick={copyLink}>Copy link</Button>') + main, three = (fields ? '\n    <Button variant="ghost" onClick={reset}>Reset</Button>' : '\n    <Button onClick={exportAll}>Export</Button>') + two, acts = { '1 Button': main, '2 Buttons': two, '3 Buttons': three }[set.actions];
    return imports('Button', 'Drawer', ...(fields ? ['TextField', 'Select'] : [])) + tag('Drawer', [`trigger={<Button>${trigger()}</Button>}`, given(set, 'title') || attr('title', first()), given(set, 'description'), set.side !== 'right' && `side="${set.side}"`, set.size !== 'default' && `size="${set.size}"`, fields && 'onSubmit={save}', acts && `actions={<>${acts}\n  </>}`], { Comments: '  <Comments file="logo-final" />', '3 fields': '  <TextField label="Name" defaultValue="Harbour Swim Club" />\n  <Select label="Status">\n    <option>In review</option>\n    <option>Approved</option>\n  </Select>\n  <TextField label="Client’s email" />' }[set.children]);
  };
  const html = () => sheets('button', 'dialog', 'drawer') + `<button type="button" class="crumb-button" id="open">\n  <span class="crumb-button-label">${trigger()}</span>\n</button>\n<dialog class="crumb-dialog crumb-drawer" id="panel" data-side="${set.side}"${set.size === 'default' ? '' : ` data-size="${set.size}"`}>\n  <div class="crumb-dialog-form">\n    <div class="crumb-dialog-head">\n      <h2 class="crumb-dialog-title">${quote(set.title.trim() || first())}</h2>\n${set.description.trim() ? `      <p class="crumb-dialog-text">${quote(set.description.trim())}</p>\n` : ''}    </div>\n${set.children ? '    <div class="crumb-dialog-content"><!-- the content --></div>\n' : ''}${set.actions ? '    <div class="crumb-dialog-actions"><!-- Buttons. data-close closes it --></div>\n' : ''}  </div>\n  <!-- the cross: a Button with the class crumb-dialog-close -->\n  <span class="crumb-drawer-handle" aria-hidden="true"></span>\n</dialog>\n\n<script type="module">\n  import { modal } from "../../src/drawer/modal.js"\n  import { drag } from "../../src/drawer/drag.js"\n  const panel = document.querySelector("#panel")\n  const it = modal(panel, { button: document.querySelector("#open") })\n  drag(panel, () => it.set(false))\n</script>`;
  const add = fourWays('drawer', react, html, 'Needs Dialog’s styles and modal.js. drag.js is only for the bottom.', 'Includes the usage rules, such as when a page is better.', 'Installs as a package. A Button with data-close also closes the drawer.');

  // Usage: this kit's own misuses
  const MINI = { title: 'Feedback', description: '2 comments', content: said('Mia', 'Can we see it on the packaging?') + said('Tom', 'The blue looks darker.') }, WITH_DONE = { ...MINI, description: '', actions: DONE };
  const usage = [
    [over(DR(MINI)), 'Content', 'Use it for something about what’s on the page, such as the feedback on a file.', 'Don’t use it for a short question. Use Dialog.'],
    [over(DR(MINI, 'left')), 'Side', `Leave ${chip('side')} as right. Use left for navigation on small screens, and bottom on phones.`, 'Don’t open the same drawer from different sides on one screen.'],
    [over(DR({ title: 'Feedback', content: said('Mia', 'Can we see it on the packaging?') }, 'bottom')), 'From the bottom', 'It’s as high as what’s in it, and can be dragged away.', `Don’t set ${chip('size')} as well. It’s always 576 wide, or the width of the phone.`],
    [over(DR(WITH_DONE)).replace('crumb-dialog-content"', 'crumb-dialog-content" data-below'), 'Buttons', `Pass them in ${chip('actions')}. They stay in view while the content scrolls.`, `Don’t put them in ${chip('children')}. They scroll away with the content.`],
    [over(DR({ title: 'Edit project', content: T({ label: 'Name', value: 'Harbour Swim Club' }) })), 'Fields', 'What was typed is still there when it opens again.', 'Don’t expect empty fields each time. Clear them in your own code.'],
    [over(DR({ title: 'Edit project', content: S({ label: 'Status', list: ['In review'], value: 'In review' }) })), 'Opening more', 'A Select, a Menu or a Dialog can open from inside it.', 'Don’t open another Drawer from inside it.'],
  ];
  const similar = similarTiles('Drawer', [
    [over(DR({ ...MINI, content: '<p>Can we see it on the packaging?</p>' })), 'Drawer', '', 'Detail or a longer form, with the page still in view'],
    [D(DELETE), 'Dialog', '', 'A question that has to be answered first, or a short form'],
    [P({ title: 'Filter by type', content: G({ label: 'Type', list: ['PDFs', 'Images'], on: ['PDFs'], hide: true }) }), 'Popover', '', 'A few options next to their button'],
  ]);
  const MANY = { ...WITH_DONE, content: MINI.content + said('Ana', 'Approved for the website.') + said('Mia', 'Thanks. I’ll send it to print.') };
  const states = stateTiles(['one'], [
    ['Closed', 'The default. Only the button shows', [], () => shut(playable(DR(MINI), button('Feedback')))],
    ['Open', 'The page behind is dimmed', ['open'], () => playable(DR(MINI), button('Feedback'))],
  ], 'windows');

  // Behaviour. Each picture rests on its result. Play goes back to the start and runs it once
  const OPEN = button('Feedback'), scene = (o, side) => playable(DR(o, side), OPEN), long = scene(MANY); long.content.dataset.below = '';
  // How far it's pulled, as it follows a finger
  const pull = async (d, to) => { d.win.dataset.drag = ''; for (let i = 1; i <= 24; i++) { d.win.style.setProperty('--pull', to * (.5 - Math.cos(i / 24 * Math.PI) / 2) + 'px'); await rest(20); } };
  const behaviour = behaviourTiles([
    ['Opening it', 'The drawer slides in from its side, and the page behind dims and can’t be used.', scene(MINI), async d => { d.open(false); await rest(900); await press(d.opener); d.open(true); await rest(500); }, 'window'],
    ['Closing it', `The close button, Escape, pressing outside, or any Button with ${chip('data-close')} closes it.`, shut(scene(MINI)), async d => { d.open(true); await rest(1200); await press(d.win.querySelector('.crumb-dialog-close')); d.open(false); await rest(500); }, 'window'],
    ['Dragging', 'With <code class="chip">side</code> set to bottom, drag the handle or title down. It closes past a third of its height, or on a flick.', shut(scene(MINI, 'bottom')), async d => { d.open(true); await rest(1000); await pull(d, 90); delete d.win.dataset.drag; d.open(false); await rest(400); d.win.style.removeProperty('--pull'); }, 'window'],
    ['Releasing early', 'The drawer returns to its open position.', scene(MINI, 'bottom'), async d => { await rest(200); await pull(d, 44); await rest(250); delete d.win.dataset.drag; d.win.style.setProperty('--pull', '0px'); await rest(450); }, 'window'],
    ['Scrolling it', 'The title and Buttons stay in view. A hairline marks the hidden part.', long, async d => { await rest(200); await d.scroll(1); await rest(700); await d.scroll(0); await rest(200); }, 'window'],
    ['Opening from the left', 'With <code class="chip">side</code> set to left. Used for navigation on small screens.', scene(MINI, 'left'), async d => { d.open(false); await rest(900); await press(d.opener); d.open(true); await rest(500); }, 'window'],
  ]);

  return pageOf({
    top: { title: 'Drawer', lead: 'A panel from the side of the screen, for detail or a longer form.', md: 'drawer.md', stage, controls },
    add, usage, tall: true,
    similar: ['Choose by how much it holds, and whether the page has to wait.', similar],
    states: ['A chip names the prop that sets the state.', states],
    behaviour,
    access: [
      [tab, 'Moves through the controls inside'], [KEYS.escape, 'Closes the drawer. An open list inside closes first'], [enter, 'Submits the form'],
      ['Screen readers', 'Read the title and description when it opens. The page behind is hidden'], ['Dragging', 'Optional. The close button and Escape also close it'],
      ['Focus', 'Moves to the first text field, except on touch. Returns to the button on close'], ['High contrast', 'Adds an outline with <code class="chip">prefers-contrast: more</code>'], ['Reduced motion', 'The drawer fades in without sliding'],
    ],
    props: [
      ['trigger', 'Button', null, 'Button that opens it. Not needed when <code class="chip">open</code> is set'],
      ['title', 'ReactNode', 'Required', 'Heading. Also the name read by screen readers'],
      ['description', 'ReactNode', null, 'Text under the title'],
      ['children', 'ReactNode', null, 'Any content, such as fields or text. Scrolls when it’s long'],
      ['side', '"right" | "left" | "bottom"', '"right"', 'Edge of the screen it opens from'],
      ['size', '"default" | "large"', '"default"', 'Width: 384 or 576. Always 576 from the bottom'],
      ['actions', 'ReactNode', null, 'Up to three Buttons at the bottom, with the main one last. They wrap when there’s no room'],
      ['onSubmit', '(event) => void', null, 'Wraps the content in a form. Called on submit'],
      ['open', 'boolean', null, 'Controlled value. Use with <code class="chip">onOpenChange</code>'],
      ['onOpenChange', '(open) => void', null, 'Called when it opens or closes'],
      ['labels', '{ close }', 'English', 'Overrides the close button’s screen reader label, for translation'],
    ],
  });
}
