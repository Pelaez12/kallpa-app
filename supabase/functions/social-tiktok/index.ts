import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.50.0";

const TIKTOK_AUTH_URL = "https://www.tiktok.com/v2/auth/authorize/";
const TIKTOK_API_BASE = "https://open.tiktokapis.com";
const USER_FIELDS = "open_id,avatar_url,display_name";
const VIDEO_FIELDS = "id,title,video_description,cover_image_url,share_url,create_time,duration,view_count,like_count,comment_count,share_count";
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
const ALLOWED_VIDEO_TYPES = new Set(["video/mp4", "video/quicktime", "video/webm"]);
const ALLOWED_ORIGINS = new Set([
  "https://info.comunidadfortaleza.com",
  "https://studio.comunidadfortaleza.com",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
]);

function corsHeaders(req: Request): HeadersInit {
  const origin = req.headers.get("origin") || "";
  const allowOrigin = ALLOWED_ORIGINS.has(origin) ? origin : "https://info.comunidadfortaleza.com";
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-tiktok-filename",
    "Vary": "Origin",
  };
}

function json(req: Request, status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders(req),
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function randomState(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function computeAudit(videos: Array<Record<string, unknown>>) {
  const total = videos.length;
  if (!total) {
    return { total: 0, total_views: 0, avg_views: 0, empty_desc: 0, no_hashtags: 0, top_hashtags: [] };
  }
  let viewsSum = 0;
  let emptyDesc = 0;
  let noHashtags = 0;
  const tagCounts = new Map<string, number>();

  for (const v of videos) {
    viewsSum += Number(v.view_count || 0);
    const text = String(v.video_description || v.title || "").trim();
    if (!text) emptyDesc++;
    const matches = text.match(/#[\p{L}\p{N}_]+/gu) || [];
    if (!matches.length) noHashtags++;
    for (const tag of new Set(matches.map((m) => m.toLowerCase()))) {
      tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
    }
  }
  const topHashtags = [...tagCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([tag, count]) => ({ tag, count }));

  return {
    total,
    total_views: viewsSum,
    avg_views: Math.round(viewsSum / total),
    empty_desc: emptyDesc,
    empty_pct: Math.round((emptyDesc * 100) / total),
    no_hashtags: noHashtags,
    no_hashtags_pct: Math.round((noHashtags * 100) / total),
    top_hashtags: topHashtags,
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders(req) });
  }

  const url = new URL(req.url);
  const route = url.pathname.replace(/^.*\/social-tiktok\/?/, "/").replace(/\/+$/, "") || "/";

  const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const clientKey = (Deno.env.get("TIKTOK_CLIENT_KEY") || "").trim();
  const clientSecret = (Deno.env.get("TIKTOK_CLIENT_SECRET") || "").trim();
  const redirectUri = (Deno.env.get("TIKTOK_REDIRECT_URI") || "https://info.comunidadfortaleza.com/callback.html").trim();
  const scopes = (Deno.env.get("TIKTOK_SCOPES") || "user.info.basic,video.list,video.upload").trim();
  const configured = Boolean(clientKey && clientSecret);

  if (req.method === "GET" && (route === "/" || route === "/status")) {
    return json(req, 200, {
      ok: true,
      service: "Fortaleza Social Studio",
      mode: "multi-tenant-saas",
      configured,
      redirectUri,
      scopes: scopes.split(",").map((s) => s.trim()).filter(Boolean),
    });
  }

  if (req.method === "POST" && route === "/events") {
    const ALLOWED_EVENTS = new Set([
      "ViewContent",
      "AddToCart",
      "InitiateCheckout",
      "PlaceAnOrder",
      "Contact",
      "ClickButton",
      "PageView",
      "CompleteRegistration",
      "Lead",
      "Purchase",
    ]);
    const body = await req.json().catch(() => ({})) as Record<string, unknown>;
    const eventName = typeof body.event === "string" ? body.event.trim() : "";
    if (!ALLOWED_EVENTS.has(eventName)) {
      return json(req, 400, { ok: false, error: "Evento inválido." });
    }
    const eventsToken = (Deno.env.get("TIKTOK_EVENTS_API_TOKEN") || "").trim();
    const pixelCode = (Deno.env.get("TIKTOK_PIXEL_CODE") || "DCM0PGBC77UALB0LLOTG").trim();
    if (!eventsToken) {
      return json(req, 200, { ok: true, relayed: false, reason: "TIKTOK_EVENTS_API_TOKEN_NOT_SET" });
    }
    const eventId = typeof body.event_id === "string" && body.event_id.trim()
      ? body.event_id.trim().slice(0, 128)
      : crypto.randomUUID();
    const pageUrl = typeof body.url === "string" && body.url.startsWith("https://")
      ? body.url.slice(0, 1024)
      : "https://info.comunidadfortaleza.com/";
    const fwdIp = (req.headers.get("x-forwarded-for") || req.headers.get("cf-connecting-ip") || "").split(",")[0].trim();
    const userAgent = (req.headers.get("user-agent") || "").slice(0, 512);
    const userObj: Record<string, string> = {};
    if (fwdIp) userObj.ip = fwdIp;
    if (userAgent) userObj.user_agent = userAgent;
    if (typeof body.ttclid === "string" && body.ttclid.trim()) userObj.ttclid = body.ttclid.trim().slice(0, 256);
    if (typeof body.ttp === "string" && body.ttp.trim()) userObj.ttp = body.ttp.trim().slice(0, 256);

    const rawContents = Array.isArray(body.contents) ? body.contents : [];
    const firstItem = (rawContents[0] || {}) as Record<string, unknown>;
    const contentId = String(body.content_id || firstItem.content_id || "KALLPA-NAT-NINO-12B").slice(0, 100);
    const contentName = String(body.content_name || firstItem.content_name || "Programa Kallpa & Bunker Cross").slice(0, 200);
    const val = Number(body.value) || Number(firstItem.price) || 140;
    const currency = typeof body.currency === "string" && body.currency.length === 3 ? body.currency.toUpperCase() : "PEN";
    const normalizedContents = rawContents.length
      ? rawContents.map((c) => {
          const item = (c || {}) as Record<string, unknown>;
          return {
            content_id: String(item.content_id || contentId).slice(0, 100),
            content_type: "product",
            content_name: String(item.content_name || contentName).slice(0, 200),
            quantity: Math.max(1, Number(item.quantity) || 1),
            price: Number(item.price) || val,
          };
        })
      : [{ content_id: contentId, content_type: "product", content_name: contentName, quantity: 1, price: val }];

    const payload = {
      event_source: "web",
      event_source_id: pixelCode,
      data: [{
        event: eventName,
        event_time: Math.floor(Date.now() / 1000),
        event_id: eventId,
        user: userObj,
        page: { url: pageUrl },
        properties: {
          currency,
          value: val,
          content_type: "product",
          content_id: contentId,
          contents: normalizedContents,
        },
      }],
    };
    const tikRes = await fetch("https://business-api.tiktok.com/open_api/v1.3/event/track/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Access-Token": eventsToken,
      },
      body: JSON.stringify(payload),
    }).catch(() => null);
    if (!tikRes) {
      return json(req, 502, { ok: false, relayed: false, reason: "EVENTS_API_NETWORK_ERROR" });
    }
    const tikJson = await tikRes.json().catch(() => ({})) as Record<string, unknown>;
    return json(req, 200, {
      ok: true,
      relayed: tikRes.ok && Number(tikJson.code) === 0,
      status: tikRes.status,
      code: tikJson.code,
      pixel_code: pixelCode,
      ...(tikJson.code && Number(tikJson.code) !== 0 && typeof tikJson.message === "string"
        ? { message: tikJson.message }
        : {}),
    });
  }

  const authHeader = req.headers.get("authorization") || "";
  if (!authHeader.startsWith("Bearer ")) {
    return json(req, 401, { error: "Inicia sesión en Fortaleza Social Studio primero." });
  }
  const jwt = authHeader.slice(7).trim();
  const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
  const { data: authData, error: authErr } = await admin.auth.getUser(jwt);
  if (authErr || !authData?.user) {
    return json(req, 401, { error: "Sesión inválida o expirada. Vuelve a iniciar sesión." });
  }
  const userId = authData.user.id;

  async function getValidToken(): Promise<string> {
    const { data: conn, error } = await admin
      .from("social_studio_tiktok_connections")
      .select("user_id, open_id, scope, access_token, refresh_token, expires_at")
      .eq("user_id", userId)
      .maybeSingle();
    if (error || !conn?.access_token) {
      throw { status: 401, message: "Conecta tu cuenta de TikTok primero." };
    }
    if (new Date(conn.expires_at).getTime() > Date.now() + 60_000) {
      return conn.access_token;
    }
    if (!conn.refresh_token) {
      await admin.from("social_studio_tiktok_connections").delete().eq("user_id", userId);
      throw { status: 401, message: "Tu conexión de TikTok expiró. Vuelve a conectarla." };
    }
    const form = new URLSearchParams({
      client_key: clientKey,
      client_secret: clientSecret,
      grant_type: "refresh_token",
      refresh_token: conn.refresh_token,
    });
    const res = await fetch(`${TIKTOK_API_BASE}/v2/oauth/token/`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form,
    });
    const tok = await res.json();
    if (!res.ok || !tok.access_token) {
      await admin.from("social_studio_tiktok_connections").delete().eq("user_id", userId);
      throw { status: 401, message: tok.error_description || "No se pudo renovar tu token de TikTok." };
    }
    await admin.from("social_studio_tiktok_connections").update({
      access_token: tok.access_token,
      refresh_token: tok.refresh_token || conn.refresh_token,
      scope: tok.scope || conn.scope,
      expires_at: new Date(Date.now() + (Number(tok.expires_in) || 3600) * 1000).toISOString(),
      updated_at: new Date().toISOString(),
    }).eq("user_id", userId);
    return tok.access_token;
  }

  async function tiktokJson(path: string, method = "GET", body?: unknown) {
    const token = await getValidToken();
    const res = await fetch(`${TIKTOK_API_BASE}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body !== undefined ? { "Content-Type": "application/json; charset=UTF-8" } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const data = await res.json();
    if (!res.ok || (data.error?.code && data.error.code !== "ok")) {
      throw {
        status: res.status >= 400 ? res.status : 502,
        message: data.error?.message || data.message || `TikTok API error (${data.error?.code || res.status})`,
        code: data.error?.code,
      };
    }
    return data;
  }

  try {
    if (req.method === "GET" && route === "/connection") {
      const { data: conn } = await admin
        .from("social_studio_tiktok_connections")
        .select("open_id, display_name, avatar_url, scope, updated_at")
        .eq("user_id", userId)
        .maybeSingle();
      const { data: uploads } = await admin
        .from("social_studio_upload_logs")
        .select("id, publish_id, filename, mode, status, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(10);
      return json(req, 200, {
        configured,
        connected: Boolean(conn),
        profile: conn ? { open_id: conn.open_id, display_name: conn.display_name, avatar_url: conn.avatar_url } : null,
        scope: conn?.scope || null,
        uploads: uploads || [],
      });
    }

    if (req.method === "POST" && route === "/disconnect") {
      await admin.from("social_studio_tiktok_connections").delete().eq("user_id", userId);
      return json(req, 200, { ok: true });
    }

    if (req.method === "POST" && route === "/delete-account-data") {
      await admin.from("social_studio_oauth_states").delete().eq("user_id", userId);
      await admin.from("social_studio_tiktok_connections").delete().eq("user_id", userId);
      await admin.from("social_studio_upload_logs").delete().eq("user_id", userId);
      return json(req, 200, { ok: true });
    }

    if (!configured) {
      return json(req, 503, { error: "Faltan los secretos TIKTOK_CLIENT_KEY y TIKTOK_CLIENT_SECRET en Supabase." });
    }

    if (req.method === "POST" && route === "/auth-url") {
      await admin.from("social_studio_oauth_states").delete().lt("expires_at", new Date().toISOString());
      const state = randomState();
      await admin.from("social_studio_oauth_states").insert({
        state,
        user_id: userId,
        expires_at: new Date(Date.now() + 10 * 60_000).toISOString(),
      });
      const params = new URLSearchParams({
        client_key: clientKey,
        scope: scopes,
        response_type: "code",
        redirect_uri: redirectUri,
        state,
      });
      return json(req, 200, { authUrl: `${TIKTOK_AUTH_URL}?${params.toString()}`, state });
    }

    if (req.method === "POST" && route === "/token") {
      const body = await req.json().catch(() => ({}));
      const code = typeof body.code === "string" ? body.code.trim() : "";
      const state = typeof body.state === "string" ? body.state.trim() : "";
      if (!code || !state) return json(req, 400, { error: "Falta el código o estado OAuth." });

      const { data: stateRow } = await admin
        .from("social_studio_oauth_states")
        .select("state, user_id, expires_at")
        .eq("state", state)
        .eq("user_id", userId)
        .maybeSingle();
      if (!stateRow || new Date(stateRow.expires_at).getTime() < Date.now()) {
        return json(req, 403, { error: "Estado OAuth inválido o expirado. Vuelve a conectar TikTok." });
      }
      await admin.from("social_studio_oauth_states").delete().eq("state", state);

      const form = new URLSearchParams({
        client_key: clientKey,
        client_secret: clientSecret,
        code,
        grant_type: "authorization_code",
        redirect_uri: redirectUri,
      });
      const res = await fetch(`${TIKTOK_API_BASE}/v2/oauth/token/`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: form,
      });
      const tok = await res.json();
      if (!res.ok || !tok.access_token) {
        return json(req, 400, { error: tok.error_description || tok.error || "TikTok rechazó el intercambio de código." });
      }

      const infoRes = await fetch(`${TIKTOK_API_BASE}/v2/user/info/?fields=${encodeURIComponent(USER_FIELDS)}`, {
        headers: { Authorization: `Bearer ${tok.access_token}` },
      }).then((r) => r.json()).catch(() => ({}));
      const user = infoRes.data?.user || {};

      await admin.from("social_studio_tiktok_connections").upsert({
        user_id: userId,
        open_id: tok.open_id || user.open_id || "",
        display_name: user.display_name || null,
        avatar_url: user.avatar_url || null,
        scope: tok.scope || "",
        access_token: tok.access_token,
        refresh_token: tok.refresh_token || null,
        expires_at: new Date(Date.now() + (Number(tok.expires_in) || 3600) * 1000).toISOString(),
        updated_at: new Date().toISOString(),
      });

      return json(req, 200, {
        ok: true,
        scope: tok.scope || "",
        profile: {
          open_id: tok.open_id || user.open_id || "",
          display_name: user.display_name || "Cuenta TikTok",
          avatar_url: user.avatar_url || null,
        },
      });
    }

    if (req.method === "GET" && route === "/videos") {
      const data = await tiktokJson(`/v2/video/list/?fields=${encodeURIComponent(VIDEO_FIELDS)}`, "POST", { max_count: 20 });
      const videos = data.data?.videos || [];
      return json(req, 200, {
        videos,
        has_more: Boolean(data.data?.has_more),
        cursor: data.data?.cursor || null,
        audit: computeAudit(videos),
      });
    }

    if (req.method === "POST" && route === "/upload") {
      const contentType = (req.headers.get("content-type") || "video/mp4").split(";")[0].trim();
      if (!ALLOWED_VIDEO_TYPES.has(contentType)) {
        return json(req, 415, { error: "Formato no permitido. Usa MP4, MOV o WEBM." });
      }
      const filename = decodeURIComponent(req.headers.get("x-tiktok-filename") || "video.mp4").slice(0, 120);
      const buffer = new Uint8Array(await req.arrayBuffer());
      if (!buffer.byteLength) return json(req, 400, { error: "El archivo de video está vacío." });
      if (buffer.byteLength > MAX_VIDEO_BYTES) return json(req, 413, { error: "El video supera el límite de 50 MB." });

      const initRes = await tiktokJson("/v2/post/publish/inbox/video/init/", "POST", {
        source_info: {
          source: "FILE_UPLOAD",
          video_size: buffer.byteLength,
          chunk_size: buffer.byteLength,
          total_chunk_count: 1,
        },
      });
      const uploadUrl = initRes.data?.upload_url;
      const publishId = initRes.data?.publish_id;
      if (!uploadUrl || !publishId) {
        return json(req, 502, { error: "TikTok no devolvió upload_url o publish_id." });
      }
      const putRes = await fetch(uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": contentType,
          "Content-Length": String(buffer.byteLength),
          "Content-Range": `bytes 0-${buffer.byteLength - 1}/${buffer.byteLength}`,
        },
        body: buffer,
      });
      if (!putRes.ok) {
        return json(req, 502, { error: `Error al subir el video a TikTok (HTTP ${putRes.status}).` });
      }
      await admin.from("social_studio_upload_logs").insert({
        user_id: userId,
        publish_id: publishId,
        filename,
        mode: "inbox",
        status: "PROCESSING_UPLOAD",
      });
      return json(req, 200, { ok: true, mode: "inbox", publish_id: publishId });
    }

    if (req.method === "POST" && route === "/publish-status") {
      const body = await req.json().catch(() => ({}));
      const publishId = typeof body.publish_id === "string" ? body.publish_id.trim() : "";
      if (!publishId) return json(req, 400, { error: "Falta publish_id." });
      const info = await tiktokJson("/v2/post/publish/status/fetch/", "POST", { publish_id: publishId });
      const status = info.data?.status || "PROCESSING";
      await admin.from("social_studio_upload_logs")
        .update({ status })
        .eq("user_id", userId)
        .eq("publish_id", publishId);
      return json(req, 200, { status: info.data || null });
    }

    return json(req, 404, { error: "Ruta no encontrada." });
  } catch (err: unknown) {
    const e = err as { status?: number; message?: string; code?: string };
    return json(req, e?.status || 500, { error: e?.message || "Error interno en Fortaleza Social Studio.", code: e?.code });
  }
});
