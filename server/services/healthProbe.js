/**
 * Shared Safe Server-Side Health & Connectivity Probe (Express + Cloudflare Workers)
 *
 * By default (probe=false), reports configuration status honestly WITHOUT
 * marking services as "Ready" until a real probe confirms connectivity.
 * When probe=true, runs lightweight server-side checks against Gemini & Tavily
 * and returns ONLY status codes and safe summaries (never keys or auth headers).
 */

import { CIVIC_SOURCES, REGISTRY_METADATA } from '../data/sources.js';
import { getGeminiModelName, isGeminiConfigured } from './geminiService.js';
import { getSearchEnvStatus, searchOfficialWeb } from './webSearchService.js';

function readEnvKey(env, name) {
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

export async function probeGemini(env) {
  if (!isGeminiConfigured(env)) {
    return { status: 'not_configured', message: 'GEMINI_API_KEY is not set.' };
  }

  const apiKey = readEnvKey(env, 'GEMINI_API_KEY');
  const model = getGeminiModelName(env);
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: 'Respond with OK' }] }],
        generationConfig: { maxOutputTokens: 4, temperature: 0 },
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (res.ok) {
      return {
        status: 'ready',
        httpStatus: res.status,
        model,
        message: `Live check passed (${model}).`,
      };
    }

    if (res.status === 401 || res.status === 403) {
      return {
        status: 'error',
        httpStatus: res.status,
        model,
        message: `Authentication failed (HTTP ${res.status}). Check GEMINI_API_KEY.`,
      };
    }

    if (res.status === 404) {
      return {
        status: 'error',
        httpStatus: 404,
        model,
        message: `Model "${model}" unavailable (HTTP 404). Set GEMINI_MODEL=gemini-3.5-flash-lite.`,
      };
    }

    if (res.status === 429) {
      return {
        status: 'error',
        httpStatus: 429,
        model,
        message: 'Rate limit or quota reached (HTTP 429).',
      };
    }

    return {
      status: 'error',
      httpStatus: res.status,
      model,
      message: `Upstream error (HTTP ${res.status}).`,
    };
  } catch (err) {
    return {
      status: 'error',
      model,
      message:
        err?.name === 'TimeoutError'
          ? 'Gemini connectivity check timed out.'
          : 'Unable to reach Gemini API.',
    };
  }
}

export async function probeTavily(env) {
  const statusInfo = getSearchEnvStatus(env);
  if (!statusInfo.configured) {
    return {
      status: 'not_configured',
      message: 'TAVILY_API_KEY / SEARCH_API_KEY is not set.',
    };
  }

  const probe = await searchOfficialWeb({
    query: 'Kolkata Municipal Corporation',
    location: 'Kolkata',
    maxResults: 1,
    officialOnly: true,
    env,
  });

  if (probe.status === 'ok' || probe.status === 'empty') {
    return {
      status: 'ready',
      envVarDetected: statusInfo.envVarName,
      resultCount: probe.results.length,
      message: `Live check passed (${probe.results.length} official result).`,
    };
  }

  return {
    status: 'error',
    envVarDetected: statusInfo.envVarName,
    httpStatus: probe.httpStatus,
    message: probe.message || 'Tavily connectivity check failed.',
  };
}

export async function buildHealthReport({
  env,
  probe = false,
  service = 'CivicLens AI API',
  persistenceMode = 'server-local-json',
} = {}) {
  const geminiReady = isGeminiConfigured(env);
  const searchInfo = getSearchEnvStatus(env);

  let aiStatus = geminiReady ? 'configured' : 'not_configured';
  let aiMessage = geminiReady
    ? 'Key configured — run live check to verify connectivity.'
    : 'GEMINI_API_KEY is not set — local fallback engine active.';

  let searchStatus = searchInfo.configured ? 'configured' : 'not_configured';
  let searchMessage = searchInfo.configured
    ? `Key detected (${searchInfo.envVarName}) — run live check to verify connectivity.`
    : 'TAVILY_API_KEY / SEARCH_API_KEY is not set — curated registry active.';

  if (probe) {
    const [gProbe, tProbe] = await Promise.all([probeGemini(env), probeTavily(env)]);
    aiStatus = gProbe.status;
    aiMessage = gProbe.message;
    searchStatus = tProbe.status;
    searchMessage = tProbe.message;
  }

  return {
    ok: true,
    service,
    probed: probe,
    timestamp: new Date().toISOString(),
    ai: {
      geminiConfigured: geminiReady,
      status: aiStatus, // ready | configured | not_configured | error
      message: aiMessage,
      model: geminiReady ? getGeminiModelName(env) : null,
      mode: geminiReady && aiStatus !== 'error' ? 'gemini-live' : 'local-rules',
      visionSupported: geminiReady && aiStatus !== 'error',
      chatSupported: geminiReady && aiStatus !== 'error',
      fallbackAvailable: true,
    },
    search: {
      liveWebConfigured: searchInfo.configured,
      status: searchStatus, // ready | configured | not_configured | error
      message: searchMessage,
      provider: 'tavily',
      envVarDetected: searchInfo.envVarName,
    },
    maps: {
      provider: 'openstreetmap-leaflet',
      status: 'ready',
      apiKeyRequired: false,
    },
    sources: {
      count: CIVIC_SOURCES.length,
      ...REGISTRY_METADATA,
    },
    persistence: {
      mode: persistenceMode,
      cloudSynced: false,
    },
  };
}
