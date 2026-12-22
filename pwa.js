(() => {
  const byId = id => document.getElementById(id);
  const installButton = byId('install-app');
  const updateButton = byId('update-app');
  const banner = byId('install-banner');
  const status = byId('pwa-status');
  let deferredPrompt;
  let registration;
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const updateConnection = () => {
    const offline = byId('offline-status');
    if (offline) offline.hidden = navigator.onLine;
  };
  updateConnection();
  window.addEventListener('online', updateConnection);
  window.addEventListener('offline', updateConnection);

  function hideInstall() {
    if (banner) banner.hidden = true;
    if (installButton) installButton.hidden = true;
  }

  if (standalone()) hideInstall();

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferredPrompt = event;
    if (standalone()) return;
    if (installButton) installButton.hidden = false;
    let dismissed = false;
    try { dismissed = sessionStorage.getItem('kallpa-install-dismissed') === 'yes'; } catch { /* Storage is optional. */ }
    if (banner) banner.hidden = dismissed;
  });

  async function install() {
    if (!deferredPrompt) {
      if (status) {
        status.textContent = /iPad|iPhone|iPod/.test(navigator.userAgent)
          ? 'En Safari, toca Compartir y elige “Agregar a inicio”.'
          : 'Abre el menú de tu navegador y elige “Instalar Kallpa” o “Agregar a la pantalla principal”.';
      }
      return;
    }
    const prompt = deferredPrompt;
    deferredPrompt = null;
    if (banner) banner.hidden = true;
    try {
      await prompt.prompt();
      const result = await prompt.userChoice;
      if (status) {
        status.textContent = result.outcome === 'accepted'
          ? 'Instalación solicitada. Confirma los pasos del navegador.'
          : 'Puedes instalar Kallpa cuando quieras desde este botón.';
      }
    } catch {
      if (status) status.textContent = 'No se pudo abrir la instalación. Usa el menú del navegador.';
    }
  }

  installButton?.addEventListener('click', install);
  byId('banner-install')?.addEventListener('click', install);
  byId('dismiss-install')?.addEventListener('click', () => {
    if (banner) banner.hidden = true;
    try { sessionStorage.setItem('kallpa-install-dismissed', 'yes'); } catch { /* Storage is optional. */ }
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    hideInstall();
    if (status) status.textContent = 'Kallpa ya está instalada en tu dispositivo.';
  });

  async function init() {
    if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
    try {
      registration = await navigator.serviceWorker.register('./sw.js');
      const showUpdate = () => { if (updateButton) updateButton.hidden = false; };
      if (registration.waiting) showUpdate();
      registration.addEventListener('updatefound', () => {
        const worker = registration.installing;
        worker?.addEventListener('statechange', () => {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) showUpdate();
        });
      });
      updateButton?.addEventListener('click', () => {
        registration.waiting?.postMessage({ type: 'SKIP_WAITING' });
      });
      let reloading = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!updateButton || updateButton.hidden || reloading) return;
        reloading = true;
        location.reload();
      });
    } catch {
      /* Offline cache is optional if registration fails. */
    }
  }

  if (document.readyState === 'complete') {
    setTimeout(init, 1500);
  } else {
    window.addEventListener('load', () => setTimeout(init, 1500), { once: true });
  }
})();
