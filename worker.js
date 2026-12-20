/**
 * Cloudflare Workers Static Assets entrypoint (wrangler deploy / Workers Builds).
 *
 * Routes all /api/* requests to the shared edge API handler in
 * functions/api/[[path]].js (same code used by Cloudflare Pages Functions),
 * and delegates all static assets & SPA navigation to env.ASSETS.
 */
import { onRequest } from './functions/api/[[path]].js';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      return onRequest({ request, env, ctx });
    }

    if (env && env.ASSETS && typeof env.ASSETS.fetch === 'function') {
      return env.ASSETS.fetch(request);
    }

    return new Response('Static assets binding (ASSETS) is not configured.', {
      status: 500,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  },
};
