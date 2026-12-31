/**
 * SenseLab Cloudflare Worker Proxy Template for Gemini 3.5 Flash Lite (worker.js)
 *
 * Deploy:
 *   1. wrangler secret put GEMINI_API_KEY
 *   2. wrangler deploy worker.js
 *
 * Client usage:
 *   Set localStorage.setItem('senselab_worker_url', 'https://your-worker.workers.dev')
 *   Supports both standard POST (/generate) and SSE streaming POST (/stream).
 */

const MODEL_ID = 'gemini-3.5-flash-lite';
const FALLBACK_MODEL_ID = 'gemini-flash-latest';
const AI_STUDIO_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

function corsHeaders(origin = '*') {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin'
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '*';
    const headers = corsHeaders(origin);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers });
    }

    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed. Use POST.' }), {
        status: 405,
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
    }

    const apiKey = env?.GEMINI_API_KEY;
    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'Missing GEMINI_API_KEY worker secret.' }), {
        status: 500,
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
    }

    let payload;
    try {
      payload = await request.json();
    } catch (_) {
      return new Response(JSON.stringify({ error: 'Invalid JSON request body.' }), {
        status: 400,
        headers: { ...headers, 'Content-Type': 'application/json' }
      });
    }

    const url = new URL(request.url);
    const wantsStream = url.pathname.endsWith('/stream') || url.searchParams.get('stream') === '1';
    const endpoint = wantsStream
      ? `${AI_STUDIO_BASE}/${MODEL_ID}:streamGenerateContent?alt=sse`
      : `${AI_STUDIO_BASE}/${MODEL_ID}:generateContent`;

    const body = JSON.stringify({
      systemInstruction: payload.systemInstruction,
      contents: payload.contents || [{ role: 'user', parts: [{ text: String(payload.prompt || '') }] }],
      generationConfig: {
        maxOutputTokens: Math.min(400, Number(payload?.generationConfig?.maxOutputTokens) || 300)
      }
    });

    let upstream = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body
    });

    if (upstream.status === 404) {
      const fallbackEndpoint = wantsStream
        ? `${AI_STUDIO_BASE}/${FALLBACK_MODEL_ID}:streamGenerateContent?alt=sse`
        : `${AI_STUDIO_BASE}/${FALLBACK_MODEL_ID}:generateContent`;
      upstream = await fetch(fallbackEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body
      });
    }

    if (wantsStream && upstream.ok && upstream.body) {
      return new Response(upstream.body, {
        status: upstream.status,
        headers: {
          ...headers,
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache'
        }
      });
    }

    const text = await upstream.text();
    return new Response(text, {
      status: upstream.status,
      headers: { ...headers, 'Content-Type': 'application/json; charset=utf-8' }
    });
  }
};
