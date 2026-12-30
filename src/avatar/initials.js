/** The first letters of the first and last words: "Mia Torres" is MT, "Harbour Swim Club" is HC. @param {string} name */
export function initials(name) {
  const words = name.trim().split(/[\s_-]+/).filter(w => /[\p{L}\p{N}]/u.test(w)), first = w => [...w.replace(/^[^\p{L}\p{N}]+/u, '')][0] || '';
  return (words.length > 1 ? first(words[0]) + first(words[words.length - 1]) : first(words[0] || '')).toLocaleUpperCase();
}
/** Shows the picture in each avatar once it has loaded, for plain HTML. @param {ParentNode} [root] */
export function avatars(root = document) {
  for (const i of root.querySelectorAll('.crumb-avatar-picture:not([data-ready])')) { const go = () => i.setAttribute('data-ready', ''); if (i.complete) { if (i.naturalWidth) go(); } else i.addEventListener('load', go, { once: true }); }
}
