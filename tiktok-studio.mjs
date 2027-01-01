import { randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync, renameSync, existsSync, unlinkSync } from 'node:fs';
import { resolve } from 'node:path';

const TIKTOK_AUTH_URL = 'https://www.tiktok.com/v2/auth/authorize/';
const TIKTOK_API_BASE = 'https://open.tiktokapis.com';
const MAX_VIDEO_BYTES = 55 * 1024 * 1024;
const ALLOWED_VIDEO_TYPES = new Set(['video/mp4', 'video/quicktime', 'video/webm']);
const USER_FIELDS = 'open_id,avatar_url,display_name';
const VIDEO_FIELDS = 'id,title,video_description,cover_image_url,share_url,create_time,duration,view_count,like_count,comment_count,share_count';

function readJsonLimited(request, maxBytes = 16384) {
  return new Promise((resolvePromise, reject) => {
    let total = 0;
    const chunks = [];
    request.on('data', chunk => {
      total += chunk.length;
      if (total > maxBytes) {
        request.destroy();
        reject({ status: 413, error: 'Solicitud demasiado grande.' });
        return;
      }
      chunks.push(chunk);
    });
    request.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) return resolvePromise({});
      try { resolvePromise(JSON.parse(raw)); } catch { reject({ status: 400, error: 'JSON inválido.' }); }
    });
    request.on('error', () => reject({ status: 400, error: 'No se pudo leer la solicitud.' }));
  });
}

function readBinaryLimited(request, maxBytes = MAX_VIDEO_BYTES) {
  return new Promise((resolvePromise, reject) => {
    let total = 0;
    const chunks = [];
    request.on('data', chunk => {
      total += chunk.length;
      if (total > maxBytes) {
        request.destroy();
        reject({ status: 413, error: 'El video supera el límite permitido de 55 MB.' });
        return;
      }
      chunks.push(chunk);
    });
    request.on('end', () => resolvePromise(Buffer.concat(chunks)));
    request.on('error', () => reject({ status: 400, error: 'No se pudo leer el archivo de video.' }));
  });
}

function isAllowedOrigin(originHeader, allowedOrigins) {
  if (!originHeader) return false;
  if (allowedOrigins.has(originHeader)) return true;
  try {
    const parsed = new URL(originHeader);
    return parsed.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(parsed.hostname);
  } catch {
    return false;
  }
}

export function createTikTokStudioHandler({ env = process.env, dataDir, fetchImpl = fetch } = {}) {
  const clientKey = (env.TIKTOK_CLIENT_KEY || '').trim();
  const clientSecret = (env.TIKTOK_CLIENT_SECRET || '').trim();
  const redirectUri = (env.TIKTOK_REDIRECT_URI || 'https://info.comunidadfortaleza.com/callback.html').trim();
  const scopes = (env.TIKTOK_SCOPES || 'user.info.basic,video.list,video.upload,video.publish').trim();
  const publicOrigin = (env.PUBLIC_ORIGIN || 'https://info.comunidadfortaleza.com').replace(/\/$/, '');
  const allowedOrigins = new Set([publicOrigin]);
  try { allowedOrigins.add(new URL(redirectUri).origin); } catch { /* ignore invalid redirectUri */ }
  const sessionFile = resolve(dataDir, 'tiktok-session.json');
  const configured = Boolean(clientKey && clientSecret);
  const pendingStates = new Map();

  let session = null;
  if (existsSync(sessionFile)) {
    try { session = JSON.parse(readFileSync(sessionFile, 'utf8')); } catch { session = null; }
  }

  function saveSession(nextSession) {
    session = nextSession;
    writeFileSync(`${sessionFile}.tmp`, JSON.stringify(nextSession), { mode: 0o600 });
    renameSync(`${sessionFile}.tmp`, sessionFile);
  }

  function clearSession() {
    session = null;
    if (existsSync(sessionFile)) unlinkSync(sessionFile);
  }

  function setCorsHeaders(request, response) {
    const originHeader = request.headers.origin;
    if (isAllowedOrigin(originHeader, allowedOrigins)) {
      response.setHeader('Access-Control-Allow-Origin', originHeader);
      response.setHeader('Vary', 'Origin');
      response.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      response.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-TikTok-Mode, X-TikTok-Meta');
      if (request.headers['access-control-request-private-network'] === 'true') {
        response.setHeader('Access-Control-Allow-Private-Network', 'true');
      }
    }
  }

  function sendJson(response, status, data) {
    response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    response.end(JSON.stringify(data));
  }

  async function refreshTokenIfNeeded() {
    if (!session?.access_token) throw { status: 401, error: 'Conecta tu cuenta de TikTok primero.' };
    const expiresAt = Number(session.expires_at || 0);
    if (expiresAt > Date.now() + 60_000) return session.access_token;
    if (!session.refresh_token) {
      clearSession();
      throw { status: 401, error: 'Sesión expirada. Vuelve a conectar tu cuenta de TikTok.' };
    }
    const body = new URLSearchParams({
      client_key: clientKey,
      client_secret: clientSecret,
      grant_type: 'refresh_token',
      refresh_token: session.refresh_token
    });
    const res = await fetchImpl(`${TIKTOK_API_BASE}/v2/oauth/token/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body
    });
    const data = await res.json();
    if (!res.ok || !data.access_token) {
      clearSession();
      throw { status: 401, error: data.error_description || 'No se pudo renovar el token de TikTok.' };
    }
    saveSession({
      access_token: data.access_token,
      refresh_token: data.refresh_token || session.refresh_token,
      open_id: data.open_id || session.open_id,
      scope: data.scope || session.scope,
      expires_at: Date.now() + (Number(data.expires_in) || 3600) * 1000
    });
    return session.access_token;
  }

  async function tiktokJson(path, { method = 'GET', body } = {}) {
    const token = await refreshTokenIfNeeded();
    const res = await fetchImpl(`${TIKTOK_API_BASE}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body !== undefined ? { 'Content-Type': 'application/json; charset=UTF-8' } : {})
      },
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
    const data = await res.json();
    if (!res.ok || (data.error?.code && data.error.code !== 'ok')) {
      throw { status: res.status >= 400 ? res.status : 502, error: data.error?.message || data.message || `Error TikTok API (${data.error?.code || res.status})`, details: data.error || null };
    }
    return data;
  }

  return async function handleTikTokRoute(request, response, url) {
    if (!url.pathname.startsWith('/api/tiktok/')) return false;
    setCorsHeaders(request, response);

    if (request.method === 'OPTIONS') {
      response.writeHead(204);
      response.end();
      return true;
    }

    const originHeader = request.headers.origin;
    if (originHeader && !isAllowedOrigin(originHeader, allowedOrigins)) {
      sendJson(response, 403, { error: 'Origen no permitido.' });
      return true;
    }

    try {
      if (request.method === 'GET' && url.pathname === '/api/tiktok/config') {
        sendJson(response, 200, {
          configured,
          connected: Boolean(session?.access_token),
          redirectUri,
          scopes: scopes.split(',').map(s => s.trim()).filter(Boolean),
          grantedScope: session?.scope || null
        });
        return true;
      }

      if (!configured) {
        sendJson(response, 503, {
          error: 'Configura TIKTOK_CLIENT_KEY y TIKTOK_CLIENT_SECRET en tu archivo local .env y reinicia npm start.'
        });
        return true;
      }

      if (request.method === 'POST' && url.pathname === '/api/tiktok/auth-url') {
        const now = Date.now();
        for (const [key, exp] of pendingStates) if (exp < now) pendingStates.delete(key);
        if (pendingStates.size >= 500) {
          const oldestKey = pendingStates.keys().next().value;
          if (oldestKey) pendingStates.delete(oldestKey);
        }
        const state = randomBytes(16).toString('hex');
        pendingStates.set(state, now + 10 * 60_000);
        const params = new URLSearchParams({
          client_key: clientKey,
          scope: scopes,
          response_type: 'code',
          redirect_uri: redirectUri,
          state
        });
        sendJson(response, 200, { authUrl: `${TIKTOK_AUTH_URL}?${params.toString()}`, state });
        return true;
      }

      if (request.method === 'POST' && url.pathname === '/api/tiktok/token') {
        const body = await readJsonLimited(request);
        if (typeof body.code !== 'string' || !body.code.trim()) {
          sendJson(response, 400, { error: 'Falta el código de autorización.' });
          return true;
        }
        if (typeof body.state !== 'string' || !pendingStates.has(body.state)) {
          sendJson(response, 403, { error: 'Estado OAuth inválido o expirado. Inicia la conexión nuevamente.' });
          return true;
        }
        pendingStates.delete(body.state);
        const form = new URLSearchParams({
          client_key: clientKey,
          client_secret: clientSecret,
          code: body.code.trim(),
          grant_type: 'authorization_code',
          redirect_uri: redirectUri
        });
        const res = await fetchImpl(`${TIKTOK_API_BASE}/v2/oauth/token/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: form
        });
        const data = await res.json();
        if (!res.ok || !data.access_token) {
          sendJson(response, 400, { error: data.error_description || data.error || 'TikTok rechazó el intercambio de código.' });
          return true;
        }
        saveSession({
          access_token: data.access_token,
          refresh_token: data.refresh_token || '',
          open_id: data.open_id || '',
          scope: data.scope || '',
          expires_at: Date.now() + (Number(data.expires_in) || 3600) * 1000
        });
        let profile = null;
        try {
          const info = await tiktokJson(`/v2/user/info/?fields=${encodeURIComponent(USER_FIELDS)}`);
          profile = info.data?.user || null;
        } catch { profile = null; }
        sendJson(response, 200, { ok: true, grantedScope: session.scope, profile });
        return true;
      }

      if (request.method === 'POST' && url.pathname === '/api/tiktok/disconnect') {
        clearSession();
        sendJson(response, 200, { ok: true });
        return true;
      }

      if (request.method === 'GET' && url.pathname === '/api/tiktok/profile') {
        const info = await tiktokJson(`/v2/user/info/?fields=${encodeURIComponent(USER_FIELDS)}`);
        sendJson(response, 200, { user: info.data?.user || null });
        return true;
      }

      if (request.method === 'GET' && url.pathname === '/api/tiktok/videos') {
        const info = await tiktokJson(`/v2/video/list/?fields=${encodeURIComponent(VIDEO_FIELDS)}`, {
          method: 'POST',
          body: { max_count: 20 }
        });
        sendJson(response, 200, { videos: info.data?.videos || [], cursor: info.data?.cursor || null, has_more: Boolean(info.data?.has_more) });
        return true;
      }

      if (request.method === 'GET' && url.pathname === '/api/tiktok/creator-info') {
        const info = await tiktokJson('/v2/post/publish/creator_info/query/', { method: 'POST', body: {} });
        sendJson(response, 200, { creator: info.data || null });
        return true;
      }

      if (request.method === 'POST' && url.pathname === '/api/tiktok/upload') {
        const mode = request.headers['x-tiktok-mode'] === 'direct' ? 'direct' : 'inbox';
        const contentType = (request.headers['content-type'] || 'video/mp4').split(';')[0].trim();
        if (!ALLOWED_VIDEO_TYPES.has(contentType)) {
          sendJson(response, 415, { error: 'Formato no permitido. Usa MP4, MOV o WEBM.' });
          return true;
        }
        let meta = {};
        if (request.headers['x-tiktok-meta']) {
          try { meta = JSON.parse(Buffer.from(String(request.headers['x-tiktok-meta']), 'base64').toString('utf8')); }
          catch { sendJson(response, 400, { error: 'Metadatos de video inválidos.' }); return true; }
        }
        if (mode === 'direct' && !meta.privacy_level) {
          sendJson(response, 400, { error: 'Selecciona el nivel de privacidad antes de publicar.' });
          return true;
        }
        const videoBuffer = await readBinaryLimited(request);
        if (!videoBuffer.length) {
          sendJson(response, 400, { error: 'El archivo de video está vacío.' });
          return true;
        }
        const initPath = mode === 'direct' ? '/v2/post/publish/video/init/' : '/v2/post/publish/inbox/video/init/';
        const initPayload = mode === 'direct'
          ? {
              post_info: {
                title: String(meta.title || '').slice(0, 2200),
                privacy_level: String(meta.privacy_level),
                disable_comment: Boolean(meta.disable_comment),
                disable_duet: Boolean(meta.disable_duet),
                disable_stitch: Boolean(meta.disable_stitch),
                brand_content_toggle: Boolean(meta.brand_content_toggle),
                brand_organic_toggle: Boolean(meta.brand_organic_toggle)
              },
              source_info: {
                source: 'FILE_UPLOAD',
                video_size: videoBuffer.length,
                chunk_size: videoBuffer.length,
                total_chunk_count: 1
              }
            }
          : {
              source_info: {
                source: 'FILE_UPLOAD',
                video_size: videoBuffer.length,
                chunk_size: videoBuffer.length,
                total_chunk_count: 1
              }
            };
        const initRes = await tiktokJson(initPath, { method: 'POST', body: initPayload });
        const uploadUrl = initRes.data?.upload_url;
        const publishId = initRes.data?.publish_id;
        let validUploadUrl = false;
        try {
          const parsedUpload = new URL(String(uploadUrl || ''));
          validUploadUrl = parsedUpload.protocol === 'https:' && !parsedUpload.username && !parsedUpload.password;
        } catch { validUploadUrl = false; }
        if (!validUploadUrl || !publishId) {
          sendJson(response, 502, { error: 'TikTok no devolvió upload_url seguro o publish_id.' });
          return true;
        }
        const putRes = await fetchImpl(uploadUrl, {
          method: 'PUT',
          headers: {
            'Content-Type': contentType,
            'Content-Length': String(videoBuffer.length),
            'Content-Range': `bytes 0-${videoBuffer.length - 1}/${videoBuffer.length}`
          },
          body: videoBuffer
        });
        if (!putRes.ok) {
          sendJson(response, 502, { error: `Error al subir el archivo a TikTok (HTTP ${putRes.status}).` });
          return true;
        }
        sendJson(response, 200, { ok: true, mode, publish_id: publishId });
        return true;
      }

      if (request.method === 'POST' && url.pathname === '/api/tiktok/status') {
        const body = await readJsonLimited(request);
        if (typeof body.publish_id !== 'string' || !body.publish_id.trim()) {
          sendJson(response, 400, { error: 'Falta publish_id.' });
          return true;
        }
        const info = await tiktokJson('/v2/post/publish/status/fetch/', {
          method: 'POST',
          body: { publish_id: body.publish_id.trim() }
        });
        sendJson(response, 200, { status: info.data || null });
        return true;
      }

      sendJson(response, 404, { error: 'Ruta TikTok no encontrada.' });
      return true;
    } catch (error) {
      sendJson(response, error?.status || 500, { error: error?.error || 'Error procesando la solicitud TikTok.', details: error?.details || undefined });
      return true;
    }
  };
}
