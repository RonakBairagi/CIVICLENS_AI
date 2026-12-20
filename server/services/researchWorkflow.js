/**
 * Unified Civic Research Pipeline (shared by Express and Cloudflare Workers / Pages Functions)
 *
 * Flow:
 *   User query -> Tavily live official-domain search -> validated results
 *              -> Gemini structured analysis (grounded in curated + live results)
 *              -> Sourced research response
 *
 * Resilience rules:
 * - If Tavily SUCCEEDS and Gemini FAILS: preserves ALL live Tavily search results
 *   and returns a clear `fallbackReason` + `upstreamErrorType` (never discards evidence!).
 * - If Gemini SUCCEEDS and Tavily FAILS/unconfigured: never claims live web search ran.
 * - Never fabricates URLs, live results, or successful AI responses.
 */

import { searchOfficialWeb } from './webSearchService.js';
import { analyzeWithGemini, isGeminiConfigured } from './geminiService.js';
import { runLocalAnalysis } from './localAnalyzer.js';

export async function runCivicResearch(input, env) {
  // Step 1: Run Tavily official-domain web search (returns honestly if unconfigured/failed)
  const liveWeb = await searchOfficialWeb({
    query: input.description.slice(0, 180),
    location: input.location,
    maxResults: 5,
    officialOnly: true,
    env,
  });

  // Step 2: Run Gemini analysis grounded in BOTH curated registry + Tavily live results
  if (isGeminiConfigured(env)) {
    try {
      const result = await analyzeWithGemini({
        ...input,
        liveWeb,
        env,
      });
      return result;
    } catch (err) {
      const errorCode = err?.code || (err?.name === 'TimeoutError' ? 'timeout' : 'ai_unavailable');
      console.error(`[CivicLens Research] Gemini failed (${errorCode}):`, err?.message || 'unknown');

      // Preserve ALL real Tavily search results even when Gemini fails!
      const fallback = runLocalAnalysis(input);
      return {
        ...fallback,
        fallbackUsed: true,
        fallbackReason:
          err?.message ||
          'Live Gemini analysis failed or timed out. Showing local rule-based summary alongside any retrieved search results.',
        upstreamErrorType: errorCode,
        liveWebResults: liveWeb.results || [],
        liveWebStatus: liveWeb.status || 'unconfigured',
        liveWebMessage: liveWeb.message,
      };
    }
  }

  // Gemini not configured: clearly mark local rule engine while STILL returning real Tavily results if configured!
  const local = runLocalAnalysis(input);
  return {
    ...local,
    liveWebResults: liveWeb.results || [],
    liveWebStatus: liveWeb.status || 'unconfigured',
    liveWebMessage: liveWeb.message,
    ...(liveWeb.results?.length > 0
      ? {
          engineNotice:
            `Live Tavily search returned ${liveWeb.results.length} official-domain result(s), shown below. AI synthesis used the verified local rule engine because GEMINI_API_KEY is not configured.`,
        }
      : {}),
  };
}
