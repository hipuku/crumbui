import { LISTENED, el, chip, propControls, componentPick, given, attr, quote, safe, fourWays, imports, sheets, tag, rest, button, again, similarTiles, stateTiles, behaviourTiles, pageOf } from '../site.js';
import { avatars, initials } from '../../src/avatar/initials.js';
import { B } from './badge.js';
import { SK } from './skeleton.js';

// A client's logo, drawn here so the page needs no other files
const LOGO = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44"><rect width="44" height="44" fill="#536275"/><path d="M21 9.500a8.500 8.500 0 0 0 0 17zM23 17.500a8.500 8.500 0 0 1 0 17z" fill="#fff"/></svg>');
const PERSON = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="5.500" r="2.500"/><path d="M3 13.500c.6-2.400 2.600-3.500 5-3.500s4.400 1.100 5 3.500"/></svg>';
const inner = (name, src, ready) => { const l = initials(name); return `${l ? `<span class="crumb-avatar-letters" aria-hidden="true">${l}</span>` : PERSON}${src ? `<img class="crumb-avatar-picture"${ready ? ' data-ready' : ''} src="${src}" alt="">` : ''}`; };
/** An avatar. `hide` is for when the name is beside it */
export const AV = (name, { src, size = 'default', hide } = {}) => `<span class="crumb-avatar"${size === 'default' ? '' : ` data-size="${size}"`} ${hide ? 'aria-hidden="true"' : `role="img" aria-label="${name || 'No one yet'}"`}>${inner(name, src === true ? LOGO : src, src === true)}</span>`;
export const AVS = (names, { size = 'default', max = 4, label = 'People' } = {}) => `<ul class="crumb-avatars"${size === 'default' ? '' : ` data-size="${size}"`} aria-label="${label}">${names.slice(0, max).map(n => `<li>${AV(n, { size })}</li>`).join('')}${names.length > max ? `<li><span class="crumb-avatar"${size === 'default' ? '' : ` data-size="${size}"`} data-more role="img" aria-label="${names.length - max} more"><span aria-hidden="true">+${names.length - max}</span></span></li>` : ''}</ul>`;
export const PEOPLE = ['Mia Torres', 'Tom Reid', 'Ana Silva', 'Priya Nair', 'Jo Lee', 'Sam Okafor', 'Kai West'];

export default function () {
  const NAME = 'Mia Torres', CLIENT = 'Harbour Swim Club', PEOPLE_LABEL = 'People on this project', FILE = '/harbour.png';
  // The example at the top. Each component has its own props, and starts on the defaults
  const one = { name: NAME, src: '', size: 'default', decorative: false }, group = { 'aria-label': PEOPLE_LABEL, children: '7', max: '4', size: 'default' }, stage = el('div', 'paper fit');
  const SIZES = ['xsmall', 'small', 'default', 'large'], single = () => which.now() === 'Avatar', max = () => Math.max(1, Math.round(parseFloat(group.max)) || 4), name = () => one.name.trim(), number = () => Math.min(99, Math.max(1, Math.round(parseFloat(group.children)) || 7)), people = () => Array.from({ length: number() }, (_, i) => PEOPLE[i % PEOPLE.length]);
  // This page has one picture of its own, /harbour.png. Any other address is loaded from the web, and the initials stay if it can't be
  const src = () => one.src.trim(), picture = () => src() === FILE || (/^(https?:|data:image)/.test(src()) ? quote(src()) : '');
  const draw = () => { stage.innerHTML = single() ? `<div class="row line who">${AV(quote(name()), { size: one.size, src: picture(), hide: one.decorative })}${one.decorative ? `<span>${safe(name() || NAME)}</span>` : ''}</div>` : AVS(people(), { size: group.size, max: max(), label: quote(group['aria-label'].trim() || PEOPLE_LABEL) }); avatars(stage); };
  const change = k => {
    // The picture is a client's logo, so the name follows it, unless someone has changed the name
    if (k === 'src' && [NAME, CLIENT].includes(name())) boxes.Avatar.put('name', src() === FILE ? CLIENT : NAME);
    if (k === 'decorative' && one.decorative && !name()) boxes.Avatar.put('name', src() === FILE ? CLIENT : NAME);
    draw(); add.draw();
  };
  const boxes = {
    Avatar: propControls(one, change, [['name', null, () => one.decorative ? NAME : ''], ['src', null, null, FILE], ['size', SIZES], ['decorative']], { decorative: 'Hidden from screen readers' }),
    AvatarGroup: propControls(group, change, [['aria-label', null, PEOPLE_LABEL], ['max', Number, '4'], ['children', Number, '7', '7', [1, 99]], ['size', SIZES]], { 'aria-label': LISTENED, children: 'Any number. Up to 99 here' }),
  }, which = componentPick(boxes, change);
  const size = v => v !== 'default' && `size="${v}"`;
  const react = () => single()
    ? imports('Avatar') + tag('Avatar', [attr('name', name()), src() && attr('src', src()), size(one.size), one.decorative && 'decorative'])
    : imports('Avatar', 'AvatarGroup') + tag('AvatarGroup', [given(group, 'aria-label') || attr('aria-label', PEOPLE_LABEL), max() !== 4 && `max={${max()}}`, size(group.size)], people().length > 3 ? '  {people.map(p => <Avatar key={p.id} name={p.name} src={p.photo} />)}' : people().map(p => `  <Avatar name="${p}" />`).join('\n'));
  const html = () => {
    const S = v => v === 'default' ? '' : ` data-size="${v}"`, l = initials(name());
    if (single()) return sheets('avatar') + `<span class="crumb-avatar"${S(one.size)} ${one.decorative ? 'aria-hidden="true"' : `role="img" aria-label="${quote(name() || 'No one yet')}"`}>\n${l ? `  <span class="crumb-avatar-letters" aria-hidden="true">${safe(l)}</span>` : '  <!-- a person icon -->'}\n${src() ? `  <img class="crumb-avatar-picture" src="${quote(src())}" alt="">\n` : ''}</span>` + (src() ? '\n\n<script type="module">\n  import { avatars } from "../../src/avatar/initials.js"\n  avatars()\n</script>' : '');
    const all = people(), shown = all.slice(0, max()), more = all.length - shown.length;
    return sheets('avatar') + `<ul class="crumb-avatars"${S(group.size)} aria-label="${quote(group['aria-label'].trim() || PEOPLE_LABEL)}">\n${shown.slice(0, 2).map(n => `  <li>\n    <span class="crumb-avatar"${S(group.size)} role="img" aria-label="${n}">\n      <span class="crumb-avatar-letters" aria-hidden="true">${initials(n)}</span>\n    </span>\n  </li>\n`).join('')}${shown.length > 2 ? '  <!-- the others -->\n' : ''}${more > 0 ? `  <li>\n    <span class="crumb-avatar"${S(group.size)} data-more role="img" aria-label="${more} more">\n      <span aria-hidden="true">+${more}</span>\n    </span>\n  </li>\n` : ''}</ul>`;
  };
  const add = fourWays('avatar', react, html, 'The script is only for pictures. It shows each one once it has loaded.', 'Includes the usage rules, such as when to hide it from screen readers.');
  draw();

  // Usage: this kit's own misuses
  const m = (...r) => `<div class="mock">${r.join('')}</div>`, row = (n, o = {}, end = '') => `<div class="file-row">${AV(n, { size: 'small', hide: true, ...o })}<span>${n}</span>${end}</div>`;
  const usage = [
    [m(row(NAME), row('Tom Reid')), 'Beside a name', `Set ${chip('decorative')} when the name is written beside it.`, 'Don’t leave it out there. Screen readers read the name twice.'],
    [m(row(NAME, { size: 'default' }, button('Reply'))), 'Size', `Match what’s beside it. Each ${chip('size')} is as high as a label or a Button.`, 'Don’t mix sizes in one row.'],
    [`<div class="mock center">${AV(CLIENT, { size: 'large' })}</div>`, 'Name', `Pass the full name to ${chip('name')}. The initials come from it.`, 'Don’t pass the initials. Screen readers read them instead of the name.'],
    [m(row(CLIENT, { src: true, size: 'default' })), 'Picture', `Pass ${chip('src')} as well as the name. The initials show until it has loaded.`, 'Don’t add a stand-in picture of your own. It covers the initials.'],
    [m(`<div class="file-row"><span>Shared with</span>${AVS(PEOPLE.slice(0, 5), { size: 'small', max: 3 })}</div>`), 'Several', `Put them in an AvatarGroup, and set ${chip('size')} there.`, `Don’t set ${chip('size')} on each Avatar. The group’s size is used instead.`],
    [m(`<div class="row line center">${PEOPLE.slice(0, 3).map(p => AV(p)).join('')}</div>`), 'Colour', 'Leave everyone’s initials on the same grey.', 'Don’t give each person a colour. It looks like it means something.'],
  ];
  const similar = similarTiles('Avatar', [
    [m(row(NAME), row(CLIENT, { src: true })), 'Avatar', '', 'Who it is: a person or a client'],
    [m(`<div class="file-row"><span>Logo final</span>${B('In review', { variant: 'warning' })}</div>`, `<div class="file-row"><span>Guidelines</span>${B('Approved', { variant: 'success' })}</div>`), 'Badge', '', 'What state something is in, or a number'],
    [m(SK.list(2)), 'Skeleton', 'circle', 'The names are still loading'],
  ]);
  const sizes = draw => () => el('div', 'mock', `<div class="row line center">${SIZES.map(draw).join('')}</div>`);
  const states = stateTiles(['one'], [
    ['Default', 'No <code class="chip">src</code>, so the initials show', [], sizes(s => AV(NAME, { size: s }))],
    ['Loaded', 'The image has loaded', ['src'], sizes(s => AV(CLIENT, { size: s, src: true }))],
    ['Error', 'The image failed to load, so the initials show', ['src'], sizes(s => AV(CLIENT, { size: s }))],
    ['No name', 'The name is empty, so a person icon shows', ['name'], sizes(s => AV('', { size: s }))],
  ]);

  // Behaviour. Each picture rests on its result. Play goes back to the start and runs it once
  const card = html => el('div', 'mock', html), some = n => `<div class="row line center">${AVS(PEOPLE.slice(0, n), { max: 4 })}</div>`;
  const behaviour = behaviourTiles([
    ['Loading a picture', 'The initials show until the image loads. It then fades in over them.', card(row(CLIENT, { src: true, size: 'large' })), async d => { const i = d.querySelector('img'); i.style.transition = 'none'; i.removeAttribute('data-ready'); i.offsetWidth; i.style.transition = ''; await rest(1000); i.setAttribute('data-ready', ''); await rest(500); }],
    ['Adding more people', `Avatars overlap. Above ${chip('max')}, a number replaces the rest.`, card(some(7)), again(some(1), async d => { for (const n of [2, 3, 4, 5, 6, 7]) { await rest(450); d.innerHTML = some(n); } await rest(300); })],
  ]);

  return pageOf({
    top: { title: 'Avatar', lead: 'A person or a client, as a picture or initials.', md: 'avatar.md', stage, controls: which.controls, which: which.which },
    add, usage,
    similar: ['Choose by what people need to know.', similar],
    states: ['A chip names the prop that sets the state.', states],
    behaviour,
    access: [
      ['Screen readers', 'Read the full name, not the initials'], ['AvatarGroup', 'Read as a list, with its <code class="chip">aria-label</code>'],
      ['Keyboard', 'Not focusable. To make it open something, put it inside a Button'], ['High contrast', 'Adds an outline with <code class="chip">prefers-contrast: more</code>'], ['Reduced motion', 'The image appears without fading'],
    ],
    props: {
      Avatar: [
        ['name', 'string', 'Required', 'Full name. The initials come from it. Empty shows a person icon'],
        ['src', 'string', null, 'Image URL'],
        ['size', '"xsmall" | "small" | "default" | "large"', '"default"', 'Diameter: 24, 32, 36 or 44'],
        ['decorative', 'boolean', 'false', 'Hides it from screen readers. Use when the name is beside it'],
      ],
      AvatarGroup: [
        ['aria-label', 'string', 'Required', 'Label for screen readers. Not visible'],
        ['max', 'number', '4', 'Avatars shown before the rest become a number'],
        ['children', 'Avatar', 'Required', 'Avatar elements'],
        ['size', '"xsmall" | "small" | "default" | "large"', '"default"', 'Size of every Avatar in the group'],
        ['labels', '{ more }', 'English', 'Overrides the number’s screen reader label, for translation'],
      ],
    },
  });
}
