/**
 * Optional Live Official-Domain Web Search Integration (Tavily API)
 * Dual-compatible: works on both Node.js (Express) and Cloudflare Pages Functions.
 *
 * Strictly scoped to verified Indian / West Bengal government and municipal domains.
 * When SEARCH_API_KEY is absent, clearly reports `available: false` instead of
 * pretending to have searched the web.
 */

const OFFICIAL_DOMAINS = [
  'gov.in',
  'wb.gov.in',
  'kmcgov.in',
  'kmc.wb.gov.in',
  'ndita.org',
  'bmcwbgov.in',
  'wbsedcl.in',
  'nic.in',
];

function getEnvKey(env, name) {
  if (env && typeof env[name] === 'string') return env[name].trim();
  if (typeof process !== 'undefined' && process.env && typeof process.env[name] === 'string') {
    return process.env[name].trim();
  }
  return '';
}

export function isWebSearchConfigured(env) {
  const key = getEnvKey(env, 'SEARCH_API_KEY');
  return key.length > 10 && !key.includes('YOUR_');
}

export async function searchOfficialWeb({ query = '', location = '', maxResults = 5, env } = {}) {
  if (!isWebSearchConfigured(env)) {
    return {
      available: false,
      results: [],
      message:
        'Live official web search is not configured (set SEARCH_API_KEY in server secrets to enable Tavily official-domain search). Using curated verified source registry.',
    };
  }

  const trimmed = String(query || '').trim();
  if (trimmed.length < 3) {
    return {
      available: true,
      results: [],
      message: 'Enter at least 3 characters to search official websites.',
    };
  }

  const apiKey = getEnvKey(env, 'SEARCH_API_KEY');
  const fullQuery = location ? `${trimmed} ${location} official` : `${trimmed} official India`;

  try {
    const response = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: apiKey,
        query: fullQuery,
        search_depth: 'basic',
        include_domains: OFFICIAL_DOMAINS,
        max_results: Math.max(1, Math.min(maxResults, 8)),
      }),
      signal: AbortSignal.timeout(12000),
    });

    if (!response.ok) {
      throw new Error(`Search API error (${response.status})`);
    }

    const data = await response.json();
    const rawResults = Array.isArray(data?.results) ? data.results : [];

    const safeResults = rawResults
      .filter((item) => {
        try {
          const hostname = new URL(item.url).hostname.toLowerCase();
          return OFFICIAL_DOMAINS.some((d) => hostname === d || hostname.endsWith(`.${d}`));
        } catch {
          return false;
        }
      })
      .map((item, idx) => ({
        id: `live-web-${idx + 1}`,
        title: String(item.title || 'Official Webpage').slice(0, 180),
        url: item.url,
        snippet: String(item.content || '').slice(0, 320),
        domain: new URL(item.url).hostname,
        sourceOrigin: 'live-official-search',
        retrievedAt: new Date().toISOString().slice(0, 10),
      }));

    return {
      available: true,
      results: safeResults,
      message:
        safeResults.length === 0
          ? 'Live official-domain search returned no matching pages.'
          : undefined,
    };
  } catch (err) {
    console.error('[CivicLens API] Live web search failed:', err?.message || 'unknown');
    return {
      available: true,
      error: true,
      results: [],
      message:
        'Live official web search failed or timed out. Showing curated verified sources instead.',
    };
  }
}
