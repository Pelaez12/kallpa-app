(() => {
  const SUPABASE_URL = 'https://npekysjbvcqtqcunhgjp.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_PZCcEWyPW5xRaQEGDYGkFg_KKrZ-toV';
  const FN_BASE = `${SUPABASE_URL}/functions/v1/social-tiktok`;

  const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

  const notice = document.getElementById('global-notice');
  const authView = document.getElementById('auth-view');
  const appView = document.getElementById('app-view');
  const cloudBadge = document.getElementById('cloud-badge');
  const ttBadge = document.getElementById('tt-badge');
  const tabLogin = document.getElementById('tab-login');
  const tabSignup = document.getElementById('tab-signup');
  const authSubmitBtn = document.getElementById('auth-submit-btn');
  const ttDisconnected = document.getElementById('tt-disconnected');
  const ttConnected = document.getElementById('tt-connected');
  const auditSection = document.getElementById('audit-section');
  const uploadSection = document.getElementById('upload-section');
  const uploadStatus = document.getElementById('upload-status');
  const videoFileInput = document.getElementById('video-file');
  const videoPreview = document.getElementById('video-preview');
  const uploadBtn = document.getElementById('upload-btn');

  let authMode = 'login';
  let previewUrl = null;
  let currentSession = null;

  function showNotice(msg, kind = '') {
    notice.hidden = false;
    notice.className = `studio-alert ${kind}`.trim();
    notice.textContent = msg;
  }

  function showUploadStatus(msg, kind = '') {
    uploadStatus.hidden = false;
    uploadStatus.className = `studio-alert ${kind}`.trim();
    uploadStatus.textContent = msg;
  }

  function setBadge(el, text, kind) {
    el.className = `studio-badge ${kind}`;
    el.textContent = text;
  }

  function safeHttpsUrl(value) {
    if (typeof value !== 'string') return '';
    try {
      const parsed = new URL(value);
      return parsed.protocol === 'https:' ? parsed.href : '';
    } catch {
      return '';
    }
  }

  async function apiFetch(route, options = {}) {
    const headers = new Headers(options.headers || {});
    if (currentSession?.access_token) {
      headers.set('Authorization', `Bearer ${currentSession.access_token}`);
    }
    const res = await fetch(`${FN_BASE}${route}`, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Error HTTP ${res.status}`);
    return data;
  }

  function renderAudit(audit) {
    const kpis = document.getElementById('audit-kpis');
    const tags = document.getElementById('audit-hashtags');
    kpis.innerHTML = '';
    tags.innerHTML = '';
    if (!audit) return;
    const cards = [
      [String(audit.total ?? 0), 'Videos analizados'],
      [String(audit.total_views ?? 0), 'Vistas totales'],
      [String(audit.avg_views ?? 0), 'Promedio por video'],
      [`${audit.empty_pct ?? 0}%`, `Sin descripción (${audit.empty_desc ?? 0})`],
      [`${audit.no_hashtags_pct ?? 0}%`, `Sin hashtags (${audit.no_hashtags ?? 0})`]
    ];
    for (const [val, label] of cards) {
      const box = document.createElement('div');
      box.className = 'studio-kpi';
      const strong = document.createElement('strong');
      strong.textContent = val;
      const span = document.createElement('span');
      span.textContent = label;
      box.append(strong, span);
      kpis.append(box);
    }
    for (const item of (audit.top_hashtags || [])) {
      const pill = document.createElement('span');
      pill.className = 'studio-tag-pill';
      pill.textContent = `${item.tag} (${item.count})`;
      tags.append(pill);
    }
  }

  function renderVideos(videos) {
    const grid = document.getElementById('videos-grid');
    document.getElementById('videos-count').textContent = `${videos.length} video(s) recientes`;
    grid.innerHTML = '';
    if (!videos.length) {
      const p = document.createElement('p');
      p.style.color = '#94a3b8';
      p.textContent = 'Esta cuenta todavía no tiene videos públicos devueltos por video.list.';
      grid.append(p);
      return;
    }
    for (const v of videos) {
      const card = document.createElement('article');
      card.className = 'studio-video-card';
      const img = document.createElement('img');
      img.className = 'studio-video-thumb';
      img.src = safeHttpsUrl(v.cover_image_url) || 'assets/icons/fortaleza-social-studio-1024.png';
      img.alt = v.title || 'Video TikTok';
      const body = document.createElement('div');
      body.className = 'studio-video-body';
      const title = document.createElement('div');
      title.className = 'studio-video-title';
      title.textContent = v.title || v.video_description || `Video ${v.id}`;
      const stats = document.createElement('div');
      stats.className = 'studio-video-stats';
      stats.textContent = `👁 ${v.view_count ?? 0} · ❤ ${v.like_count ?? 0} · 💬 ${v.comment_count ?? 0} · ↗ ${v.share_count ?? 0}`;
      body.append(title, stats);
      const safeShareUrl = safeHttpsUrl(v.share_url);
      if (safeShareUrl) {
        const a = document.createElement('a');
        a.href = safeShareUrl;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.className = 'plan-btn';
        a.style.marginTop = 'auto';
        a.textContent = 'Ver en TikTok';
        body.append(a);
      }
      card.append(img, body);
      grid.append(card);
    }
  }

  function renderUploads(uploads) {
    const box = document.getElementById('uploads-history');
    if (!uploads?.length) {
      box.innerHTML = '<p style="font-size:0.84rem; color:#94a3b8;">Aún no has enviado borradores desde este workspace.</p>';
      return;
    }
    const table = document.createElement('table');
    table.className = 'studio-logs';
    table.innerHTML = '<thead><tr><th>Archivo</th><th>Estado</th><th>Publish ID</th><th>Fecha</th></tr></thead>';
    const tbody = document.createElement('tbody');
    for (const u of uploads) {
      const tr = document.createElement('tr');
      for (const val of [u.filename || 'video.mp4', u.status || 'PROCESSING', u.publish_id, new Date(u.created_at).toLocaleString('es-PE')]) {
        const td = document.createElement('td');
        td.textContent = val;
        tr.append(td);
      }
      tbody.append(tr);
    }
    table.append(tbody);
    box.innerHTML = '';
    box.append(table);
  }

  async function refreshWorkspace() {
    if (!currentSession) {
      authView.hidden = false;
      appView.hidden = true;
      return;
    }
    authView.hidden = true;
    appView.hidden = false;
    document.getElementById('workspace-email').textContent = currentSession.user.email || 'Cliente';

    const params = new URLSearchParams(location.search);
    const code = params.get('code');
    const state = params.get('state');
    if (params.get('error')) {
      showNotice(`Autorización cancelada: ${params.get('error_description') || params.get('error')}`, 'err');
      history.replaceState({}, '', location.pathname);
    } else if (code && state) {
      setBadge(ttBadge, 'Conectando TikTok...', 'warn');
      try {
        await apiFetch('/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, state })
        });
        showNotice('Cuenta de TikTok conectada y aislada correctamente en tu workspace.', 'ok');
      } catch (err) {
        showNotice(`No se pudo completar la conexión: ${err.message}`, 'err');
      } finally {
        history.replaceState({}, '', location.pathname);
      }
    }

    try {
      const conn = await apiFetch('/connection');
      renderUploads(conn.uploads || []);
      if (!conn.connected) {
        setBadge(ttBadge, conn.configured ? 'TikTok sin conectar' : 'Pendiente de claves TikTok', 'warn');
        ttDisconnected.hidden = false;
        ttConnected.hidden = true;
        auditSection.hidden = true;
        uploadSection.hidden = true;
        document.getElementById('connect-tiktok-btn').disabled = !conn.configured;
        if (!conn.configured) {
          showNotice('El backend en Supabase está activo; solo falta cargar TIKTOK_CLIENT_KEY y TIKTOK_CLIENT_SECRET en los secretos de Supabase.', 'warn');
        }
        return;
      }
      setBadge(ttBadge, 'TikTok conectado', 'ok');
      ttDisconnected.hidden = true;
      ttConnected.hidden = false;
      auditSection.hidden = false;
      uploadSection.hidden = false;
      document.getElementById('tt-name').textContent = conn.profile?.display_name || 'Cuenta TikTok';
      document.getElementById('tt-meta').textContent = `open_id: ${conn.profile?.open_id || '—'} · Permisos: ${conn.scope || '—'}`;
      const safeAvatar = safeHttpsUrl(conn.profile?.avatar_url);
      if (safeAvatar) document.getElementById('tt-avatar').src = safeAvatar;

      const data = await apiFetch('/videos');
      renderAudit(data.audit);
      renderVideos(data.videos || []);
    } catch (err) {
      setBadge(ttBadge, 'Error de servicio', 'err');
      showNotice(err.message, 'err');
    }
  }

  async function pollStatus(publishId) {
    for (let i = 1; i <= 12; i++) {
      await new Promise(r => setTimeout(r, 2500));
      try {
        const { status } = await apiFetch('/publish-status', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ publish_id: publishId })
        });
        const code = status?.status || 'PROCESSING';
        if (['SEND_TO_USER_INBOX', 'PUBLISH_COMPLETE'].includes(code)) {
          showUploadStatus(`Video enviado a borradores en tu app de TikTok (${code}). ID: ${publishId}`, 'ok');
          const conn = await apiFetch('/connection');
          renderUploads(conn.uploads || []);
          return;
        }
        if (code === 'FAILED') {
          showUploadStatus(`TikTok reportó un fallo: ${status?.fail_reason || 'error desconocido'}`, 'err');
          return;
        }
        showUploadStatus(`Procesando en TikTok... (${code} · intento ${i}/12)`);
      } catch (err) {
        showUploadStatus(`Consultando estado (${i}/12): ${err.message}`);
      }
    }
  }

  tabLogin.addEventListener('click', () => {
    authMode = 'login';
    tabLogin.classList.add('active');
    tabSignup.classList.remove('active');
    authSubmitBtn.textContent = 'Iniciar sesión';
  });
  tabSignup.addEventListener('click', () => {
    authMode = 'signup';
    tabSignup.classList.add('active');
    tabLogin.classList.remove('active');
    authSubmitBtn.textContent = 'Crear cuenta gratis';
  });

  document.getElementById('auth-form').addEventListener('submit', async e => {
    e.preventDefault();
    const email = document.getElementById('auth-email').value.trim();
    const password = document.getElementById('auth-password').value;
    authSubmitBtn.disabled = true;
    try {
      if (authMode === 'signup') {
        const { data, error } = await sb.auth.signUp({ email, password });
        if (error) throw error;
        if (!data.session) {
          showNotice('Cuenta creada. Revisa tu correo para confirmar y luego inicia sesión.', 'ok');
          return;
        }
        currentSession = data.session;
      } else {
        const { data, error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
        currentSession = data.session;
      }
      notice.hidden = true;
      await refreshWorkspace();
    } catch (err) {
      showNotice(err.message, 'err');
    } finally {
      authSubmitBtn.disabled = false;
    }
  });

  document.getElementById('logout-btn').addEventListener('click', async () => {
    await sb.auth.signOut();
    currentSession = null;
    notice.hidden = true;
    await refreshWorkspace();
  });

  document.getElementById('connect-tiktok-btn').addEventListener('click', async () => {
    try {
      const { authUrl } = await apiFetch('/auth-url', { method: 'POST' });
      location.href = authUrl;
    } catch (err) {
      showNotice(err.message, 'err');
    }
  });

  document.getElementById('disconnect-tt-btn').addEventListener('click', async () => {
    await apiFetch('/disconnect', { method: 'POST' });
    showNotice('Tu cuenta de TikTok fue desconectada.', 'ok');
    await refreshWorkspace();
  });

  document.getElementById('refresh-btn').addEventListener('click', refreshWorkspace);

  document.getElementById('delete-data-btn').addEventListener('click', async () => {
    if (!confirm('¿Eliminar tu conexión de TikTok y todo tu historial de envíos en Fortaleza Social Studio?')) return;
    await apiFetch('/delete-account-data', { method: 'POST' });
    showNotice('Todos tus datos de TikTok y tu historial fueron eliminados.', 'ok');
    await refreshWorkspace();
  });

  videoFileInput.addEventListener('change', () => {
    const file = videoFileInput.files?.[0];
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (!file) { videoPreview.hidden = true; return; }
    previewUrl = URL.createObjectURL(file);
    videoPreview.src = previewUrl;
    videoPreview.hidden = false;
  });

  document.getElementById('upload-form').addEventListener('submit', async e => {
    e.preventDefault();
    const file = videoFileInput.files?.[0];
    if (!file) return showUploadStatus('Selecciona un video.', 'err');
    if (file.size > 50 * 1024 * 1024) return showUploadStatus('El video supera el límite de 50 MB.', 'err');
    uploadBtn.disabled = true;
    showUploadStatus('Subiendo video a los borradores de TikTok...');
    try {
      const res = await apiFetch('/upload', {
        method: 'POST',
        headers: {
          'Content-Type': file.type || 'video/mp4',
          'X-TikTok-Filename': encodeURIComponent(file.name)
        },
        body: file
      });
      showUploadStatus(`Subida aceptada (publish_id: ${res.publish_id}). Verificando estado...`);
      await pollStatus(res.publish_id);
    } catch (err) {
      showUploadStatus(`Error al subir: ${err.message}`, 'err');
    } finally {
      uploadBtn.disabled = false;
    }
  });

  async function init() {
    try {
      const status = await fetch(`${FN_BASE}/status`).then(r => r.json());
      setBadge(cloudBadge, status.configured ? 'Nube activa' : 'Esperando claves TikTok', status.configured ? 'ok' : 'warn');
    } catch {
      setBadge(cloudBadge, 'Backend pendiente de despliegue', 'warn');
    }
    const { data } = await sb.auth.getSession();
    currentSession = data.session;
    await refreshWorkspace();
  }

  init();
})();
