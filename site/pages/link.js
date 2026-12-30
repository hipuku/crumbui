import { NOT_YET } from '../published.js';
import { el, rest, bar, tab, enter, stateTiles, behaviourTiles, buttonOrLink, button, addIt, wrap, pageOf, propControls, inside, safe } from '../site.js';

// &#8288; keeps the arrow next to the last word
const link = (words, { variant = 'inline', muted = false, arrow = false, newTab = false, href = '/link', look = '' } = {}) =>
  `<a class="crumb-link" data-variant="${variant}"${muted ? ' data-muted' : ''} href="${href}"${newTab ? ' target="_blank" rel="noreferrer"' : ''}${look ? ` data-look="${look}"` : ''}><span class="crumb-link-label">${words}</span>${arrow ? `&#8288;<span class="crumb-link-arrow" data-to="${newTab ? 'out' : 'forward'}" aria-hidden="true"></span>` : ''}${newTab ? '<span class="crumb-link-note"> (opens in a new tab)</span>' : ''}</a>`;

export default function () {
  // The example at the top. Every value is the prop's own, and it starts on the defaults
  const WORDS = 'Brand rules', set = { variant: 'inline', children: WORDS, muted: false, arrow: false, newTab: false };
  const words = () => set.children.trim() || WORDS, stage = el('p', 'sample');
  const draw = () => {
    const a = link(safe(words()), { variant: set.variant, muted: set.muted, arrow: set.arrow, newTab: set.newTab, href: '/button' });
    stage.innerHTML = set.variant === 'inline' ? `${a} show how much space to leave around the logo, and which colours to use with it.` : a;
  };
  draw();
  const controls = propControls(set, () => { draw(); add.draw(); }, [['children', null, WORDS], ['variant', ['inline', 'standalone']], ['muted'], ['newTab'], ['arrow']]);

  const react = () => {
    const o = ['href="/brand-rules"', set.variant !== 'inline' && `variant="${set.variant}"`, set.muted && 'muted', set.arrow && 'arrow', set.newTab && 'newTab'].filter(Boolean);
    return `// npm install crumbui\nimport { Link } from "crumbui"\n\n${wrap('Link', o)}\n  ${inside(words())}\n</Link>`;
  };
  const html = () => {
    const o = ['class="crumb-link"', set.variant !== 'inline' && `data-variant="${set.variant}"`, set.muted && 'data-muted', 'href="/brand-rules"', set.newTab && 'target="_blank"', set.newTab && 'rel="noreferrer"'].filter(Boolean);
    const arrow = set.arrow ? `&#8288;<span class="crumb-link-arrow" data-to="${set.newTab ? 'out' : 'forward'}" aria-hidden="true"></span>` : '';
    return `<link rel="stylesheet" href="tokens.css">\n<link rel="stylesheet" href="link.css">\n\n${wrap('a', o)}\n  <span class="crumb-link-label">${safe(words())}</span>${arrow}${set.newTab ? '\n  <span class="crumb-link-note"> (opens in a new tab)</span>' : ''}\n</a>`;
  };
  const add = addIt({
    React: ['jsx', react, 'Installs as a package. Also works with your router’s link component.'],
    'Copy code': ['shell', () => 'npx shadcn@latest add https://crumbui.dev/r/link.json', 'Copies the files into your project, where you can edit them.'],
    HTML: ['html', html, 'Works with Vue, Svelte or plain HTML.'],
    'AI agents': ['shell', () => '# This page, as plain text\nhttps://crumbui.dev/link.md\n\n# A list of every page\nhttps://crumbui.dev/llms.txt', 'Includes the usage rules, such as avoiding “Click here”.'],
  }, `The code matches the example above.${NOT_YET}`);

  // Usage: a picture of the right way, what to do, and what not to do
  const text = h => `<p class="small">${h}</p>`;
  const say = h => `<div class="mock">${bar('62%', 12)}${text(h)}</div>`;
  const usage = [
    [`<div class="mock">${bar('100%')}${text(`Leave clear space, as shown in ${link('the brand rules')}.`)}${bar('64%')}</div>`, 'Inline', 'Inside a sentence. It takes the size of the text around it.', 'Don’t add <code class="chip">arrow</code>. It’s for Standalone.'],
    [`<div class="mock">${bar('48%', 12)}${bar('100%')}${bar('82%')}${text(link('See all feedback', { variant: 'standalone', arrow: true }))}</div>`, 'Standalone', 'On its own, such as below a list or a card.', 'Don’t use it inside a sentence. It’s bolder than the text around it.'],
    [`<div class="mock">${bar('62%', 12)}<div class="end">${button('Sign up', { variant: 'primary' })}</div>${text(`By signing up, you agree to ${link('the terms', { muted: true })}.`)}</div>`, 'Inline, muted', 'Fine print. The grey keeps it from competing with the main action.', 'Don’t mix muted and blue links in the same text.'],
    [`<div class="mock">${bar('100%')}${bar('70%')}<div class="row foot">${['Privacy', 'Terms', 'Help'].map(t => text(link(t, { variant: 'standalone', muted: true }))).join('')}</div></div>`, 'Standalone, muted', 'Places where every item is a link, such as a footer.', 'Don’t use it for the only link on a card. Use the blue one.'],
    [say(link('Next round', { variant: 'standalone', arrow: true, look: 'hover' })), 'Arrow', 'Pass <code class="chip">arrow</code>. On hover, the underline continues into it.', 'Don’t type an arrow or add an icon. The underline won’t join it.'],
    [say(link('Client’s site', { variant: 'standalone', arrow: true, newTab: true })), 'New tab', 'Pass <code class="chip">newTab</code>. The arrow points out, and screen readers are told.', 'Don’t set <code class="chip">target</code>. The component ignores it.'],
  ];

  // Every state, in every variant
  const S = look => v => link('Rules', { variant: v.split(' ')[0], muted: v.endsWith('muted'), look });
  const states = stateTiles(['inline', 'standalone', 'inline muted', 'standalone muted'], [
    ['Default', 'No interaction. Visited links look the same', [], S('')],
    ['Hover', 'The pointer is over it', [], S('hover')],
    ['Pressed', 'It’s held down', [], S('press')],
    ['Focus', 'Keyboard focus', [], S('focus')],
  ]);

  // Behaviour. Each picture rests with the pointer over it. Play takes it away, then brings it back
  const T = (w, o) => el('p', 'state', link(w, { variant: 'standalone', look: 'hover', ...o }));
  const over = async p => { const a = p.firstChild; delete a.dataset.look; await rest(1100); a.dataset.look = 'hover'; await rest(600); };
  const behaviour = behaviourTiles([
    ['Pointing at it', 'A thicker underline draws in from the left. It leaves to the right.', T('See all feedback'), over],
    ['With an arrow', 'The underline continues into the arrow.', T('Next round', { arrow: true }), over],
    ['Opening a new tab', 'The arrow points out, and the underline continues into it.', T('Client’s site', { arrow: true, newTab: true }), over],
    ['On two lines', 'The underline follows each line of text.', T('See all the feedback from Harbour Swim Club'), over],
  ]);

  const keys = [[tab, 'Moves focus to the link'], [enter, 'Opens it'], ['Screen readers', 'Read the text, then “opens in a new tab” if it does'], ['Colour', 'Every link has an underline, so colour isn’t the only sign'], ['Touch', 'At least 44 high when it’s outside a sentence'], ['Reduced motion', 'The thicker underline appears without drawing']];
  // Every prop: [name, type, default, what it does]
  const props = [
    ['children', 'ReactNode', 'Required', 'Link text. Inherits the surrounding font size'],
    ['variant', '"inline" | "standalone"', '"inline"', 'Placement: in a sentence, or on its own'],
    ['muted', 'boolean', 'false', 'Uses the muted text colour'],
    ['newTab', 'boolean', 'false', 'Opens in a new tab, and says so to screen readers. An arrow points out'],
    ['href', 'string', 'Required', 'Destination URL'],
    ['linkAs', 'ElementType', '"a"', 'Element or router link component. Its props are passed through'],
    ['labels', '{ newTab }', 'English', 'Overrides the screen reader label, for translation'],
    ['arrow', 'boolean', 'false', 'Shows an arrow after the text. For standalone links'],
  ];
  return pageOf({
    top: { title: 'Link', lead: 'Goes to another page, section or site.', md: 'link.md', stage, controls },
    add,
    usage,
    similar: ['A link goes somewhere else. A button does something here.', buttonOrLink(true)],
    props,
    states: ['From the left: Inline, Standalone, then both muted. Props can’t set these. There’s no disabled link: show plain text and say why.', states],
    behaviour,
    access: keys,
  });
}
