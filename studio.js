(() => {
  const DEFAULT_API_BASE = ['127.0.0.1', 'localhost'].includes(location.hostname)
    ? ''
    : 'http://127.0.0.1:4173';
  const API_BASE = new URLSearchParams(location.search).get('api') || DEFAULT_API_BASE;
  const PRIVACY_LABELS = {
    PUBLIC_TO_EVERYONE: 'Todos (Público)',
    MUTUAL_FOLLOW_FRIENDS: 'Amigos que se siguen mutuamente',
    FOLLOWER_OF_CREATOR: 'Seguidores',
    SELF_ONLY: 'Solo yo (Privado)'
  };

  const badge = document.getElementById('conn-badge');
  const notice = document.getElementById('global-notice');
  const disconnectedView = document.getElementById('disconnected-view');
  const connectedView = document.getElementById('connected-view');
  const videosSection = document.getElementById('videos-section');
  const uploadSection = document.getElementById('upload-section');
  const videosStatus = document.getElementById('videos-status');
  const videosGrid = document.getElementById('videos-grid');
  const creatorCard = document.getElementById('creator-card');
  const privacySelect = document.getElementById('privacy-select');
  const directFields = document.getElementById('direct-fields');
  const uploadStatus = document.getElementById('upload-status');
  const videoFileInput = document.getElementById('video-file');
  const videoPreview = document.getElementById('video-preview');
  const submitUploadBtn = document.getElementById('submit-upload-btn');
  const commercialToggle = document.getElementById('commercial-toggle');
  const commercialOptions = document.getElementById('commercial-options');
  const consentText = document.getElementById('consent-text');
  const brandContentCheck = document.getElementById('brand-content');

  let creatorInfo = null;
  let previewUrl = null;

  function showNotice(message, kind = '') {
    notice.hidden = false;
    notice.className = `studio-alert ${kind}`.trim();
    notice.textContent = message;
  }

  function showUploadStatus(message, kind = '') {
    uploadStatus.hidden = false;
    uploadStatus.className = `studio-alert ${kind}`.trim();
    uploadStatus.textContent = message;
  }

  function setBadge(text, kind) {
    badge.className = `studio-badge ${kind}`;
    badge.textContent = text;
  }

  async function apiFetch(path, options = {}) {
    const res = await fetch(`${API_BASE}${path}`, options);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Error HTTP ${res.status}`);
    return data;
  }

  function selectedMode() {
    return document.querySelector('input[name="post-mode"]:checked')?.value || 'inbox';
  }

  function updateConsentText() {
    const isBranded = brandContentCheck.checked && commercialToggle.checked;
    consentText.innerHTML = isBranded
      ? 'Al publicar, confirmas que aceptas la <a href="https://www.tiktok.com/legal/page/global/bc-policy/en" target="_blank" rel="noopener">Política de Contenido de Marca</a> y la <a href="https://www.tiktok.com/legal/page/global/music-usage-confirmation/en" target="_blank" rel="noopener">Confirmación de Uso de Música</a> de TikTok.'
      : 'Al publicar, confirmas que aceptas la <a href="https://www.tiktok.com/legal/page/global/music-usage-confirmation/en" target="_blank" rel="noopener">Confirmación de Uso de Música de TikTok</a>.';
  }

  function syncModeUi() {
    const direct = selectedMode() === 'direct';
    directFields.hidden = !direct;
    submitUploadBtn.innerHTML = direct
      ? '<i class="fa-solid fa-paper-plane" aria-hidden="true"></i> Publicar directo en TikTok'
      : '<i class="fa-solid fa-inbox" aria-hidden="true"></i> Subir como borrador a TikTok';
  }

  function renderProfile(user) {
    if (!user) return;
    document.getElementById('profile-name').textContent = user.display_name || 'Cuenta TikTok';
    document.getElementById('profile-meta').textContent = `open_id: ${user.open_id || '—'}`;
    if (user.avatar_url) document.getElementById('profile-avatar').src = user.avatar_url;
  }

  function renderVideos(videos) {
    videosGrid.innerHTML = '';
    if (!videos.length) {
      videosStatus.textContent = 'La cuenta conectada aún no tiene videos públicos devueltos por video.list.';
      return;
    }
    videosStatus.textContent = `Se encontraron ${videos.length} video(s) mediante Display API (video.list).`;
    for (const v of videos) {
      const card = document.createElement('article');
      card.className = 'studio-video-card';
      const img = document.createElement('img');
      img.className = 'studio-video-thumb';
      img.src = v.cover_image_url || 'assets/logo.png';
      img.alt = v.title || 'Video TikTok';
      const body = document.createElement('div');
      body.className = 'studio-video-body';
      const title = document.createElement('div');
      title.className = 'studio-video-title';
      title.textContent = v.title || v.video_description || `Video ${v.id}`;
      const stats = document.createElement('div');
      stats.className = 'studio-video-stats';
      stats.textContent = `👁 ${v.view_count ?? 0}  ❤ ${v.like_count ?? 0}  💬 ${v.comment_count ?? 0}  ↗ ${v.share_count ?? 0}`;
      body.append(title, stats);
      if (v.share_url) {
        const link = document.createElement('a');
        link.href = v.share_url;
        link.target = '_blank';
        link.rel = 'noopener';
        link.className = 'plan-btn';
        link.style.marginTop = 'auto';
        link.textContent = 'Ver en TikTok';
        body.append(link);
      }
      card.append(img, body);
      videosGrid.append(card);
    }
  }

  function renderCreatorInfo(info) {
    creatorInfo = info;
    if (!info) return;
    creatorCard.hidden = false;
    document.getElementById('creator-name').textContent = info.creator_nickname || info.creator_username || 'Creador TikTok';
    document.getElementById('creator-limits').textContent = `@${info.creator_username || '—'} · Duración máxima: ${info.max_video_post_duration_sec || '—'} s`;
    if (info.creator_avatar_url) document.getElementById('creator-avatar').src = info.creator_avatar_url;

    const current = privacySelect.value;
    privacySelect.innerHTML = '<option value="">Selecciona privacidad...</option>';
    for (const option of (info.privacy_level_options || [])) {
      const el = document.createElement('option');
      el.value = option;
      el.textContent = PRIVACY_LABELS[option] || option;
      privacySelect.append(el);
    }
    if (current && (info.privacy_level_options || []).includes(current)) privacySelect.value = current;

    document.getElementById('allow-comment').disabled = Boolean(info.comment_disabled);
    document.getElementById('allow-duet').disabled = Boolean(info.duet_disabled);
    document.getElementById('allow-stitch').disabled = Boolean(info.stitch_disabled);
  }

  async function loadConnectedData() {
    disconnectedView.hidden = true;
    connectedView.hidden = false;
    videosSection.hidden = false;
    uploadSection.hidden = false;
    setBadge('Conectado a TikTok', 'ok');

    try {
      const { user } = await apiFetch('/api/tiktok/profile');
      renderProfile(user);
    } catch (err) {
      showNotice(`Perfil: ${err.message}`, 'err');
    }
    try {
      const { videos } = await apiFetch('/api/tiktok/videos');
      renderVideos(videos);
    } catch (err) {
      videosStatus.textContent = `Error al cargar videos: ${err.message}`;
    }
    try {
      const { creator } = await apiFetch('/api/tiktok/creator-info');
      renderCreatorInfo(creator);
    } catch (err) {
      showNotice(`No se pudo consultar creator_info: ${err.message}`, 'warn');
    }
  }

  async function pollPublishStatus(publishId, mode) {
    for (let attempt = 1; attempt <= 12; attempt++) {
      await new Promise(r => setTimeout(r, 2500));
      try {
        const { status } = await apiFetch('/api/tiktok/status', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ publish_id: publishId })
        });
        const code = status?.status || 'PROCESSING';
        if (['PUBLISH_COMPLETE', 'SEND_TO_USER_INBOX'].includes(code)) {
          showUploadStatus(
            mode === 'direct'
              ? `Publicado en TikTok (${code}). ID: ${publishId}`
              : `Video enviado a borradores en tu app de TikTok (${code}). ID: ${publishId}`,
            'ok'
          );
          return;
        }
        if (code === 'FAILED') {
          showUploadStatus(`TikTok reportó fallo: ${status?.fail_reason || 'error desconocido'}`, 'err');
          return;
        }
        showUploadStatus(`Procesando en TikTok... (${code} · intento ${attempt}/12)`);
      } catch (err) {
        showUploadStatus(`Consultando estado (${attempt}/12): ${err.message}`);
      }
    }
  }

  async function init() {
    syncModeUi();
    const params = new URLSearchParams(location.search);
    const code = params.get('code');
    const state = params.get('state');
    const error = params.get('error');

    if (error) {
      showNotice(`Autorización rechazada: ${params.get('error_description') || error}`, 'err');
      history.replaceState({}, '', location.pathname);
    }

    let config;
    try {
      config = await apiFetch('/api/tiktok/config');
    } catch {
      setBadge('Servidor local apagado', 'err');
      showNotice('Inicia el backend seguro en tu PC con "npm start" dentro de kallpa-app (http://127.0.0.1:4173) y recarga esta página.', 'err');
      document.getElementById('connect-btn').disabled = true;
      return;
    }

    if (!config.configured) {
      setBadge('Faltan credenciales .env', 'warn');
      showNotice('Agrega TIKTOK_CLIENT_KEY y TIKTOK_CLIENT_SECRET (de Kallpa Triatlon Sandbox) en tu archivo local .env y reinicia "npm start".', 'warn');
      document.getElementById('connect-btn').disabled = true;
      return;
    }

    if (code && state) {
      setBadge('Conectando...', 'warn');
      try {
        const res = await apiFetch('/api/tiktok/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, state })
        });
        history.replaceState({}, '', location.pathname);
        if (res.profile) renderProfile(res.profile);
        await loadConnectedData();
        showNotice('Cuenta de TikTok conectada correctamente.', 'ok');
        return;
      } catch (err) {
        history.replaceState({}, '', location.pathname);
        setBadge('Error OAuth', 'err');
        showNotice(`No se pudo completar la conexión: ${err.message}`, 'err');
        return;
      }
    }

    if (config.connected) {
      await loadConnectedData();
    } else {
      setBadge('Listo para conectar', 'warn');
    }
  }

  document.getElementById('connect-btn').addEventListener('click', async () => {
    try {
      const { authUrl } = await apiFetch('/api/tiktok/auth-url', { method: 'POST' });
      location.href = authUrl;
    } catch (err) {
      showNotice(err.message, 'err');
    }
  });

  document.getElementById('disconnect-btn').addEventListener('click', async () => {
    await apiFetch('/api/tiktok/disconnect', { method: 'POST' });
    disconnectedView.hidden = false;
    connectedView.hidden = true;
    videosSection.hidden = true;
    uploadSection.hidden = true;
    creatorCard.hidden = true;
    setBadge('Desconectado', 'warn');
    showNotice('Sesión desconectada y eliminada del servidor local.');
  });

  document.getElementById('refresh-all-btn').addEventListener('click', loadConnectedData);
  document.getElementById('load-videos-btn').addEventListener('click', async () => {
    videosStatus.textContent = 'Actualizando videos...';
    try {
      const { videos } = await apiFetch('/api/tiktok/videos');
      renderVideos(videos);
    } catch (err) {
      videosStatus.textContent = `Error: ${err.message}`;
    }
  });

  document.querySelectorAll('input[name="post-mode"]').forEach(el => el.addEventListener('change', syncModeUi));
  commercialToggle.addEventListener('change', () => {
    commercialOptions.hidden = !commercialToggle.checked;
    updateConsentText();
  });
  brandContentCheck.addEventListener('change', updateConsentText);

  videoFileInput.addEventListener('change', () => {
    const file = videoFileInput.files?.[0];
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (!file) { videoPreview.hidden = true; return; }
    previewUrl = URL.createObjectURL(file);
    videoPreview.src = previewUrl;
    videoPreview.hidden = false;
  });

  document.getElementById('upload-form').addEventListener('submit', async event => {
    event.preventDefault();
    const file = videoFileInput.files?.[0];
    if (!file) return showUploadStatus('Selecciona un archivo de video.', 'err');
    if (file.size > 55 * 1024 * 1024) return showUploadStatus('El video supera el límite de 55 MB.', 'err');
    const mode = selectedMode();
    if (mode === 'direct') {
      if (!privacySelect.value) return showUploadStatus('Selecciona quién puede ver el video.', 'err');
      if (commercialToggle.checked && !document.getElementById('brand-organic').checked && !brandContentCheck.checked) {
        return showUploadStatus('Marca si el contenido comercial es tu propia marca o patrocinado.', 'err');
      }
    }
    const meta = mode === 'direct' ? {
      title: document.getElementById('video-title').value.trim(),
      privacy_level: privacySelect.value,
      disable_comment: !document.getElementById('allow-comment').checked,
      disable_duet: !document.getElementById('allow-duet').checked,
      disable_stitch: !document.getElementById('allow-stitch').checked,
      brand_organic_toggle: commercialToggle.checked && document.getElementById('brand-organic').checked,
      brand_content_toggle: commercialToggle.checked && brandContentCheck.checked
    } : {};
    const encodedMeta = btoa(unescape(encodeURIComponent(JSON.stringify(meta))));
    submitUploadBtn.disabled = true;
    showUploadStatus('Subiendo video a TikTok mediante Content Posting API...');
    try {
      const result = await apiFetch('/api/tiktok/upload', {
        method: 'POST',
        headers: {
          'Content-Type': file.type || 'video/mp4',
          'X-TikTok-Mode': mode,
          'X-TikTok-Meta': encodedMeta
        },
        body: file
      });
      showUploadStatus(`Subida aceptada (publish_id: ${result.publish_id}). Verificando estado...`);
      await pollPublishStatus(result.publish_id, mode);
    } catch (err) {
      showUploadStatus(`Error al subir: ${err.message}`, 'err');
    } finally {
      submitUploadBtn.disabled = false;
    }
  });

  init();
})();
