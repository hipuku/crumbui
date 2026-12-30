import { ANY, BUTTONS, el, chip, keycap, propControls, given, quote, safe, fourWays, imports, sheets, tag, rest, press, button, tab, enter, similarTiles, stateTiles, behaviourTiles, pageOf } from '../site.js';
import { B } from './badge.js';
import { TB } from './table.js';
import { AC } from './accordion.js';
import { T } from './text-field.js';
import { PR } from './progress.js';

/** A card */
export const CA = ({ title, description, extra, media, content, actions, press, wide, look } = {}) => `<div class="crumb-card"${wide ? ' data-padding="wide"' : ''}${look ? ` data-look="${look}"` : ''}>${media ? `<div class="crumb-card-media">${media}</div>` : ''}${title || description || extra ? `<div class="crumb-card-head"><div class="crumb-card-words">${title ? `<div class="crumb-card-title">${press ? `<button type="button" class="crumb-card-link">${title}</button>` : title}</div>` : ''}${description ? `<p class="crumb-card-text">${description}</p>` : ''}</div>${extra ? `<div class="crumb-card-extra">${extra}</div>` : ''}</div>` : ''}${content ? `<div class="crumb-card-content">${content}</div>` : ''}${actions ? `<div class="crumb-card-actions">${actions}</div>` : ''}</div>`;
// A preview of a file: a logo on a pale background
export const ART = (h = 128) => `<svg class="art" viewBox="0 0 320 ${h}" style="height:${h}px" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g transform="translate(160 ${h / 2})" fill="var(--crumb-color-line-field)"><path d="M-2-24a16 16 0 0 0 0 32zM2-8a16 16 0 0 1 0 32z"/></g></svg>`;

export default function () {
  // The example at the top. It starts as a file, with the settings on their defaults
  const TITLE = 'Logo final', TEXT = 'Version 3, updated today', set = { title: TITLE, description: TEXT, children: '', media: true, extra: 'Badge', actions: '', padding: 'default', href: '', onClick: false }, stage = el('div', 'card-stage');
  const t = k => set[k].trim(), opens = () => !!t('href') || set.onClick, BODY = 'The client asked for a darker blue.', share = button('Share', { variant: 'ghost' }), approve = button('Approve', { variant: 'primary' }), INSIDE = { Text: `<p>${BODY}</p>`, Progress: PR({ label: 'Approved', at: .5, value: '2 of 4 people' }) }, ENDS = { Badge: B('In review', { variant: 'warning' }), Button: button('Share', { size: 'small' }) }, ACTS = { '1 Button': approve, '2 Buttons': share + approve, '3 Buttons': share + button('Reply') + approve };
  const draw = () => { stage.innerHTML = CA({ title: safe(t('title') || (opens() ? TITLE : '')), description: safe(t('description')), media: set.media && ART(), extra: ENDS[set.extra], content: INSIDE[set.children], actions: ACTS[set.actions], wide: set.padding === 'wide', press: opens() }); stage.onclick = null; };
  const controls = propControls(set, k => {
    // It opens a page or does something, not both. The title is what's pressed, so then it needs one
    if (k === 'href' && t('href')) controls.put('onClick', false); if (k === 'onClick' && set.onClick) controls.put('href', '');
    if (opens() && !t('title') && k !== 'title') controls.put('title', TITLE);
    draw(); add.draw();
  }, [['title', null, () => opens() || !t('description') && !set.media && !set.children ? TITLE : ''], ['description', null], ['media'], ['children', ['', 'Text', 'Progress']], ['extra', ['', 'Badge', 'Button']], ['href', null, null, '/files/logo-final'], ['onClick'], ['padding', ['default', 'wide']], ['actions', ['', ...Object.keys(ACTS)]]], { children: ANY, extra: ANY, actions: BUTTONS });
  const react = () => imports('Card', ...(set.extra === 'Badge' ? ['Badge'] : []), ...(set.actions || set.extra === 'Button' ? ['Button'] : []), ...(set.children === 'Progress' ? ['Progress'] : [])) + tag('Card', [given(set, 'title') || opens() && `title="${TITLE}"`, given(set, 'description'), set.media && 'media={<img src="/logo.png" alt="" />}', set.extra && { Badge: 'extra={<Badge variant="warning">In review</Badge>}', Button: 'extra={<Button size="small">Share</Button>}' }[set.extra], given(set, 'href'), set.onClick && 'onClick={openFile}', set.padding === 'wide' && 'padding="wide"', set.actions && { '1 Button': 'actions={<Button variant="primary">Approve</Button>}', '2 Buttons': 'actions={<>\n    <Button variant="ghost">Share</Button>\n    <Button variant="primary">Approve</Button>\n  </>}', '3 Buttons': 'actions={<>\n    <Button variant="ghost">Share</Button>\n    <Button>Reply</Button>\n    <Button variant="primary">Approve</Button>\n  </>}' }[set.actions]], { Text: `  <p>${BODY}</p>`, Progress: '  <Progress label="Approved" value={2} max={4} format="fraction" suffix="people" />' }[set.children]);
  const html = () => {
    const title = quote(t('title') || (opens() ? TITLE : '')), link = t('href') ? `<a class="crumb-card-link" href="${quote(t('href'))}">${title}</a>` : set.onClick ? `<button type="button" class="crumb-card-link">${title}</button>` : title;
    return sheets(...(set.extra === 'Badge' ? ['badge'] : []), ...(set.actions || set.extra === 'Button' ? ['button'] : []), ...(set.children === 'Progress' ? ['progress'] : []), 'card') + `<div class="crumb-card"${set.padding === 'wide' ? ' data-padding="wide"' : ''}>\n${set.media ? '  <div class="crumb-card-media"><img src="/logo.png" alt=""></div>\n' : ''}${title || t('description') || set.extra ? `  <div class="crumb-card-head">\n    <div class="crumb-card-words">\n${title ? `      <h3 class="crumb-card-title">${link}</h3>\n` : ''}${t('description') ? `      <p class="crumb-card-text">${quote(t('description'))}</p>\n` : ''}    </div>\n${set.extra ? '    <div class="crumb-card-extra"><!-- a ' + set.extra + ' --></div>\n' : ''}  </div>\n` : ''}${set.children ? `  <div class="crumb-card-content">\n    ${set.children === 'Text' ? `<p>${BODY}</p>` : '<!-- Progress -->'}\n  </div>\n` : ''}${set.actions ? '  <div class="crumb-card-actions"><!-- Buttons --></div>\n' : ''}</div>`;
  };
  const add = fourWays('card', react, html, 'Works with Vue, Svelte or plain HTML. No script.', 'Includes the usage rules, such as when to use a shadow.', 'Installs as a package. For your router’s own links, pass linkAs and linkProps.');
  draw();

  // Usage: this kit's own misuses
  const w = html => `<div class="fill-w">${html}</div>`, file = { title: TITLE, description: 'Version 3' }, two = button('Share', { variant: 'ghost' }) + button('Approve', { variant: 'primary' });
  const usage = [
    [w(CA({ ...file, press: true })), 'Shadow', `Pass ${chip('href')} or ${chip('onClick')} when the card opens something. It adds the shadow.`, 'Don’t add a shadow to one that’s only for reading. It looks like it can be pressed.'],
    [w(CA({ ...file, press: true, actions: button('Share') })), 'Buttons on it', `On a card that opens something, put Buttons in ${chip('extra')} or ${chip('actions')}. They still work on their own.`, `Don’t put them in ${chip('children')}. The card’s link covers them.`],
    [w(CA({ title: 'Studio details', content: T({ label: 'Studio name', value: 'North Studio' }) })), 'Inside it', 'Separate things with space. It puts 16 between its parts.', 'Don’t put a Card inside a Card.'],
    [w(CA({ wide: true, content: TB({ rows: 2, cols: 2 }) })), 'Padding', `Set ${chip('padding')} to ${chip('wide')} for a Table or an Accordion.`, 'Don’t use the default one for them. Their hover colour almost touches the edge.'],
    [w(CA({ ...file, media: ART(72) })), 'Picture', `Pass it to ${chip('media')}. It sits 8 from the edges, and its corners follow the card’s.`, `Don’t put it in ${chip('children')}. It has square corners there, and sits under the title.`],
    [w(CA({ ...file, actions: two })), 'Main button', `Pass Buttons to ${chip('actions')}, with the main one last. They stay at the bottom, whatever the card’s height.`, 'Don’t use two primary Buttons on one card.'],
  ];
  const similar = similarTiles('Card', [
    [w(CA({ ...file, extra: B('Approved', { variant: 'success' }) })), 'Card', '', 'One thing with several parts, such as a file or a project'],
    [w(CA({ wide: true, content: TB({ rows: 2, cols: 2 }) })), 'Table', '', 'Many of the same thing, to compare'],
    [w(CA({ wide: true, content: AC([['Who can see it?', 'Only people you invite.'], ['Can I undo it?', '']], { open: [0] }) })), 'Accordion', '', 'Several parts, and people only need one or two'],
  ]);
  const one = o => el('div', 'fill-w', CA({ ...file, press: true, ...o }));
  const states = stateTiles(['one'], [
    ['Default', 'Has a shadow, because it can be pressed', [], () => one()],
    ['Hover', 'The card rises by 4 and the shadow deepens', [], () => one({ look: 'hover' })],
    ['Pressed', 'The background darkens and the shadow is removed', [], () => one({ look: 'press' })],
    ['Focus', 'Keyboard focus. The outline goes around the whole card', [], () => one({ look: 'focus' })],
  ]);

  // Behaviour. Each picture rests on its result. Play goes back to the start and runs it once
  const C = d => d.querySelector('.crumb-card'), look = (d, v) => { if (v) C(d).dataset.look = v; else delete C(d).dataset.look; };
  const behaviour = behaviourTiles([
    ['Hovering', 'The card rises and the shadow deepens. The text doesn’t change colour.', one({ look: 'hover' }), async d => { look(d); await rest(900); look(d, 'hover'); await rest(500); }],
    ['Pressing it', 'The card moves back down and darkens, then opens the link.', one(), async d => { look(d, 'hover'); await rest(700); look(d, 'press'); await rest(400); look(d); await rest(500); }],
    ['Pressing a button on it', 'Only the button responds. The card doesn’t open.', one({ actions: button('Share') }), async d => { const b = d.querySelector('.crumb-button'); await rest(400); b.dataset.look = 'hover'; await rest(600); await press(b); b.dataset.look = 'hover'; await rest(500); delete b.dataset.look; await rest(200); }, 'mid-tall'],
    ['Using the keyboard', 'Tab moves to the card, then to its buttons.', keycap(one({ actions: button('Share') }), tab), async d => { const b = d.querySelector('.crumb-button'); d.lift(); await rest(500); await d.type(() => look(d, 'focus')); await rest(900); await d.type(() => { look(d); b.dataset.look = 'focus'; }); await rest(1000); delete b.dataset.look; await rest(200); }, 'mid-tall'],
  ]);

  return pageOf({
    top: { title: 'Card', lead: 'A surface for things that belong together.', md: 'card.md', stage, controls },
    add, usage, tall: true,
    similar: ['Choose by how many there are, and how much each one holds.', similar],
    states: ['Only when it opens something, with href or onClick. Without them it’s flat, and has no states.', states],
    behaviour,
    access: [
      [tab, 'Moves to the card, then to its buttons'], [enter, 'Opens the card'],
      ['Screen readers', 'Read only the title as the link'], ['Title', 'A heading. Set its level with <code class="chip">level</code>'],
      ['High contrast', 'Adds an outline with <code class="chip">prefers-contrast: more</code>'], ['Reduced motion', 'Only the shadow changes. The card doesn’t rise'],
    ],
    props: [
      ['title', 'ReactNode', null, 'Heading. Required with <code class="chip">href</code> or <code class="chip">onClick</code>'],
      ['description', 'ReactNode', null, 'Text under the title'],
      ['media', 'ReactNode', null, 'Image or preview at the top'],
      ['children', 'ReactNode', null, 'Content under the description'],
      ['extra', 'ReactNode', null, 'Content after the title, such as a Badge or a Menu'],
      ['href', 'string', null, 'Makes the whole card a link'],
      ['onClick', '(event) => void', null, 'Makes the whole card a button'],
      ['padding', '"default" | "wide"', '"default"', '16 or 24. Use wide for a Table or an Accordion'],
      ['actions', 'ReactNode', null, 'Up to 3 Buttons at the bottom, with the main one last'],
      ['linkAs', 'ElementType', null, 'Your router’s link component'],
      ['linkProps', 'object', null, 'Props for the <code class="chip">linkAs</code> component'],
      ['level', '2 | 3 | 4', '3', 'Heading level of the title'],
      ['as', '"div" | "article" | "section" | "li"', '"div"', 'HTML element to render'],
    ],
  });
}
