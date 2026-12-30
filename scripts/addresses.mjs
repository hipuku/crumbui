// Every page as its own HTML file, so each address works on any host, with its own title and description for search engines and shared links
import { handouts } from './handouts.mjs';

const SITE = 'https://crumbui.dev', safe = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const ABOUT = 'React components for web apps, with light and dark themes, keyboard support, and docs that AI agents can read.';

/** The files that come from index.html, as [name, text]
 *  @param {string} html index.html as built */
export async function addresses(html) {
  const list = [...(await handouts())].filter(([name]) => name.endsWith('.md')).map(([name, md]) => { const [, title, about] = md.match(/^# (.+)\n+([^\n]+)/); return { slug: name.slice(0, -3), title, about: about.replace(/[`*]/g, '') }; });
  const page = (path, title, about, more = '') => {
    const url = `${SITE}/${path}`, tags = `<meta name="description" content="${safe(about)}">\n${more || `<link rel="canonical" href="${url}">`}
<meta property="og:site_name" content="Crumb UI">\n<meta property="og:type" content="website">\n<meta property="og:title" content="${safe(title)}">\n<meta property="og:description" content="${safe(about)}">\n<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/share.png">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="An app made with Crumb UI">\n<meta name="twitter:card" content="summary_large_image">`;
    return html.replace(/<title>.*?<\/title>/, `<title>${safe(title)}</title>`).replace(/<meta name="description"[^>]*>/, () => tags);
  };
  return new Map([
    ['index.html', page('', 'Crumb UI', ABOUT)],
    ...list.map(({ slug, title, about }) => [`${slug}.html`, page(slug, `${title}, Crumb UI`, about)]),
    ['404.html', page('', 'Page not found, Crumb UI', ABOUT, '<meta name="robots" content="noindex">')],
    ['sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...list.map(p => p.slug)].map(p => `  <url><loc>${SITE}/${p}</loc></url>`).join('\n')}\n</urlset>\n`],
    ['robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`],
  ]);
}
