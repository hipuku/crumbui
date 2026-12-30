// The Reduced motion button in the top bar. It shows the kit the way someone sees it who has turned on Reduce motion on their computer.
// Only this website uses it. The components follow the computer's own setting
const QUERY = /\(\s*prefers-reduced-motion\s*(?::\s*(\w[\w-]*)\s*)?\)/g;
const first = new WeakMap(), asks = new WeakMap();

/** The computer's own setting, whatever the button says */
const asked = win => { if (!asks.has(win)) asks.set(win, win.matchMedia.bind(win)); return asks.get(win); };
export const system = asked(window)('(prefers-reduced-motion:reduce)');

/** Turns it on or off in a page, both for the style sheets and for the scripts. @param {Window} win @param {boolean} on */
export function reduce(win, on) {
  // A part that's always true, or never, in place of the question
  const answer = text => text.replace(QUERY, (_, value) => (value === 'no-preference' ? !on : on) ? '(min-width:0px)' : '(max-width:0px)');
  const ask = asked(win); win.matchMedia = q => ask(answer(q));
  const walk = rules => { for (const r of rules) {
    if (r.media) { if (!first.has(r)) first.set(r, r.media.mediaText); const was = first.get(r), now = answer(was); if (now !== was) r.media.mediaText = now; }
    if (r.cssRules) walk(r.cssRules);
  } };
  for (const sheet of win.document.styleSheets) { let rules; try { rules = sheet.cssRules; } catch { continue; } walk(rules); }   // the fonts come from another site, and can't be read
}
