/**
 * Tavily Web Search Integration (Official REST API: POST https://api.tavily.com/search)
 * Dual-compatible: works on both Node.js (Express) and Cloudflare Workers / Pages Functions.
 *
 * Reads TAVILY_API_KEY first, then falls back to SEARCH_API_KEY so existing
 * deployments work seamlessly regardless of which standard variable name was set.
 * Uses official `Authorization: Bearer <key>` header and bounded transient retries.
 */

const TAVILY_ENDPOINT = 'https://api.tavily.com/search';
const MAX_RETRIES = 1;
const RETRY_BASE_MS = 500;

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

function readEnvValue(env, name) {
  if (env && typeof env[name] === 'string' && env[name].trim().length > 0) {
    return env[name].trim();
  }
  if (
    typeof process !== 'undefined' &&
    process.env &&
    typeof process.env[name] === 'string' &&
    process.env[name].trim().length > 0
  ) {
    return process.env[name].trim();
  }
  return '';
}

function isUsableKey(val = '') {
  return val.length > 10 && !val.includes('YOUR_') && !val.includes('your_');
}

export function getSearchEnvStatus(env) {
  const tavilyKey = readEnvValue(env, 'TAVILY_API_KEY');
  if (isUsableKey(tavilyKey)) {
    return { configured: true, envVarName: 'TAVILY_API_KEY', key: tavilyKey };
  }
  const searchKey = readEnvValue(env, 'SEARCH_API_KEY');
  if (isUsableKey(searchKey)) {
    return { configured: true, envVarName: 'SEARCH_API_KEY', key: searchKey };
  }
  return { configured: false, envVarName: null, key: '' };
}

export function isWebSearchConfigured(env) {
  return getSearchEnvStatus(env).configured;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isValidHttpUrl(urlStr) {
  try {
    const parsed = new URL(urlStr);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function searchOfficialWeb({
  query = '',
  location = '',
  maxResults = 5,
  officialOnly = true,
  env,
} = {}) {
  const statusInfo = getSearchEnvStatus(env);
  if (!statusInfo.configured) {
    return {
      available: false,
      status: 'unconfigured',
      provider: 'tavily',
      results: [],
      message:
        'Live Tavily web search is not configured (set TAVILY_API_KEY or SEARCH_API_KEY in server secrets). Using curated verified source registry.',
    };
  }

  const trimmed = String(query || '').trim();
  if (trimmed.length < 3) {
    return {
      available: true,
      status: 'invalid_query',
      provider: 'tavily',
      results: [],
      message: 'Enter at least 3 characters to search the web with Tavily.',
    };
  }

  const fullQuery = location
    ? `${trimmed} ${location} official`
    : `${trimmed} official India`;

  const bodyPayload = {
    query: fullQuery,
    search_depth: 'basic',
    max_results: Math.max(1, Math.min(maxResults, 8)),
    include_answer: false,
    ...(officialOnly ? { include_domains: OFFICIAL_DOMAINS } : {}),
  };

  let lastErrorCode = 'server_error';
  let lastMessage = 'Live Tavily web search failed.';

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      const response = await fetch(TAVILY_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${statusInfo.key}`,
        },
        body: JSON.stringify(bodyPayload),
        signal: AbortSignal.timeout(12000),
      });

      if (response.status === 401 || response.status === 403) {
        return {
          available: true,
          error: true,
          status: 'auth_error',
          provider: 'tavily',
          httpStatus: response.status,
          results: [],
          message:
            'Tavily authentication failed (HTTP ' +
            response.status +
            '). Check that your TAVILY_API_KEY / SEARCH_API_KEY secret is valid.',
        };
      }

      if (response.status === 429) {
        lastErrorCode = 'rate_limited';
        lastMessage = 'Tavily search rate limit or quota reached (HTTP 429).';
        if (attempt < MAX_RETRIES) {
          await sleep(RETRY_BASE_MS * (attempt + 1));
          continue;
        }
        return {
          available: true,
          error: true,
          status: 'rate_limited',
          provider: 'tavily',
          httpStatus: 429,
          results: [],
          message: lastMessage,
        };
      }

      if (response.status >= 500) {
        lastErrorCode = 'server_error';
        lastMessage = `Tavily server error (HTTP ${response.status}).`;
        if (attempt < MAX_RETRIES) {
          await sleep(RETRY_BASE_MS * (attempt + 1));
          continue;
        }
        return {
          available: true,
          error: true,
          status: 'server_error',
          provider: 'tavily',
          httpStatus: response.status,
          results: [],
          message: lastMessage,
        };
      }

      if (!response.ok) {
        return {
          available: true,
          error: true,
          status: 'bad_request',
          provider: 'tavily',
          httpStatus: response.status,
          results: [],
          message: `Tavily request was rejected (HTTP ${response.status}).`,
        };
      }

      const data = await response.json();
      const rawResults = Array.isArray(data?.results) ? data.results : [];

      const safeResults = rawResults
        .filter((item) => {
          if (!item || !isValidHttpUrl(item.url)) return false;
          if (!officialOnly) return true;
          try {
            const hostname = new URL(item.url).hostname.toLowerCase();
            return OFFICIAL_DOMAINS.some(
              (d) => hostname === d || hostname.endsWith(`.${d}`)
            );
          } catch {
            return false;
          }
        })
        .map((item, idx) => ({
          id: `live-web-${idx + 1}`,
          title: String(item.title || 'Official Webpage').slice(0, 180),
          url: item.url,
          snippet: String(item.content || '').slice(0, 420),
          domain: new URL(item.url).hostname,
          score: typeof item.score === 'number' ? item.score : undefined,
          sourceOrigin: 'live-official-search',
          retrievedAt: new Date().toISOString().slice(0, 10),
        }));

      return {
        available: true,
        status: safeResults.length > 0 ? 'ok' : 'empty',
        provider: 'tavily',
        envVarName: statusInfo.envVarName,
        results: safeResults,
        message:
          safeResults.length === 0
            ? 'Live Tavily official-domain search completed but returned no matching pages. Try broadening or clarifying your query.'
            : undefined,
      };
    } catch (err) {
      if (err?.name === 'TimeoutError' || err?.name === 'AbortError') {
        lastErrorCode = 'timeout';
        lastMessage = 'Tavily web search timed out. Please retry shortly.';
      } else {
        lastErrorCode = 'network_error';
        lastMessage = 'Unable to reach Tavily web search service.';
      }
      if (attempt < MAX_RETRIES) {
        await sleep(RETRY_BASE_MS * (attempt + 1));
        continue;
      }
    }
  }

  console.error(`[CivicLens Search] Tavily failed (${lastErrorCode}): ${lastMessage}`);
  return {
    available: true,
    error: true,
    status: lastErrorCode,
    provider: 'tavily',
    results: [],
    message: lastMessage,
  };
}
