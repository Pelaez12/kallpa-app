import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { once } from 'node:events';
import { createKallpaServer } from '../server.mjs';

test('tiktok studio reports unconfigured cleanly without leaking secrets', async () => {
  const dataDir = mkdtempSync(join(tmpdir(), 'kallpa-tt-'));
  const server = createKallpaServer({ env: { PUSH_DATA_DIR: dataDir } });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    const res = await fetch(`${base}/api/tiktok/config`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.configured, false);
    assert.equal(body.connected, false);
    assert.equal((await fetch(`${base}/api/tiktok/auth-url`, { method: 'POST' })).status, 503);
    assert.equal((await fetch(`${base}/tiktok-studio.mjs`)).status, 404);
    assert.equal((await fetch(`${base}/studio.html`)).status, 200);
  } finally {
    server.close();
    await once(server, 'close');
    rmSync(dataDir, { recursive: true, force: true });
  }
});

test('tiktok studio handles OAuth CSRF, profile, video list, CORS PNA and upload flow', async () => {
  const dataDir = mkdtempSync(join(tmpdir(), 'kallpa-tt-'));
  const env = {
    PUBLIC_ORIGIN: 'https://info.comunidadfortaleza.com',
    PUSH_DATA_DIR: dataDir,
    TIKTOK_CLIENT_KEY: 'sandbox_key_test',
    TIKTOK_CLIENT_SECRET: 'super_secret_must_never_leak',
    TIKTOK_REDIRECT_URI: 'https://info.comunidadfortaleza.com/callback.html'
  };
  const calls = [];
  const fakeFetch = async (url, init = {}) => {
    calls.push({ url: String(url), method: init.method || 'GET' });
    if (String(url).includes('/v2/oauth/token/')) {
      return new Response(JSON.stringify({ access_token: 'tok_abc', refresh_token: 'ref_xyz', open_id: 'open_123', scope: 'user.info.basic,video.list,video.upload,video.publish', expires_in: 3600 }), { status: 200 });
    }
    if (String(url).includes('/v2/user/info/')) {
      return new Response(JSON.stringify({ data: { user: { open_id: 'open_123', display_name: 'KALLPA TRIATLON', avatar_url: 'https://example.com/a.jpg' } }, error: { code: 'ok' } }), { status: 200 });
    }
    if (String(url).includes('/v2/video/list/')) {
      return new Response(JSON.stringify({ data: { videos: [{ id: 'v1', title: 'Natacion Verano', view_count: 100 }], has_more: false }, error: { code: 'ok' } }), { status: 200 });
    }
    if (String(url).includes('/creator_info/query/')) {
      return new Response(JSON.stringify({ data: { creator_username: 'kallpa.triatlon.clases', privacy_level_options: ['SELF_ONLY', 'PUBLIC_TO_EVERYONE'], max_video_post_duration_sec: 600 }, error: { code: 'ok' } }), { status: 200 });
    }
    if (String(url).includes('/publish/video/init/')) {
      return new Response(JSON.stringify({ data: { publish_id: 'pub_99', upload_url: 'https://upload.tiktok.example/put' }, error: { code: 'ok' } }), { status: 200 });
    }
    if (String(url) === 'https://upload.tiktok.example/put') {
      return new Response('', { status: 201 });
    }
    if (String(url).includes('/status/fetch/')) {
      return new Response(JSON.stringify({ data: { status: 'PUBLISH_COMPLETE' }, error: { code: 'ok' } }), { status: 200 });
    }
    return new Response('{}', { status: 404 });
  };
  const server = createKallpaServer({ env, fetchImpl: fakeFetch });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    const preflight = await fetch(`${base}/api/tiktok/config`, {
      method: 'OPTIONS',
      headers: { Origin: env.PUBLIC_ORIGIN, 'Access-Control-Request-Private-Network': 'true' }
    });
    assert.equal(preflight.status, 204);
    assert.equal(preflight.headers.get('access-control-allow-origin'), env.PUBLIC_ORIGIN);
    assert.equal(preflight.headers.get('access-control-allow-private-network'), 'true');

    const badOrigin = await fetch(`${base}/api/tiktok/config`, { headers: { Origin: 'https://evil.example' } });
    assert.equal(badOrigin.status, 403);

    const cfg = await (await fetch(`${base}/api/tiktok/config`)).json();
    assert.equal(cfg.configured, true);
    assert.equal(JSON.stringify(cfg).includes(env.TIKTOK_CLIENT_SECRET), false);

    const { authUrl, state } = await (await fetch(`${base}/api/tiktok/auth-url`, { method: 'POST' })).json();
    assert.match(authUrl, /v2\/auth\/authorize/);
    assert.equal(authUrl.includes(env.TIKTOK_CLIENT_SECRET), false);

    const badState = await fetch(`${base}/api/tiktok/token`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'abc', state: 'wrong' })
    });
    assert.equal(badState.status, 403);

    const tok = await (await fetch(`${base}/api/tiktok/token`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'abc', state })
    })).json();
    assert.equal(tok.ok, true);
    assert.equal(tok.profile.display_name, 'KALLPA TRIATLON');
    assert.equal(JSON.stringify(tok).includes('tok_abc'), false);

    const videos = await (await fetch(`${base}/api/tiktok/videos`)).json();
    assert.equal(videos.videos[0].id, 'v1');

    const creator = await (await fetch(`${base}/api/tiktok/creator-info`)).json();
    assert.equal(creator.creator.creator_username, 'kallpa.triatlon.clases');

    const metaB64 = Buffer.from(JSON.stringify({ title: 'Demo Kallpa', privacy_level: 'SELF_ONLY' })).toString('base64');
    const up = await (await fetch(`${base}/api/tiktok/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'video/mp4', 'X-TikTok-Mode': 'direct', 'X-TikTok-Meta': metaB64 },
      body: Buffer.from('fake-mp4-bytes')
    })).json();
    assert.equal(up.ok, true);
    assert.equal(up.publish_id, 'pub_99');

    const st = await (await fetch(`${base}/api/tiktok/status`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ publish_id: 'pub_99' })
    })).json();
    assert.equal(st.status.status, 'PUBLISH_COMPLETE');
    assert.equal((await fetch(`${base}/.local/tiktok-session.json`)).status, 404);
  } finally {
    server.close();
    await once(server, 'close');
    rmSync(dataDir, { recursive: true, force: true });
  }
});
