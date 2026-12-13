import type { APIRoute } from 'astro';
import { site } from '../config/site';

// Every page in src/pages is listed automatically, except error pages and
// pages starting with "_". URLs come from site.url (CLAUDE.md rule 8) and match
// the build's trailingSlash: 'never' and format: 'file' (so /privacy, not /privacy/).
// No <lastmod>: a wrong date is worse than none, and search engines treat it as optional.
const pages = Object.keys(import.meta.glob('./**/*.astro'))
  .map((file) => file.replace(/^\.\//, '').replace(/\.astro$/, ''))
  .filter((name) => !/^(404|500)$/.test(name) && !name.split('/').some((p) => p.startsWith('_')))
  .map((name) => (name === 'index' ? '/' : `/${name.replace(/\/index$/, '')}`))
  .sort();

const escapeXml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const GET: APIRoute = () =>
  new Response(
    [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...pages.map((path) => `  <url><loc>${escapeXml(new URL(path, site.url).href)}</loc></url>`),
      '</urlset>',
      '',
    ].join('\n'),
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
