import type { APIRoute } from 'astro';
import { sitePath } from '../utils/url';

export const GET: APIRoute = ({ site }) => {
  const origin = site ?? new URL('https://tessiala.github.io');
  const sitemap = new URL(sitePath('sitemap-index.xml'), origin);
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  });
};
