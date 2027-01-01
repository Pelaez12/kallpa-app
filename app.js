/**
 * Kallpa & Búnker Cross - Mobile SPA Logic
 * Dynamic tab switching, plan selection, pre-filled WhatsApp message generation,
 * high-resolution Lightbox viewer, and dynamic promotional flyer rendering.
 */

const PROMO_FLYERS_DATA = {
  veranoNinos: {
    id: 'veranoNinos',
    brand: 'Kallpa Triatlón',
    accentColor: '#00d2ff',
    themeClass: 'kallpa-flyer-theme',
    category: 'NATACIÓN DE VERANO · NIÑAS Y NIÑOS',
    title: 'Natación de Verano — Niñas y niños',
    image: 'assets/promo_verano_ninos.webp',
    description: 'Mayores de 6 años • Centro formativo de alto rendimiento en piscina temperada.',
    priceOptions: [
      { label: '8 CLASES/MES · MENSUAL', price: 'S/ 270', priceNum: 270, sku: 'KALLPA-NAT-NINO-8M', featured: false },
      { label: '12 CLASES/MES · MENSUAL', price: 'S/ 330', priceNum: 330, sku: 'KALLPA-NAT-NINO-12M', featured: false },
      { label: '8 CLASES/MES · X 2 MESES', price: 'S/ 500', priceNum: 500, sku: 'KALLPA-NAT-NINO-8B', featured: false, badge: 'PROMO VERANO' },
      { label: '12 CLASES/MES · X 2 MESES', price: 'S/ 600', priceNum: 600, sku: 'KALLPA-NAT-NINO-12B', featured: true, badge: 'PROMO VERANO' }
    ],
    schedule: [
      'Lun, mié y vie · 1:00 p. m. (12 clases al mes)',
      'Mar y jue · 1:00 p. m. (8 clases al mes)',
      'Sede: Piscina Temperada Col. Teresa González de Fanning, Jesús María'
    ],
    ctaText: 'Armar mi horario / Pre-reserva',
    ctaSubtext: 'Elige tus días del mes o consulta • Natación Verano Niños'
  },
  veranoAdultos: {
    id: 'veranoAdultos',
    brand: 'Kallpa Triatlón',
    accentColor: '#00d2ff',
    themeClass: 'kallpa-flyer-theme',
    category: 'NATACIÓN DE VERANO · ADULTOS',
    title: 'Nada a tu ritmo — Natación de Verano',
    image: 'assets/promo_verano_adultos.webp',
    description: 'Clases de natación de verano para adultos en piscina temperada.',
    priceOptions: [
      { label: '8 CLASES/MES · MENSUAL', price: 'S/ 270', priceNum: 270, sku: 'KALLPA-NAT-ADUL-8M', featured: false },
      { label: '12 CLASES/MES · MENSUAL', price: 'S/ 330', priceNum: 330, sku: 'KALLPA-NAT-ADUL-12M', featured: false },
      { label: '8 CLASES/MES · X 2 MESES', price: 'S/ 500', priceNum: 500, sku: 'KALLPA-NAT-ADUL-8B', featured: false, badge: 'PROMO VERANO' },
      { label: '12 CLASES/MES · X 2 MESES', price: 'S/ 600', priceNum: 600, sku: 'KALLPA-NAT-ADUL-12B', featured: true, badge: 'PROMO VERANO' }
    ],
    schedule: [
      'Lun, mié y vie · 9:00 p. m. (12 clases al mes)',
      'Mar y jue · 9:00 p. m. (8 clases al mes)',
      'Sáb · 1:00 p. m. / Dom · 9:00 a. m.',
      'Sede: Piscina Temperada Col. Teresa González de Fanning, Jesús María'
    ],
    ctaText: 'Armar mi horario / Pre-reserva',
    ctaSubtext: 'Elige tus días del mes o consulta • Natación Verano Adultos'
  },
  bunkerOx2027: {
    id: 'bunkerOx2027',
    brand: 'Bünker OX',
    accentColor: '#ff5a1f',
    themeClass: 'bunker-flyer-theme',
    category: 'CROSSFIT • HYROX • NATACIÓN',
    title: 'Promoción x Nuevo Año 2027',
    image: 'assets/promo_bunker_ox_2027.webp',
    description: 'Gana resistencia, tonifica, sé más ágil y fuerte. Válido todo medio de pago.',
    priceOptions: [
      { label: '1 MES (ANTES S/ 160)', price: 'S/ 140', priceNum: 140, sku: 'BUNKER-GYM-1M', featured: false },
      { label: '2 MESES (ANTES S/ 270)', price: 'S/ 250', priceNum: 250, sku: 'BUNKER-GYM-2M', featured: false },
      { label: '3 MESES (ANTES S/ 375)', price: 'S/ 365', priceNum: 365, sku: 'BUNKER-GYM-3M', featured: false, badge: 'AHORRO' },
      { label: '6 MESES (ANTES S/ 660)', price: 'S/ 642', priceNum: 642, sku: 'BUNKER-GYM-6M', featured: true, badge: 'MEJOR VALOR' }
    ],
    includes: [
      'CrossFit',
      'Hyrox',
      'Natación',
      'Todo medio de pago',
      'Sede: Av. Talara 450, Jesús María'
    ],
    schedule: [
      'Lunes a viernes: 6:00 a. m. a 9:00 a. m. y 6:00 p. m. a 9:00 p. m.',
      'Sábados (mañana): 6:00 a. m. a 9:00 a. m.',
      'Feriados: Cerrado'
    ],
    ctaText: 'Armar horario o consultar promoción',
    ctaSubtext: 'Pre-reserva, clase gratis o WhatsApp • Búnker OX'
  },
  muayThai: {
    id: 'muayThai',
    brand: 'Kallpa & Búnker Cross',
    themeClass: 'muay-thai-theme',
    category: 'MUAY THAI PARA MUJERES',
    title: 'Muay Thai para mujeres',
    image: 'assets/muay-thai-mujeres.webp',
    description: 'Una hora para enfocarte en ti. Anímate a practicar un deporte de contacto que puede ayudarte a controlar tus emociones. 😊',
    priceOptions: [
      { label: '8 CLASES', price: 'S/ 200', priceNum: 200, sku: 'KALLPA-MUAY-8C', featured: false },
      { label: '12 CLASES', price: 'S/ 290', priceNum: 290, sku: 'KALLPA-MUAY-12C', featured: false },
      { label: '18 CLASES', price: 'S/ 360', priceNum: 360, sku: 'KALLPA-MUAY-18C', featured: true, badge: 'PROMO' }
    ],
    schedule: [
      'Horario: Próximamente (por confirmar)',
      'Sede: Av. Talara 450, Jesús María'
    ],
    note: 'Aplica reserva directa por WhatsApp. Te confirmaremos fecha y horario de inicio.',
    directWhatsApp: true,
    ctaText: 'Reservar cupo por WhatsApp (Próximamente)',
    ctaSubtext: 'Av. Talara 450 • Horario por confirmar'
  },
  bunkerNatacion: {
    id: 'bunkerNatacion',
    brand: 'Búnker Cross',
    accentColor: '#ff5a1f',
    themeClass: 'bunker-flyer-theme',
    category: 'NATACIÓN PERSONALIZADA',
    title: 'CLASES DE NATACIÓN',
    image: null,
    description: 'Entrenamiento individual 1 a 1 en Piscina Temperada El Fanning',
    priceOptions: [
      { label: '1 CLASE (1 HORA)', price: 'S/ 70', priceNum: 70, sku: 'KALLPA-NAT-PERS-1H', featured: false },
      { label: 'PAQUETE X4 CLASES', price: 'S/ 240', priceNum: 240, sku: 'KALLPA-NAT-PERS-4C', featured: true, badge: 'AHORRA S/ 40' }
    ],
    schedule: [
      'Sábados: 2:00 pm',
      'Domingos: 9:00 am'
    ],
    ctaText: 'Armar mi horario / Pre-reserva',
    ctaSubtext: 'Elige tu turno 1 a 1 o consulta • Natación Personalizada'
  },
  bunkerGymBox: {
    id: 'bunkerGymBox',
    brand: 'Búnker Cross',
    accentColor: '#ff5a1f',
    themeClass: 'bunker-flyer-theme',
    category: 'MUSCULACIÓN (GYMBOX)',
    title: 'ENTRENAMIENTO PERSONALIZADO',
    image: null,
    description: 'Rutina de musculación y mejora física guiada por Coach en GymBox',
    priceOptions: [
      { label: '8 SESIONES', price: 'S/ 200', priceNum: 200, sku: 'BUNKER-GYMBOX-8S', featured: false },
      { label: '12 SESIONES', price: 'S/ 250', priceNum: 250, sku: 'BUNKER-GYMBOX-12S', featured: true, badge: 'MEJOR PRECIO' }
    ],
    schedule: [
      'Lunes a Viernes: 9:00 am – 4:00 pm',
      'Sábados: 8:00 am, 9:00 am u 11:00 am'
    ],
    ctaText: 'Armar mi horario o Clase Gratis',
    ctaSubtext: 'Elige tu turno o consulta • GymBox Personalizado'
  },
  bunkerPaddleSurf: {
    id: 'bunkerPaddleSurf',
    brand: 'Búnker Cross',
    accentColor: '#ff5a1f',
    themeClass: 'bunker-flyer-theme',
    category: 'PADDLE SURF',
    title: 'PADDLE SURF EXPERIENCIA',
    image: null,
    description: 'Aventura en el mar con equipo completo e instructor capacitado',
    priceOptions: [
      { label: '1 SESIÓN', price: 'S/ 110', priceNum: 110, sku: 'KALLPA-PAD-1S', featured: false },
      { label: 'PAQUETE X4 CLASES', price: 'S/ 360', priceNum: 360, sku: 'KALLPA-PAD-4C', featured: true, badge: 'AHORRA S/ 80' }
    ],
    includes: [
      'Traslado ida y vuelta',
      'Wetsuit térmico',
      'Tabla + Chaleco',
      'Instructor dedicado'
    ],
    schedule: [
      'Salidas y horarios: Siempre por coordinación con el instructor'
    ],
    directWhatsApp: true,
    ctaText: 'Coordinar salida directo por WhatsApp',
    ctaSubtext: 'Siempre por coordinación • Paddle Surf'
  },
  bunkerOpenBox: {
    id: 'bunkerOpenBox',
    brand: 'Búnker Cross',
    accentColor: '#ff5a1f',
    themeClass: 'bunker-flyer-theme',
    category: 'GIMNASIO LIBRE',
    title: 'GIMNASIO LIBRE (USO DE INSTALACIONES)',
    image: null,
    description: 'Uso libre de máquinas, instalaciones y equipamiento GymBox Búnker',
    priceOptions: [
      { label: 'MENSUALIDAD', price: 'S/ 70', priceNum: 70, sku: 'BUNKER-OPENBOX-1M', featured: false },
      { label: 'PAQUETE X2 MESES', price: 'S/ 120', priceNum: 120, sku: 'BUNKER-OPENBOX-2M', featured: true, badge: 'AHORRA S/ 20' }
    ],
    schedule: [
      'Lunes a Viernes: 9:00 am – 4:00 pm'
    ],
    ctaText: 'Armar mi horario o Clase Gratis',
    ctaSubtext: 'Elige tus días del mes • Gimnasio Libre OpenBox'
  },
  bunkerAtletas: {
    id: 'bunkerAtletas',
    brand: 'GYMBOX BÚNKER',
    accentColor: '#ff5a1f',
    themeClass: 'bunker-flyer-theme',
    category: 'CLUB DE ATLETAS JUVENILES · MENORES',
    title: 'CROSSFIT Y FUNCIONAL — VACACIONES ÚTILES',
    image: 'assets/promo_atletas_juveniles.webp',
    description: 'Entrenamiento guiado de CrossFit y Funcional para menores en Av. Talara 450, Jesús María (fuerza funcional, velocidad, coordinación y disciplina).',
    priceOptions: [
      { label: '1 MES', price: 'S/ 150', priceNum: 150, sku: 'KALLPA-JUV-1M', featured: false },
      { label: '3 MESES', price: 'S/ 360', priceNum: 360, sku: 'KALLPA-JUV-3M', featured: false, badge: 'AHORRO' },
      { label: '6 MESES', price: 'S/ 660', priceNum: 660, sku: 'KALLPA-JUV-6M', featured: true, badge: 'ELITE' }
    ],
    schedule: [
      'Turnos mañana: 9:00 a. m. y 10:00 a. m.',
      'Turnos tarde: 3:00 p. m. y 5:00 p. m.',
      'Turno avanzados: 4:00 p. m.',
      'Sede: Av. Talara 450, Jesús María'
    ],
    includes: [
      'Activation Warm up',
      'Core Stability',
      'Strength & Technique',
      'Metcon (W.O.D)'
    ],
    ctaText: 'Armar mi horario o Clase Gratis',
    ctaSubtext: 'Elige turno y días del mes • Atletas Juveniles'
  },
  kallpaNatacion: {
    id: 'kallpaNatacion',
    brand: 'Kallpa Triatlón',
    accentColor: '#00d2ff',
    themeClass: 'kallpa-flyer-theme',
    category: 'CLASES GRUPALES DE NATACIÓN',
    title: 'Clases Grupales de Natación',
    image: 'assets/club_nadadores_kallpa.webp',
    description: 'Entrena en la piscina temperada del Colegio Teresa González de Fanning (Jesús María). Aprende desde cero o perfecciona tu técnica.',
    priceOptions: [
      { label: '4 CLASES/MES', price: 'S/ 160', priceNum: 160, sku: 'KALLPA-NAT-ADUL-4M', featured: false },
      { label: '8 CLASES/MES', price: 'S/ 270', priceNum: 270, sku: 'KALLPA-NAT-ADUL-8M', featured: false },
      { label: '12 CLASES/MES', price: 'S/ 330', priceNum: 330, sku: 'KALLPA-NAT-ADUL-12M', featured: true, badge: 'MÁS POPULAR' }
    ],
    schedule: [
      'Lunes a viernes · 9:00 p. m. a 10:00 p. m.',
      'Sábados · 1:00 p. m. a 2:00 p. m.',
      'Domingos · 9:00 a. m.',
      'Sede: Piscina Temperada Col. Teresa González de Fanning, Jesús María'
    ],
    ctaText: 'Armar mi horario / Pre-reserva',
    ctaSubtext: 'Elige tus días del mes • Clases Grupales de Natación'
  },
  triatlon: {
    id: 'triatlon',
    brand: 'Kallpa Triatlón',
    accentColor: '#e53e3e',
    themeClass: 'triatlon-flyer-theme',
    category: 'TRIATLÓN',
    title: 'NADAR + CICLISMO + RUNNING',
    image: 'assets/flyer_triatlon.webp',
    description: 'Únete a nuestros entrenamientos para tu próxima Triatlón y cruza la meta con una guía planificada y en equipo.',
    priceOptions: [
      { label: 'PLAN MENSUAL', price: 'S/ 330', priceNum: 330, sku: 'KALLPA-TRI-1M', featured: false },
      { label: 'PLAN TRIMESTRAL', price: 'S/ 890', priceNum: 890, sku: 'KALLPA-TRI-3M', featured: true, badge: 'AHORRO' }
    ],
    schedule: [
      'Mismo horario que Natación (Colegio Fanning):',
      'Lunes a viernes: 9:00 p. m. a 10:00 p. m.',
      'Sábados (Acuatlón): 1:00 p. m. a 2:00 p. m.',
      'Domingos (Fondos Ciclismo y/o Running): 9:00 a. m.',
      'Feriados: Cerrado'
    ],
    includes: [
      'Club Registrado',
      'Entrenador Certificado',
      'Plan de Entrenamiento a distancia',
      '3 días de entrenamiento grupal',
      'Acceso a GymBox BÚNKER'
    ],
    ctaText: 'Armar mi horario / Pre-reserva',
    ctaSubtext: 'Elige tus días del mes • Club de Triatlón'
  }
};

/**
 * Render HTML string for a Promotional Flyer Card
 * @param {Object} data Flyer data dataset
 * @returns {string} HTML markup
 */
function renderPromoFlyer(data) {
  if (!data) return '';

  const imgDim = data.image && ({"assets/banner_verano_2026.webp":[1280,413],"assets/logo.webp":[192,257],"assets/icon_sol_verano.webp":[96,96],"assets/muay-thai-mujeres.webp":[960,1200],"assets/flyer_triatlon.webp":[960,717],"assets/promo_bunker_cross.webp":[960,639],"assets/promo_natacion_integral.webp":[681,1024],"assets/promo_verano_ninos.webp":[960,1280],"assets/promo_verano_adultos.webp":[960,1280],"assets/promo_bunker_ox_2027.webp":[960,1279],"assets/promo_atletas_juveniles.webp":[571,1024],"assets/club_nadadores_kallpa.webp":[805,604],"assets/contacto_jesus_maria.webp":[408,612],"assets/galeria_fachada_bunker.webp":[800,1063],"assets/galeria_piscina_grupal.webp":[800,1422],"assets/galeria_piscina_tecnica.webp":[800,1422],"assets/galeria_piscina_alumna.webp":[800,1422],"assets/galeria_bunker_flexibilidad.webp":[800,1067],"assets/galeria_nadadora_piscina.webp":[800,1423],"assets/pay_visa.webp":[240,240],"assets/pay_mastercard.webp":[240,145],"assets/pay_yape.webp":[240,240],"assets/pay_plin.webp":[240,135]})[data.image];
  const imgSizeAttr = imgDim ? ` width="${imgDim[0]}" height="${imgDim[1]}"` : '';
  const imageHtml = data.image ? `
    <div class="image-viewer-wrapper">
      <img src="${data.image}" alt="${data.title}" class="promo-image"${imgSizeAttr} loading="lazy" decoding="async">
      <button class="zoom-trigger-btn" onclick="openLightbox('${data.image}', '${data.brand} - ${data.title}')">
        <i class="fa-solid fa-expand"></i> Ver afiche completo
      </button>
    </div>
  ` : '';

  const priceOptionsHtml = data.priceOptions.map((opt) => `
    <div class="flyer-price-card option-card ${opt.featured ? 'featured' : ''}" data-plan="${data.brand} - ${data.category} (${opt.label} x ${opt.price})" data-sku="${opt.sku || ''}" data-price="${opt.priceNum || ''}">
      ${opt.badge ? `<span class="flyer-badge">${opt.badge}</span>` : ''}
      <span class="flyer-price-label">${opt.label}</span>
      <span class="flyer-price-val">${opt.price}</span>
    </div>
  `).join('');

  const scheduleItems = Array.isArray(data.schedule) ? data.schedule : [];
  const includeItems = Array.isArray(data.includes) ? data.includes : [];

  const schedulePreview = scheduleItems.slice(0, 2);
  const scheduleRest = scheduleItems.slice(2);
  const includePreview = includeItems.slice(0, 2);
  const includeRest = includeItems.slice(2);

  const scheduleHtml = schedulePreview.length ? `
    <div class="flyer-schedule-box">
      <strong><i class="fa-regular fa-clock" aria-hidden="true"></i> Horarios:</strong>
      <ul>
        ${schedulePreview.map(s => `<li>• ${s}</li>`).join('')}
      </ul>
    </div>
  ` : '';

  const includesHtml = includePreview.length ? `
    <div class="flyer-includes-box">
      <strong><i class="fa-solid fa-circle-check" aria-hidden="true"></i> Incluye:</strong>
      <ul class="flyer-includes-list">
        ${includePreview.map(inc => `<li><i class="fa-solid fa-check" aria-hidden="true"></i> ${inc}</li>`).join('')}
      </ul>
    </div>
  ` : '';

  const hasMoreDetails = scheduleRest.length > 0 || includeRest.length > 0 || Boolean(data.note);
  const moreDetailsHtml = hasMoreDetails ? `
    <details class="flyer-more-details">
      <summary class="flyer-more-summary">
        <span class="more-label-closed">Ver más beneficios y horarios</span>
        <span class="more-label-open">Ver menos</span>
        <i class="fa-solid fa-chevron-down" aria-hidden="true"></i>
      </summary>
      <div class="flyer-more-content">
        ${scheduleRest.length ? `
          <div class="flyer-schedule-box flyer-extra-box">
            <strong><i class="fa-regular fa-calendar" aria-hidden="true"></i> Más horarios y sede:</strong>
            <ul>
              ${scheduleRest.map(s => `<li>• ${s}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
        ${includeRest.length ? `
          <div class="flyer-includes-box flyer-extra-box">
            <strong><i class="fa-solid fa-plus-circle" aria-hidden="true"></i> Más beneficios incluidos:</strong>
            <ul class="flyer-includes-list">
              ${includeRest.map(inc => `<li><i class="fa-solid fa-check" aria-hidden="true"></i> ${inc}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
        ${data.note ? `<p class="flyer-subtitle flyer-extra-note">${data.note}</p>` : ''}
      </div>
    </details>
  ` : '';

  return `
    <div class="promo-flyer-card ${data.themeClass}" data-flyer="${data.id}">
      ${imageHtml}
      <div class="flyer-body">
        <span class="flyer-brand-tag">${data.brand} • ${data.category}</span>
        <h3 class="flyer-title">${data.title}</h3>
        <p class="flyer-subtitle">${data.description}</p>
        
        <div class="flyer-price-options">
          ${priceOptionsHtml}
        </div>

        <button class="flyer-cta-bar flyer-cta-inline" data-reserve-flyer="${data.id}">
          <span class="flyer-cta-text"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> ${data.ctaText}</span>
          <span class="flyer-cta-sub">${data.ctaSubtext} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
        </button>

        ${scheduleHtml}
        ${includesHtml}
        ${moreDetailsHtml}
      </div>
    </div>
  `;
}

/**
 * Resolve active Peru date (supports ?fecha=YYYY-MM-DD and ?mes=1..12|enero..diciembre)
 * and whether seasonal discounts apply (ONLY Verano Ene–Feb, Año Nuevo, and Navidad Dic).
 */
function resolveKallpaSeason() {
  const MONTH_SLUGS = {
    enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6,
    julio: 7, agosto: 8, setiembre: 9, septiembre: 9, octubre: 10, noviembre: 11, diciembre: 12
  };
  const params = new URLSearchParams(location.search);
  const fechaParam = params.get('fecha');
  if (fechaParam && /^\d{4}-\d{2}-\d{2}$/.test(fechaParam)) {
    const [y, m, d] = fechaParam.split('-').map(Number);
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      return { year: y, month: m, day: d, isDiscountSeason: m === 1 || m === 2 || m === 12 };
    }
  }
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(new Date());
  const map = Object.fromEntries(parts.map(p => [p.type, p.value]));
  const year = Number(map.year);
  let month = Number(map.month);
  let day = Number(map.day);
  const mesParam = (params.get('mes') || '').trim().toLowerCase();
  if (mesParam) {
    const parsedMonth = Number(mesParam) || MONTH_SLUGS[mesParam];
    if (parsedMonth >= 1 && parsedMonth <= 12) {
      month = parsedMonth;
      day = parsedMonth === 3 ? 21 : 14;
    }
  }
  return { year, month, day, isDiscountSeason: month === 1 || month === 2 || month === 12 };
}

window.KALLPA_SEASON = resolveKallpaSeason();

function getSeasonalFlyerData(key) {
  const base = PROMO_FLYERS_DATA[key];
  if (!base) return base;
  const season = window.KALLPA_SEASON || resolveKallpaSeason();
  if (season.isDiscountSeason) return base;
  if (key === 'veranoNinos' || key === 'veranoAdultos') {
    const prefix = key === 'veranoNinos' ? 'KALLPA-NAT-NINO' : 'KALLPA-NAT-ADUL';
    return {
      ...base,
      category: key === 'veranoNinos' ? 'NATACIÓN · NIÑAS Y NIÑOS (TARIFA HABITUAL)' : 'NATACIÓN · ADULTOS (TARIFA HABITUAL)',
      title: key === 'veranoNinos' ? 'Natación — Niñas y niños' : 'Nada a tu ritmo — Natación',
      priceOptions: [
        { label: '4 CLASES/MES · MENSUAL', price: 'S/ 160', priceNum: 160, sku: `${prefix}-4M`, featured: false },
        { label: '8 CLASES/MES · MENSUAL', price: 'S/ 270', priceNum: 270, sku: `${prefix}-8M`, featured: false },
        { label: '12 CLASES/MES · MENSUAL', price: 'S/ 330', priceNum: 330, sku: `${prefix}-12M`, featured: false },
        { label: '8 CLASES/MES · X 2 MESES', price: 'S/ 540', priceNum: 540, sku: `${prefix}-8B`, featured: false },
        { label: '12 CLASES/MES · X 2 MESES', price: 'S/ 660', priceNum: 660, sku: `${prefix}-12B`, featured: true }
      ],
      note: 'Tarifa habitual sin descuento (marzo a noviembre). Descuentos aplican solo en Verano, Año Nuevo y Navidad.'
    };
  }
  return base;
}

/**
 * Populate flyer mount containers with dynamic promo flyer cards
 */
function mountFlyers() {
  window.KALLPA_SEASON = resolveKallpaSeason();
  const mounts = {
    'mount-muay-thai': 'muayThai',
    'mount-bunker-natacion': 'bunkerNatacion',
    'mount-bunker-gymbox': 'bunkerGymBox',
    'mount-bunker-atletas': 'bunkerAtletas',
    'mount-triatlon': 'triatlon',
    'mount-paddle-surf': 'bunkerPaddleSurf',
    'mount-openbox': 'bunkerOpenBox'
  };

  for (const [elemId, key] of Object.entries(mounts)) {
    const container = document.getElementById(elemId);
    if (container && PROMO_FLYERS_DATA[key]) {
      container.innerHTML = renderPromoFlyer(getSeasonalFlyerData(key));
    }
  }

  const veranoGrid = document.getElementById('mount-verano-2026-grid');
  if (veranoGrid) {
    veranoGrid.innerHTML = ['veranoNinos', 'veranoAdultos', 'bunkerOx2027']
      .map(key => renderPromoFlyer(getSeasonalFlyerData(key)))
      .join('');
  }

  const promoGrid = document.getElementById('mount-promociones-grid');
  if (promoGrid) {
    promoGrid.innerHTML = Object.keys(PROMO_FLYERS_DATA)
      .map(key => renderPromoFlyer(getSeasonalFlyerData(key)))
      .join('');
  }
  document.getElementById('catalog-count').textContent = `TODOS (${Object.keys(PROMO_FLYERS_DATA).length})`;
}

// Keep a separate draft for each program, including the user's edits.
document.addEventListener('DOMContentLoaded', () => {
  mountFlyers();
  const navBtns = [...document.querySelectorAll('.nav-btn')];
  const panels = [...document.querySelectorAll('.tab-panel')];
  const msgInput = document.getElementById('custom-msg-input');
  const status = document.getElementById('plan-status');
  const drafts = new Map();
  let activeTab = '';
  let fromKeyboardNav = false;
  let pendingScroll = true;
  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stateFor = key => {
    if (!drafts.has(key)) drafts.set(key, { plan: '', message: '' });
    return drafts.get(key);
  };
  function makeMessage(plan) {
    const panel = document.getElementById(`panel-${activeTab}`);
    const subject = plan || panel.dataset.category;
    return `¡Hola! Me interesa ${subject}. Quisiera consultar los horarios, la sede y las vacantes disponibles para inscribirme.`;
  }
  const params = new URLSearchParams(location.search);
  const isAdTraffic = params.has('utm_source') || params.has('ttclid');
  if (isAdTraffic) {
    document.body.classList.add('ad-landing-mode');
    if (location.hash.slice(1) === 'atletas-juveniles') {
      document.body.classList.add('ad-focus-juveniles');
    }
  }
  const stickyPlanEl = document.getElementById('sticky-wa-plan');
  const stickySubEl = document.getElementById('sticky-wa-sub');
  const stickyWaBtn = document.getElementById('sticky-wa-btn');
  const TAB_STICKY_LABELS = {
    'verano-2026': ['Verano 2026 • S/ 140 – S/ 270', 'Natación y Gym • Jesús María'],
    'atletas-juveniles': ['Menores • Desde S/ 150/mes', '9am, 10am, 3pm, 4pm y 5pm'],
    bunker: ['Gimnasio Búnker • Desde S/ 140', 'Av. Talara 450, Jesús María'],
    natacion: ['Natación 3M • Desde S/ 750', 'Piscina Fanning + Gimnasio'],
    kallpa: ['Natación Grupal • Desde S/ 270', 'Piscina temperada Fanning'],
    'natacion-pers': ['Natación 1 a 1 • S/ 70/hora', 'Piscina temperada Fanning'],
    'gimnasio-pers': ['GymBox 1 a 1 • Desde S/ 200', 'Av. Talara 450, Jesús María'],
    triatlon: ['Triatlón • S/ 330/mes', 'Nadar + Bici + Running'],
    'paddle-openbox': ['Paddle S/ 110 • OpenBox S/ 70', 'Consulta vacantes aquí'],
    'muay-thai': ['Muay Thai • Desde S/ 200', 'Av. Talara 450 • Próximamente (Reserva)'],
    promociones: ['Promos Kallpa & Búnker OX', 'Jesús María • WhatsApp'],
    contacto: ['Sedes y Horarios', 'Jesús María • WhatsApp']
  };
  function updateStickyBar(state) {
    if (!stickyPlanEl || !stickySubEl) return;
    if (state?.plan) {
      stickyPlanEl.textContent = state.plan.length > 42 ? `${state.plan.slice(0, 42)}…` : state.plan;
      stickySubEl.textContent = 'Consulta vacantes y reserva por WhatsApp';
      return;
    }
    const [title, sub] = TAB_STICKY_LABELS[activeTab] || TAB_STICKY_LABELS['verano-2026'];
    stickyPlanEl.textContent = title;
    stickySubEl.textContent = sub;
  }
  stickyWaBtn?.addEventListener('click', () => {
    const tabProgramMap = {
      'verano-2026': 'veranoNinos',
      natacion: 'natacionIntegral',
      bunker: 'bunkerOx2027',
      kallpa: 'kallpaNatacion',
      'natacion-pers': 'bunkerNatacion',
      'gimnasio-pers': 'bunkerGymBox',
      'atletas-juveniles': 'bunkerAtletas',
      triatlon: 'triatlon',
      'paddle-openbox': 'bunkerOpenBox',
    };
    const state = stateFor(activeTab);
    if (state?.sku?.startsWith('KALLPA-PAD') || /paddle/i.test(state?.plan || '')) {
      openWhatsApp('955882306', {
        sku: state.sku || 'KALLPA-PAD-1S',
        name: state.plan || 'Paddle Surf Experiencia',
        price: state.price || fallbackPriceForSku(state.sku || 'KALLPA-PAD-1S'),
      });
      return;
    }
    const mapped = tabProgramMap[activeTab];
    if (mapped && typeof window.openKallpaWizard === 'function') {
      const resolvedSku = state?.sku || (mapped === 'bunkerOpenBox' ? 'BUNKER-OPENBOX-1M' : fallbackSkuForTab(activeTab));
      const resolvedPrice = state?.price || fallbackPriceForSku(resolvedSku);
      window.openKallpaWizard({
        programId: mapped,
        planLabel: state?.plan || '',
        priceText: resolvedPrice ? `S/ ${resolvedPrice}` : '',
        priceNum: resolvedPrice,
        sku: resolvedSku,
      });
    } else {
      openWhatsApp('955882306');
    }
  });
  function updateMessage() {
    const state = stateFor(activeTab);
    if (!state.message) state.message = makeMessage(state.plan);
    msgInput.value = state.message;
    status.textContent = state.plan ? `Plan elegido: ${state.plan}` : 'Elige un plan o consulta por el programa completo.';
    updateStickyBar(state);
  }
  navBtns.forEach((btn, index) => {
    const key = btn.dataset.tab;
    btn.id = `tab-${key}`;
    btn.tabIndex = index ? -1 : 0;
    const panel = document.getElementById(`panel-${key}`);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', btn.id);
    panel.tabIndex = 0;
    btn.addEventListener('click', () => {
      const shouldScroll = !fromKeyboardNav;
      fromKeyboardNav = false;
      if (location.hash === `#${key}`) activate(key, shouldScroll);
      else {
        pendingScroll = shouldScroll;
        location.hash = key;
      }
    });
    btn.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % navBtns.length;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + navBtns.length) % navBtns.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = navBtns.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      fromKeyboardNav = true;
      navBtns[next].focus();
      navBtns[next].click();
    });
  });
  const heroBannerBtn = document.getElementById('hero-summer-banner-btn');
  const seasonalCarousel = initPeruvianSeasonalBanner();
  if (heroBannerBtn) {
    heroBannerBtn.addEventListener('click', () => {
      const targetTab = seasonalCarousel?.getActiveSlide?.()?.targetTab || 'verano-2026';
      if (location.hash === `#${targetTab}`) activate(targetTab, true);
      else {
        pendingScroll = true;
        location.hash = targetTab;
      }
    });
  }
  function activate(key, scroll = false) {
    if (!navBtns.some(btn => btn.dataset.tab === key)) key = 'verano-2026';
    if (activeTab) stateFor(activeTab).message = msgInput.value;
    activeTab = key;
    const tabTitles = {
      'verano-2026': 'Promocionales de Verano 2026 | Kallpa & Búnker OX Jesús María',
      natacion: 'Natación Integral 3 Meses | Kallpa & Búnker Cross Jesús María',
      bunker: 'Gimnasio Búnker Cross Jesús María | Planes Libres y Funcional',
      kallpa: 'Clases Grupales de Natación en Jesús María | Piscina Fanning',
      'natacion-pers': 'Natación Personalizada 1 a 1 en Jesús María | Kallpa',
      'gimnasio-pers': 'Gimnasio Personalizado GymBox Jesús María | Búnker Cross',
      'atletas-juveniles': 'Atletas Juveniles Elite Training Camp Lima | GymBox Búnker',
      triatlon: 'Club de Triatlón en Lima | Kallpa Triatlón',
      'paddle-openbox': 'Paddle Surf Lima y Gimnasio Libre OpenBox | Búnker Cross',
      'muay-thai': 'Muay Thai para Mujeres | Kallpa & Búnker Cross',
      promociones: 'Catálogo de Promociones | Kallpa & Búnker Cross Jesús María',
      contacto: 'Horarios y Sedes Jesús María | Kallpa & Búnker Cross'
    };
    if (tabTitles[key]) document.title = tabTitles[key];
    trackTikTokTabView(key);
    navBtns.forEach(btn => {
      const active = btn.dataset.tab === key;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
      btn.tabIndex = active ? 0 : -1;
    });
    panels.forEach(panel => {
      const active = panel.id === `panel-${key}`;
      panel.hidden = !active;
      panel.classList.toggle('active', active);
    });
    if (isAdTraffic) {
      document.body.classList.toggle('ad-focus-juveniles', key === 'atletas-juveniles');
    }
    updateMessage();
    if (scroll) {
      document.getElementById(`panel-${key}`).scrollIntoView({ behavior: reducedMotion() ? 'instant' : 'smooth', block: 'start' });
    }
  }
  // A hash is compared as data, never interpolated into a CSS selector.
  window.addEventListener('hashchange', () => {
    const key = location.hash.slice(1);
    const shouldScroll = pendingScroll;
    pendingScroll = true;
    if (navBtns.some(btn => btn.dataset.tab === key)) activate(key, shouldScroll);
    else if (!key) activate('verano-2026', false);
  });
  document.querySelectorAll('.option-card').forEach(card => {
    card.setAttribute('role', 'button');
    card.setAttribute('aria-pressed', 'false');
    card.tabIndex = 0;
    card.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        card.click();
      }
    });
  });
  function choosePlan(card) {
    const panel = card.closest('.tab-panel');
    panel.querySelectorAll('.option-card').forEach(item => {
      item.classList.toggle('selected', item === card);
      item.setAttribute('aria-pressed', String(item === card));
    });
    const state = stateFor(activeTab);
    state.plan = card.dataset.plan;
    state.sku = card.dataset.sku || '';
    state.price = Number(card.dataset.price) || 0;
    state.message = makeMessage(state.plan);
    updateMessage();
    trackTikTokPlanEvent('AddToCart', {
      sku: state.sku || fallbackSkuForTab(activeTab),
      name: state.plan,
      price: state.price || fallbackPriceForSku(state.sku || fallbackSkuForTab(activeTab))
    });
  }
  document.addEventListener('click', event => {
    const card = event.target.closest('.option-card');
    if (card) choosePlan(card);

    const staticWiz = event.target.closest('[data-open-wizard]');
    if (staticWiz && typeof window.openKallpaWizard === 'function') {
      const panel = staticWiz.closest('.tab-panel');
      const selected = panel?.querySelector('.option-card.selected');
      const state = stateFor(activeTab);
      const plan = selected?.dataset.plan || state.plan || staticWiz.dataset.defaultPlan || '';
      const sku = selected?.dataset.sku || state.sku || fallbackSkuForTab(activeTab);
      const price = Number(selected?.dataset.price) || state.price || fallbackPriceForSku(sku);
      window.openKallpaWizard({
        programId: staticWiz.dataset.openWizard,
        planLabel: plan,
        priceText: price ? `S/ ${price}` : '',
        priceNum: price,
        sku,
      });
      return;
    }

    const cta = event.target.closest('[data-reserve-flyer]');
    if (!cta) return;
    const flyer = cta.closest('[data-flyer]');
    const selected = flyer.querySelector('.option-card.selected');
    const data = PROMO_FLYERS_DATA[cta.dataset.reserveFlyer];
    // The clicked flyer's context takes precedence over any other catalog card.
    const plan = selected?.dataset.plan || `${data.brand} - ${data.category}`;
    const state = stateFor(activeTab);
    if (state.plan !== plan) {
      if (!selected) {
        cta.closest('.tab-panel').querySelectorAll('.option-card').forEach(card => {
          card.classList.remove('selected');
          card.setAttribute('aria-pressed', 'false');
        });
      }
      state.plan = plan;
      state.sku = selected?.dataset.sku || fallbackSkuForFlyer(cta.dataset.reserveFlyer);
      state.price = Number(selected?.dataset.price) || fallbackPriceForSku(state.sku);
      state.message = makeMessage(plan);
      updateMessage();
    }
    if (!data.directWhatsApp && typeof window.openKallpaWizard === 'function') {
      window.openKallpaWizard({
        programId: cta.dataset.reserveFlyer,
        planLabel: state.plan,
        priceText: state.price ? `S/ ${state.price}` : '',
        priceNum: state.price || 0,
        sku: state.sku,
      });
    } else {
      openWhatsApp('955882306', { sku: state.sku, name: state.plan, price: state.price });
    }
  });
  // Apply compiled Meta StyleX atomic classes to MonkeyFit and TikTok sections
  if (window.STYLEX?.section) {
    const sc = window.STYLEX.section;
    const mkCard = document.getElementById('monkeyfit-promo');
    const mkBadge = document.getElementById('monkeyfit-badge');
    const mkCta = document.getElementById('monkeyfit-cta');
    const ttSec = document.getElementById('tiktok-reels-section');
    const ttGrid = document.getElementById('tiktok-reels-grid');
    if (mkCard && sc.monkeyCard) mkCard.className += ` ${sc.monkeyCard}`;
    if (mkBadge && sc.monkeyBadge) mkBadge.className += ` ${sc.monkeyBadge}`;
    if (mkCta && sc.monkeyCta) mkCta.className += ` ${sc.monkeyCta}`;
    if (ttSec && sc.tiktokSection) ttSec.className += ` ${sc.tiktokSection}`;
    if (ttGrid && sc.tiktokGrid) ttGrid.className += ` ${sc.tiktokGrid}`;
  }
  msgInput.addEventListener('input', () => { stateFor(activeTab).message = msgInput.value; });
  const initialLightboxImg = document.getElementById('lightbox-img');
  if (initialLightboxImg && !initialLightboxImg.getAttribute('src')) {
    initialLightboxImg.hidden = true;
  }
  document.querySelectorAll('img').forEach(img => {
    if (img.id === 'lightbox-img') return;
    img.decoding = 'async';
    img.addEventListener('error', () => {
      const viewer = img.closest('.image-viewer-wrapper');
      if (viewer) viewer.hidden = true;
    });
  });
  const initialKey = location.hash.slice(1);
  activate(initialKey, false);
  if (initialKey || isAdTraffic) {
    requestAnimationFrame(() => {
      document.getElementById(`panel-${activeTab}`)?.scrollIntoView({ behavior: 'instant', block: 'start' });
    });
  }
});

const KALLPA_CAPI_ENDPOINT = 'https://npekysjbvcqtqcunhgjp.supabase.co/functions/v1/social-tiktok/events';

const TIKTOK_CATALOG_ITEMS = {
  'KALLPA-NAT-NINO-12B': { name: 'Natacion de Verano Ninos - Pack 2 Meses (12 Clases por Mes)', price: 600 },
  'KALLPA-NAT-NINO-12M': { name: 'Natacion de Verano Ninos - 12 Clases al Mes (1 Mes)', price: 330 },
  'KALLPA-NAT-NINO-8B': { name: 'Natacion de Verano Ninos - Pack 2 Meses (8 Clases por Mes)', price: 500 },
  'KALLPA-NAT-NINO-8M': { name: 'Natacion de Verano Ninos - 8 Clases al Mes (1 Mes)', price: 270 },
  'KALLPA-NAT-ADUL-12B': { name: 'Natacion de Verano Adultos - Pack 2 Meses (12 Clases por Mes)', price: 600 },
  'KALLPA-NAT-ADUL-12M': { name: 'Natacion de Verano Adultos - 12 Clases al Mes (1 Mes)', price: 330 },
  'KALLPA-NAT-ADUL-8B': { name: 'Natacion de Verano Adultos - Pack 2 Meses (8 Clases por Mes)', price: 500 },
  'KALLPA-NAT-ADUL-8M': { name: 'Natacion de Verano Adultos - 8 Clases al Mes (1 Mes)', price: 270 },
  'KALLPA-NAT-ADUL-4M': { name: 'Clases Grupales de Natacion - 4 Clases al Mes (1 Mes)', price: 160 },
  'KALLPA-NAT-INT-3M1': { name: 'Natacion Integral 3 Meses - Opcion 1 (8 Natacion + 10 Funcional)', price: 750 },
  'KALLPA-NAT-INT-3M2': { name: 'Natacion Integral 3 Meses - Opcion 2 (12 Natacion + 15 Funcional)', price: 870 },
  'KALLPA-NAT-PERS-1H': { name: 'Natacion Personalizada 1 a 1 - 1 Clase (1 Hora)', price: 70 },
  'KALLPA-NAT-PERS-4C': { name: 'Natacion Personalizada 1 a 1 - Paquete x4 Clases', price: 240 },
  'BUNKER-GYM-1M': { name: 'Membresia Gimnasio Bunker Ox - Plan 1 Mes', price: 140 },
  'BUNKER-GYM-2M': { name: 'Membresia Gimnasio Bunker Ox - Plan 2 Meses', price: 250 },
  'BUNKER-GYM-3M': { name: 'Membresia Gimnasio Bunker Ox - Plan 3 Meses', price: 365 },
  'BUNKER-GYM-6M': { name: 'Membresia Gimnasio Bunker Ox - Plan 6 Meses', price: 642 },
  'BUNKER-CROSS-3M': { name: 'Gimnasio Bunker Cross - Plan Trimestral', price: 375 },
  'BUNKER-CROSS-12M': { name: 'Gimnasio Bunker Cross - Plan Anual', price: 1290 },
  'BUNKER-GYMBOX-8S': { name: 'GymBox Personalizado - 8 Sesiones', price: 200 },
  'BUNKER-GYMBOX-12S': { name: 'GymBox Personalizado - 12 Sesiones', price: 250 },
  'BUNKER-OPENBOX-1M': { name: 'Gimnasio Libre OpenBox - 1 Mes', price: 70 },
  'BUNKER-OPENBOX-2M': { name: 'Gimnasio Libre OpenBox - 2 Meses', price: 120 },
  'KALLPA-JUV-1M': { name: 'Club de Atletas Juveniles - CrossFit y Funcional (1 Mes)', price: 150 },
  'KALLPA-JUV-3M': { name: 'Club de Atletas Juveniles - Plan Ahorro 3 Meses', price: 360 },
  'KALLPA-JUV-6M': { name: 'Club de Atletas Juveniles - Plan Elite 6 Meses', price: 660 },
  'KALLPA-MUAY-8C': { name: 'Muay Thai para Mujeres - 8 Clases', price: 200 },
  'KALLPA-MUAY-12C': { name: 'Muay Thai para Mujeres - 12 Clases', price: 290 },
  'KALLPA-MUAY-18C': { name: 'Muay Thai para Mujeres - 18 Clases', price: 360 },
  'KALLPA-TRI-1M': { name: 'Club de Triatlon Kallpa - Plan Mensual', price: 330 },
  'KALLPA-TRI-3M': { name: 'Club de Triatlon Kallpa - Plan Trimestral', price: 890 },
  'KALLPA-PAD-1S': { name: 'Paddle Surf Experiencia - 1 Sesion', price: 110 },
  'KALLPA-PAD-4C': { name: 'Paddle Surf Experiencia - Paquete x4 Clases', price: 360 }
};

function persistTikTokClickId() {
  try {
    const q = new URLSearchParams(location.search).get('ttclid');
    if (q) {
      sessionStorage.setItem('kallpa_ttclid', q);
      localStorage.setItem('kallpa_ttclid', q);
    }
    return sessionStorage.getItem('kallpa_ttclid') || localStorage.getItem('kallpa_ttclid') || '';
  } catch {
    return '';
  }
}

function readTtpCookie() {
  try {
    const m = document.cookie.match(/(?:^|;\s*)_ttp=([^;]+)/);
    return m ? decodeURIComponent(m[1]) : '';
  } catch {
    return '';
  }
}

function generateEventId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `evt-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}

function fallbackSkuForFlyer(flyerId) {
  const map = {
    veranoNinos: 'KALLPA-NAT-NINO-12B',
    veranoAdultos: 'KALLPA-NAT-ADUL-12B',
    bunkerOx2027: 'BUNKER-GYM-1M',
    muayThai: 'KALLPA-MUAY-8C',
    bunkerNatacion: 'KALLPA-NAT-PERS-1H',
    bunkerGymBox: 'BUNKER-GYMBOX-8S',
    bunkerPaddleSurf: 'KALLPA-PAD-1S',
    bunkerOpenBox: 'BUNKER-OPENBOX-1M',
    bunkerAtletas: 'KALLPA-JUV-1M',
    kallpaNatacion: 'KALLPA-NAT-ADUL-12M',
    triatlon: 'KALLPA-TRI-1M'
  };
  return map[flyerId] || 'KALLPA-NAT-NINO-12B';
}

function fallbackSkuForTab(tabKey) {
  const map = {
    'verano-2026': 'KALLPA-NAT-NINO-12B',
    natacion: 'KALLPA-NAT-INT-3M1',
    bunker: 'BUNKER-GYM-1M',
    kallpa: 'KALLPA-NAT-ADUL-12M',
    'natacion-pers': 'KALLPA-NAT-PERS-1H',
    'gimnasio-pers': 'BUNKER-GYMBOX-8S',
    'atletas-juveniles': 'KALLPA-JUV-1M',
    triatlon: 'KALLPA-TRI-1M',
    'paddle-openbox': 'KALLPA-PAD-1S',
    'muay-thai': 'KALLPA-MUAY-8C',
    promociones: 'KALLPA-NAT-NINO-12B',
    contacto: 'KALLPA-NAT-NINO-12B'
  };
  return map[tabKey] || 'KALLPA-NAT-NINO-12B';
}

function fallbackPriceForSku(sku) {
  return TIKTOK_CATALOG_ITEMS[sku]?.price || 140;
}

function trackTikTokEvent(eventName, payload) {
  const contents = Array.isArray(payload.contents) ? payload.contents : [];
  const first = contents[0] || {};
  const contentId = String(payload.content_id || first.content_id || 'KALLPA-NAT-NINO-12B');
  const contentName = String(first.content_name || TIKTOK_CATALOG_ITEMS[contentId]?.name || 'Programa Kallpa & Bunker Cross');
  const eventId = generateEventId();
  const fullPayload = {
    ...payload,
    content_id: contentId,
    content_type: 'product',
    currency: payload.currency || 'PEN'
  };
  if (typeof window.ttq?.track === 'function') {
    try {
      window.ttq.track(eventName, fullPayload, { event_id: eventId });
    } catch { /* Keep UI unaffected if analytics is blocked. */ }
  }
  try {
    if (typeof fetch === 'function') {
      fetch(KALLPA_CAPI_ENDPOINT, {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: eventName,
          event_id: eventId,
          url: location.href,
          ttclid: persistTikTokClickId(),
          ttp: readTtpCookie(),
          content_id: contentId,
          content_name: contentName,
          value: fullPayload.value,
          currency: fullPayload.currency,
          contents: fullPayload.contents
        })
      }).catch(() => {});
    }
  } catch { /* Ignore telemetry errors. */ }
}

function trackTikTokPlanEvent(eventName, info = {}) {
  const catalogMeta = info.sku ? TIKTOK_CATALOG_ITEMS[info.sku] : null;
  const sku = catalogMeta ? info.sku : (info.sku || 'KALLPA-NAT-NINO-12B');
  const meta = catalogMeta || TIKTOK_CATALOG_ITEMS['KALLPA-NAT-NINO-12B'];
  const price = Number(info.price) || meta.price;
  trackTikTokEvent(eventName, {
    content_id: sku,
    content_type: 'product',
    contents: [{
      content_id: sku,
      content_type: 'product',
      content_name: info.name || meta.name,
      quantity: 1,
      price
    }],
    value: price,
    currency: 'PEN'
  });
}

function trackTikTokTabView(tabKey) {
  const skuMap = {
    'verano-2026': ['KALLPA-NAT-NINO-12B', 'KALLPA-NAT-ADUL-12B', 'BUNKER-GYM-1M'],
    promociones: ['KALLPA-NAT-NINO-12B', 'KALLPA-NAT-ADUL-12B', 'BUNKER-GYM-1M'],
    natacion: ['KALLPA-NAT-INT-3M1', 'KALLPA-NAT-INT-3M2'],
    kallpa: ['KALLPA-NAT-ADUL-12M', 'KALLPA-NAT-ADUL-8M'],
    'natacion-pers': ['KALLPA-NAT-PERS-1H', 'KALLPA-NAT-PERS-4C'],
    bunker: ['BUNKER-GYM-1M', 'BUNKER-CROSS-3M'],
    'gimnasio-pers': ['BUNKER-GYMBOX-8S', 'BUNKER-GYMBOX-12S'],
    'paddle-openbox': ['KALLPA-PAD-1S', 'BUNKER-OPENBOX-1M'],
    'atletas-juveniles': ['KALLPA-JUV-1M', 'KALLPA-JUV-3M'],
    triatlon: ['KALLPA-TRI-1M', 'KALLPA-TRI-3M'],
    'muay-thai': ['KALLPA-MUAY-8C', 'KALLPA-MUAY-12C'],
    contacto: ['KALLPA-NAT-NINO-12B', 'BUNKER-GYM-1M']
  };
  const skus = skuMap[tabKey] || skuMap['verano-2026'];
  const contents = skus.map(id => ({
    content_id: id,
    content_type: 'product',
    content_name: TIKTOK_CATALOG_ITEMS[id].name,
    quantity: 1,
    price: TIKTOK_CATALOG_ITEMS[id].price
  }));
  const value = contents.reduce((sum, item) => sum + item.price, 0);
  trackTikTokEvent('ViewContent', { content_id: skus[0], content_type: 'product', contents, value, currency: 'PEN' });
}

persistTikTokClickId();

function openWhatsApp(phone, planInfo) {
  const input = document.getElementById('custom-msg-input');
  const message = input?.value.trim() || '¡Hola! Quisiera más información sobre los programas de Kallpa & Búnker Cross.';
  const activeTabKey = location.hash.slice(1) || 'verano-2026';
  const selectedCard = document.querySelector('.tab-panel.active .option-card.selected');
  const selectedInfo = selectedCard?.dataset.sku ? {
    sku: selectedCard.dataset.sku,
    name: selectedCard.dataset.plan || message.slice(0, 120),
    price: Number(selectedCard.dataset.price) || fallbackPriceForSku(selectedCard.dataset.sku)
  } : null;
  const info = planInfo?.sku ? planInfo : (selectedInfo || { sku: fallbackSkuForTab(activeTabKey), name: message.slice(0, 120) });
  trackTikTokPlanEvent('InitiateCheckout', info);
  trackTikTokPlanEvent('PlaceAnOrder', info);
  trackTikTokPlanEvent('Contact', info);
  const digits = String(phone).replace(/\D/g, '');
  const number = digits.length === 9 ? `51${digits}` : digits;
  const waUrl = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  const isMobileOrWebView = /Android|iPhone|iPad|iPod|TikTok|BytedanceWebview|musical_ly|Instagram|FBAN|FBAV/i.test(navigator.userAgent);
  if (isMobileOrWebView) {
    setTimeout(() => { window.location.assign(waUrl); }, 150);
  } else {
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  }
}
function selectNumberAndReserve(phone) { openWhatsApp(phone); }

let lightboxOpener;
let savedBodyOverflow = '';
function openLightbox(imageSrc, captionText) {
  const modal = document.getElementById('lightbox-modal');
  const image = document.getElementById('lightbox-img');
  lightboxOpener = document.activeElement;
  savedBodyOverflow = document.body.style.overflow;
  image.hidden = false;
  image.src = imageSrc;
  image.alt = captionText || 'Afiche promocional';
  document.getElementById('lightbox-caption').textContent = captionText || 'Afiche promocional';
  modal.classList.add('active');
  modal.setAttribute('aria-hidden', 'false');
  const vp = document.querySelector('.app-viewport');
  if (vp) vp.inert = true;
  document.body.style.overflow = 'hidden';
  modal.querySelector('button').focus();
}
function closeLightbox() {
  const modal = document.getElementById('lightbox-modal');
  if (!modal.classList.contains('active')) return;
  const image = document.getElementById('lightbox-img');
  modal.classList.remove('active');
  modal.setAttribute('aria-hidden', 'true');
  if (image) {
    image.hidden = true;
    image.removeAttribute('src');
  }
  const vp = document.querySelector('.app-viewport');
  if (vp) vp.inert = false;
  document.body.style.overflow = savedBodyOverflow;
  lightboxOpener?.focus();
}
document.addEventListener('keydown', event => {
  if (!document.getElementById('lightbox-modal').classList.contains('active')) return;
  if (event.key === 'Escape') closeLightbox();
  if (event.key === 'Tab') {
    event.preventDefault();
    document.querySelector('.lightbox-close').focus();
  }
});

/**
 * Peruvian Calendar Seasonal Campaign Banner Switcher (12 months + Peruvian festivities).
 * Supports preview via URL query params: ?fecha=YYYY-MM-DD or ?mes=1..12|enero..diciembre
 */
function initPeruvianSeasonalBanner() {
  const MONTH_SLUGS = {
    enero: 1, febrero: 2, marzo: 3, abril: 4, mayo: 5, junio: 6,
    julio: 7, agosto: 8, setiembre: 9, septiembre: 9, octubre: 10, noviembre: 11, diciembre: 12
  };
  const REGULAR_PRICE_NOTE = 'Tarifas habituales sin descuento: 4 clases S/ 160 · 8 clases S/ 270 · 12 clases S/ 330 (2 meses: x2)';
  const MONTH_CAMPAIGNS = {
    1: {
      src: 'assets/banner_verano_2026.webp',
      badge: 'Campaña de Enero · Verano 2026',
      note: 'Descuento solo Verano y Año Nuevo · Ciclo enero inicia día 7',
      alt: 'Promociones de Verano 2026 Kallpa y Búnker OX: Natación 2 meses desde S/ 500 y Búnker OX 1 mes S/ 140',
      ariaLabel: 'Ir a Promocionales de Verano 2026',
      targetTab: 'verano-2026'
    },
    2: {
      src: 'assets/banner_02_febrero_amor.webp',
      badge: 'Febrero · Campaña del Amor y la Amistad',
      note: 'Descuento vigente solo en plan Verano · Ciclo febrero inicia día 1',
      alt: 'Campaña del Amor y la Amistad Kallpa y Búnker OX: Regala salud a tu persona especial. Natación desde S/ 270/mes y Gimnasio Búnker OX Av. Talara 450',
      ariaLabel: 'Ir a Promocionales de Febrero — Campaña del Amor',
      targetTab: 'verano-2026'
    },
    3: {
      src: 'assets/banner_03_marzo_flores_amarillas.webp',
      badge: 'Marzo · Campaña Flores Amarillas',
      note: `${REGULAR_PRICE_NOTE} · Ciclo marzo inicia día 1`,
      alt: 'Campaña Flores Amarillas Kallpa y Búnker OX: Regala salud a tu persona especial. Tarifas habituales sin descuento: 4 clases S/ 160, 8 clases S/ 270, 12 clases S/ 330',
      ariaLabel: 'Ir a Clases Grupales de Natación — Tarifas habituales de marzo',
      targetTab: 'kallpa'
    },
    4: {
      src: 'assets/banner_04_abril_semana_santa.webp',
      badge: 'Abril · Renueva tu Energía',
      note: `${REGULAR_PRICE_NOTE} · Ciclo abril inicia día 1`,
      alt: 'Abril Renueva tu Energía Kallpa y Búnker OX: Tarifas habituales sin descuento. Natación desde S/ 160 y Búnker Cross S/ 160/mes en Av. Talara 450',
      ariaLabel: 'Ir a Catálogo de Abril — Tarifas habituales',
      targetTab: 'promociones'
    },
    5: {
      src: 'assets/banner_05_mayo_dia_madre.webp',
      badge: 'Mayo · Mes de Mamá',
      note: `${REGULAR_PRICE_NOTE} · Ciclo mayo inicia día 1`,
      alt: 'Feliz Día de la Madre Kallpa y Búnker OX: Regala salud y bienestar a mamá. Tarifas habituales sin descuento',
      ariaLabel: 'Ir a Catálogo de Mayo — Mes de la Madre',
      targetTab: 'promociones'
    },
    6: {
      src: 'assets/banner_06_junio_dia_padre.webp',
      badge: 'Junio · Mes de Papá',
      note: `${REGULAR_PRICE_NOTE} · Ciclo junio inicia día 1`,
      alt: 'Feliz Día del Padre Kallpa y Búnker OX: Regala fuerza y salud a papá. Tarifas habituales sin descuento',
      ariaLabel: 'Ir a Catálogo de Junio — Mes del Padre',
      targetTab: 'promociones'
    },
    7: {
      src: 'assets/banner_07_julio_fiestas_patrias.webp',
      badge: 'Julio · Mes de Fiestas Patrias Perú',
      note: `${REGULAR_PRICE_NOTE} · Ciclo julio inicia día 1`,
      alt: 'Felices Fiestas Patrias Perú Kallpa y Búnker OX: Entrena con orgullo peruano. Tarifas habituales sin descuento',
      ariaLabel: 'Ir a Catálogo de Julio — Fiestas Patrias',
      targetTab: 'promociones'
    },
    8: {
      src: 'assets/banner_08_agosto_santa_rosa.webp',
      badge: 'Agosto · Piscina Temperada',
      note: `${REGULAR_PRICE_NOTE} · Ciclo agosto inicia día 1`,
      alt: 'Agosto Piscina Temperada Kallpa y Búnker OX: Ni el frío te detiene. Tarifas habituales sin descuento',
      ariaLabel: 'Ir a Catálogo de Agosto — Piscina Temperada',
      targetTab: 'promociones'
    },
    9: {
      src: 'assets/banner_09_setiembre_primavera.webp',
      badge: 'Setiembre · Primavera y Flores Amarillas',
      note: `${REGULAR_PRICE_NOTE} · Ciclo setiembre inicia día 1`,
      alt: 'Primavera y Flores Amarillas Kallpa y Búnker OX: Regala salud y energía. Tarifas habituales sin descuento',
      ariaLabel: 'Ir a Catálogo de Setiembre — Primavera',
      targetTab: 'promociones'
    },
    10: {
      src: 'assets/banner_10_octubre_cancion_criolla.webp',
      badge: 'Octubre · Mes Morado y Canción Criolla',
      note: `${REGULAR_PRICE_NOTE} · Ciclo octubre inicia día 1`,
      alt: 'Mes Morado y Canción Criolla Kallpa y Búnker OX: Entrena con ritmo y energía. Tarifas habituales sin descuento',
      ariaLabel: 'Ir a Catálogo de Octubre',
      targetTab: 'promociones'
    },
    11: {
      src: 'assets/banner_11_noviembre_verano_ready.webp',
      badge: 'Noviembre · Modo Verano',
      note: `${REGULAR_PRICE_NOTE} · Ciclo noviembre inicia día 1`,
      alt: 'Noviembre Modo Verano Kallpa y Búnker OX: Prepárate para el verano. Tarifas habituales sin descuento',
      ariaLabel: 'Ir a Catálogo de Noviembre — Modo Verano',
      targetTab: 'promociones'
    },
    12: {
      src: 'assets/banner_12_diciembre_navidad.webp',
      badge: 'Diciembre · Navidad y Fin de Año',
      note: 'Temporada con descuento: Navidad, Año Nuevo y Verano · Ciclo diciembre inicia día 1',
      alt: 'Feliz Navidad Perú Kallpa y Búnker OX: El mejor regalo es salud. Descuentos de Navidad y Año Nuevo',
      ariaLabel: 'Ir a Catálogo de Promociones — Navidad',
      targetTab: 'promociones'
    }
  };

  function getNthSunday(year, month1Based, n) {
    const first = new Date(year, month1Based - 1, 1, 12);
    const offset = (7 - first.getDay()) % 7;
    return 1 + offset + (n - 1) * 7;
  }

  function resolvePeruDate() {
    const params = new URLSearchParams(location.search);
    const fechaParam = params.get('fecha');
    if (fechaParam && /^\d{4}-\d{2}-\d{2}$/.test(fechaParam)) {
      const [y, m, d] = fechaParam.split('-').map(Number);
      if (m >= 1 && m <= 12 && d >= 1 && d <= 31) return { year: y, month: m, day: d };
    }
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(new Date());
    const map = Object.fromEntries(parts.map(p => [p.type, p.value]));
    let year = Number(map.year);
    let month = Number(map.month);
    let day = Number(map.day);

    const mesParam = (params.get('mes') || '').trim().toLowerCase();
    if (mesParam) {
      const parsedMonth = Number(mesParam) || MONTH_SLUGS[mesParam];
      if (parsedMonth >= 1 && parsedMonth <= 12) {
        month = parsedMonth;
        day = parsedMonth === 3 ? 21 : 14;
      }
    }
    return { year, month, day };
  }

  function getPeruSpecialDay(year, month, day) {
    const iso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const mmdd = iso.slice(5);
    const semanaSanta = {
      2026: ['2026-04-02', '2026-04-03', '2026-04-04', '2026-04-05'],
      2027: ['2027-03-25', '2027-03-26', '2027-03-27', '2027-03-28'],
      2028: ['2028-04-13', '2028-04-14', '2028-04-15', '2028-04-16']
    };
    const fixedHolidays = new Set([
      '01-01', '05-01', '06-07', '06-29', '07-23', '07-28', '07-29',
      '08-06', '08-30', '10-08', '11-01', '12-08', '12-09', '12-25'
    ]);
    const ssList = semanaSanta[year] || [];
    const isHoliday = fixedHolidays.has(mmdd) || (ssList.length >= 2 && (iso === ssList[0] || iso === ssList[1]));

    const madreSun = getNthSunday(year, 5, 2);
    const padreSun = getNthSunday(year, 6, 3);

    const specialRules = [
      { match: () => mmdd === '01-01', badge: 'Feliz Año Nuevo 2027 · Verano Kallpa', note: 'Empieza el año entrenando · Ciclo enero inicia día 7' },
      { match: () => mmdd === '01-06', badge: 'Bajada de Reyes · Verano 2026', note: 'Calendario Perú · Ciclo enero inicia día 7' },
      { match: () => month === 2 && day >= 1 && day <= 15, badge: 'Especial San Valentín · Campaña del Amor y la Amistad', note: 'Regala salud a tu persona especial en febrero' },
      { match: () => month === 3 && day >= 6 && day <= 10, badge: 'Día Internacional de la Mujer · Marzo Kallpa', note: 'Natación, Gimnasio y Muay Thai para mujeres' },
      { match: () => ssList.includes(iso), badge: 'Semana Santa · Renueva tu Energía', note: 'Calendario Perú · Retoma tu entrenamiento' },
      { match: () => month === 3 && day >= 16 && day <= 31, badge: 'Campaña Flores Amarillas · Regala Salud', note: '21 de marzo · Regala salud a tu persona especial' },
      { match: () => mmdd === '05-01', badge: 'Día del Trabajo · Mayo Kallpa', note: 'Calendario Perú · Ciclo mayo inicia día 1' },
      { match: () => month === 5 && day >= madreSun - 2 && day <= madreSun, badge: 'Feliz Día de la Madre · Regala Salud a Mamá', note: 'Especial Perú · Natación y Gimnasio en Jesús María' },
      { match: () => mmdd === '06-07', badge: 'Día de la Bandera y Batalla de Arica', note: 'Calendario Perú · Ciclo junio inicia día 1' },
      { match: () => month === 6 && day >= padreSun - 2 && day <= padreSun, badge: 'Feliz Día del Padre · Regala Fuerza y Salud', note: 'Especial Perú · Gimnasio Búnker OX y Piscina Temperada' },
      { match: () => mmdd === '06-29', badge: 'San Pedro y San Pablo · Junio Kallpa', note: 'Calendario Perú · Ciclo junio inicia día 1' },
      { match: () => mmdd === '07-23', badge: 'Día de la Fuerza Aérea del Perú', note: 'Calendario Perú · Mes Patrio en Jesús María' },
      { match: () => month === 7 && day >= 24 && day <= 31, badge: 'Felices Fiestas Patrias Perú · 28 y 29 de Julio', note: 'Entrena con orgullo peruano en Jesús María' },
      { match: () => mmdd === '08-06', badge: 'Batalla de Junín · Agosto Kallpa', note: 'Calendario Perú · Piscina temperada todo el año' },
      { match: () => month === 8 && day >= 28 && day <= 31, badge: 'Santa Rosa de Lima · Piscina Temperada', note: '30 de agosto · Agua temperada en Col. Fanning' },
      { match: () => month === 9 && day >= 20 && day <= 26, badge: 'Día de la Primavera y Flores Amarillas', note: '23 de setiembre · Regala salud y energía' },
      { match: () => mmdd === '10-08', badge: 'Combate de Angamos · Octubre Kallpa', note: 'Calendario Perú · Mes Morado en Jesús María' },
      { match: () => month === 10 && day >= 25 && day <= 31, badge: 'Día de la Canción Criolla · 31 de Octubre', note: 'Entrena con ritmo y energía en Jesús María' },
      { match: () => month === 10 && day >= 1 && day <= 24, badge: 'Mes Morado · Señor de los Milagros', note: 'Calendario Perú · Natación y Gimnasio en Jesús María' },
      { match: () => mmdd === '11-01', badge: 'Todos los Santos · Noviembre Modo Verano', note: 'Calendario Perú · Prepárate para el verano' },
      { match: () => mmdd === '12-08', badge: 'Inmaculada Concepción · Diciembre Kallpa', note: 'Calendario Perú · El mejor regalo es salud' },
      { match: () => mmdd === '12-09', badge: 'Batalla de Ayacucho · Diciembre Kallpa', note: 'Calendario Perú · El mejor regalo es salud' },
      { match: () => month === 12 && day >= 15 && day <= 26, badge: 'Feliz Navidad Perú · Regala Salud', note: 'Especial Navidad · Natación y Gimnasio Búnker OX' },
      { match: () => month === 12 && day >= 27 && day <= 31, badge: 'Fin de Año · Prepárate para Verano', note: 'Enero inicia el día 7; demás meses desde el día 1' }
    ];

    const matched = specialRules.find(r => r.match()) || null;
    return { matched, isHoliday };
  }

  const { year, month, day } = resolvePeruDate();
  const base = MONTH_CAMPAIGNS[month] || MONTH_CAMPAIGNS[1];
  const { matched, isHoliday } = getPeruSpecialDay(year, month, day);

  const isDiscount = month === 1 || month === 2 || month === 12;
  const primaryBadge = matched?.badge || base.badge;
  const primaryNote = matched?.note
    ? (isDiscount ? matched.note : `${matched.note} · ${REGULAR_PRICE_NOTE}`)
    : base.note;
  const verano2027Slide = {
    src: 'assets/banner_verano_2027.webp',
    shortLabel: 'Verano 2027',
    badge: 'Vacaciones Útiles · Verano 2027 (Enero y Febrero)',
    note: 'Enero y Febrero · Piscina temperada y CrossFit Menores',
    alt: 'Vacaciones Útiles Verano 2027 Kallpa y Búnker OX: Natación 2 meses desde S/ 500 y Búnker OX 1 mes S/ 140',
    ariaLabel: 'Ir a Vacaciones Útiles Verano 2027',
    targetTab: 'verano-2026'
  };
  const anoNuevo2027Slide = {
    src: 'assets/banner_ano_nuevo_2027.webp',
    shortLabel: 'Feliz Año Nuevo 2027',
    badge: '¡Feliz Año Nuevo 2027! · Empieza el Año Entrenando',
    note: 'Natación Temperada y Gimnasio Búnker OX • Promo Año Nuevo S/ 140',
    alt: 'Feliz Año Nuevo 2027 Kallpa y Búnker OX: Empieza el año entrenando. Natación desde S/ 270/mes y Búnker OX 1 mes S/ 140',
    ariaLabel: 'Ir a Promoción Año Nuevo 2027',
    targetTab: 'verano-2026'
  };
  const promosVeranoSlide = {
    src: 'assets/banner_verano_2026.webp',
    shortLabel: 'Promos Verano',
    badge: 'Promociones Verano · Natación y Gimnasio',
    note: 'Ciclo enero inicia día 7 · 2 meses desde S/ 500',
    alt: MONTH_CAMPAIGNS[1].alt,
    ariaLabel: MONTH_CAMPAIGNS[1].ariaLabel,
    targetTab: 'verano-2026'
  };
  const currentMonthSlide = {
    src: base.src,
    shortLabel: month === 2 ? 'Amor y Amistad' : (month === 3 ? 'Flores Amarillas' : (month === 7 ? 'Fiestas Patrias' : (month === 10 ? 'Canción Criolla' : (month === 12 ? 'Navidad' : base.badge.split('·')[0].trim())))),
    badge: primaryBadge,
    note: primaryNote,
    alt: base.alt,
    ariaLabel: base.ariaLabel,
    targetTab: base.targetTab
  };

  let slides = [];
  const isNewYearWindow = (month === 12 && day >= 27) || (month === 1 && day <= 15);
  if (isNewYearWindow) {
    // Priority #1: Vacaciones Útiles Verano 2027 (Enero y Febrero); Slide 2: ¡Feliz Año Nuevo 2027!
    slides = [verano2027Slide, anoNuevo2027Slide];
  } else if (month === 1 && day >= 16) {
    slides = [verano2027Slide, promosVeranoSlide];
  } else if (month === 2) {
    // Priority #1: Vacaciones Útiles Verano 2027 (Enero y Febrero); Slide 2: Campaña del Amor
    slides = [verano2027Slide, currentMonthSlide];
  } else {
    const nextMonthNum = (month % 12) + 1;
    const nextMonth = MONTH_CAMPAIGNS[nextMonthNum];
    const nextSlide = nextMonthNum === 1
      ? verano2027Slide
      : {
          src: nextMonth.src,
          shortLabel: `Próximo: ${nextMonth.badge.split('·')[0].trim()}`,
          badge: nextMonth.badge,
          note: nextMonth.note,
          alt: nextMonth.alt,
          ariaLabel: nextMonth.ariaLabel,
          targetTab: nextMonth.targetTab
        };
    slides = [currentMonthSlide, nextSlide];
  }

  const imgEl = document.getElementById('hero-banner-img');
  const btnEl = document.getElementById('hero-summer-banner-btn');
  const badgeEl = document.getElementById('seasonal-campaign-badge');
  const noteEl = document.getElementById('seasonal-campaign-note');
  const dotsEl = document.getElementById('banner-carousel-dots');
  const prevBtn = document.getElementById('hero-banner-prev');
  const nextBtn = document.getElementById('hero-banner-next');
  const stageEl = document.getElementById('banner-carousel-stage');

  let activeIdx = 0;
  let timerId = null;

  function renderSlide(idx) {
    activeIdx = ((idx % slides.length) + slides.length) % slides.length;
    const s = slides[activeIdx];
    const noteText = isHoliday
      ? `${s.note} · Hoy feriado (sede cerrada, consultas por WhatsApp)`
      : s.note;

    if (imgEl) {
      imgEl.src = s.src;
      imgEl.alt = s.alt;
    }
    if (btnEl) {
      btnEl.setAttribute('aria-label', s.ariaLabel);
    }
    if (badgeEl) {
      const icon = document.createElement('i');
      icon.className = 'fa-solid fa-calendar-days';
      icon.setAttribute('aria-hidden', 'true');
      badgeEl.replaceChildren(icon, document.createTextNode(` ${s.badge}`));
    }
    if (noteEl) {
      noteEl.textContent = noteText;
    }
    if (dotsEl) {
      dotsEl.querySelectorAll('.banner-dot-btn').forEach((d, i) => {
        const isActive = i === activeIdx;
        d.classList.toggle('active', isActive);
        d.setAttribute('aria-selected', String(isActive));
      });
    }
  }

  if (dotsEl) {
    dotsEl.innerHTML = slides.map((s, i) => (
      `<button type="button" class="banner-dot-btn${i === 0 ? ' active' : ''}" role="tab" aria-selected="${i === 0 ? 'true' : 'false'}" data-banner-slide="${i}">${i + 1}. ${s.shortLabel}</button>`
    )).join('');
    dotsEl.querySelectorAll('[data-banner-slide]').forEach(btn => {
      btn.addEventListener('click', () => {
        renderSlide(Number(btn.dataset.bannerSlide));
        restartAutoRotate();
      });
    });
  }

  function stopAutoRotate() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function restartAutoRotate() {
    stopAutoRotate();
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce || slides.length < 2) return;
    timerId = setInterval(() => {
      if (document.body.style.overflow === 'hidden' || document.hidden) return;
      renderSlide(activeIdx + 1);
    }, 5500);
  }

  prevBtn?.addEventListener('click', () => {
    renderSlide(activeIdx - 1);
    restartAutoRotate();
  });
  nextBtn?.addEventListener('click', () => {
    renderSlide(activeIdx + 1);
    restartAutoRotate();
  });
  stageEl?.addEventListener('mouseenter', stopAutoRotate);
  stageEl?.addEventListener('mouseleave', restartAutoRotate);
  stageEl?.addEventListener('focusin', stopAutoRotate);
  stageEl?.addEventListener('focusout', restartAutoRotate);

  renderSlide(0);
  restartAutoRotate();

  window.setSeasonalBannerSlide = renderSlide;
  return { getActiveSlide: () => slides[activeIdx], goToSlide: renderSlide };
}

// Quick-Shortcut Menu Drawer, Top Navbar Shortcuts & SmartFit-style Program Filter
(() => {
  const openBtn = document.getElementById('open-shortcuts-btn');
  const closeBtn = document.getElementById('close-shortcuts-btn');
  const backdrop = document.getElementById('shortcuts-drawer-backdrop');
  const drawer = document.getElementById('shortcuts-drawer');
  let drawerOpener = null;

  function setDrawerBackgroundInert(isInert) {
    const vp = document.querySelector('.app-viewport');
    if (!vp) return;
    if (backdrop && !vp.contains(backdrop)) {
      vp.inert = isInert;
      return;
    }
    for (const child of vp.children) {
      if (child !== backdrop) {
        child.inert = isInert;
      }
    }
  }

  function closeDrawer() {
    if (!backdrop || backdrop.hidden) return;
    backdrop.hidden = true;
    openBtn?.setAttribute('aria-expanded', 'false');
    setDrawerBackgroundInert(false);
    document.body.style.overflow = '';
    (drawerOpener || openBtn)?.focus?.();
    drawerOpener = null;
  }

  openBtn?.addEventListener('click', () => {
    if (!backdrop) return;
    const opening = backdrop.hidden;
    if (opening) {
      drawerOpener = document.activeElement;
      backdrop.hidden = false;
      openBtn.setAttribute('aria-expanded', 'true');
      setDrawerBackgroundInert(true);
      document.body.style.overflow = 'hidden';
      closeBtn?.focus();
    } else {
      closeDrawer();
    }
  });

  closeBtn?.addEventListener('click', closeDrawer);
  backdrop?.addEventListener('click', e => {
    if (e.target === backdrop) closeDrawer();
  });

  document.addEventListener('keydown', event => {
    if (!backdrop || backdrop.hidden) return;
    if (event.key === 'Escape') {
      closeDrawer();
      return;
    }
    if (event.key === 'Tab' && drawer) {
      const focusables = [...drawer.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
        .filter(el => el.offsetParent !== null || el.getClientRects().length > 0);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && (document.activeElement === first || !drawer.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !drawer.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  document.querySelectorAll('[data-close-drawer]').forEach(el => {
    el.addEventListener('click', () => closeDrawer());
  });

  document.querySelectorAll('[data-shortcut-tab]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      const tabKey = link.getAttribute('data-shortcut-tab');
      const tabBtn = document.querySelector(`.nav-btn[data-tab="${tabKey}"]`);
      tabBtn?.click();
      const href = link.getAttribute('href') || '';
      const anchorId = href.startsWith('#') ? href.slice(1) : '';
      if (anchorId && anchorId !== tabKey) {
        requestAnimationFrame(() => {
          const targetEl = document.getElementById(anchorId);
          targetEl?.scrollIntoView({
            behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
            block: 'start',
          });
        });
      }
    });
  });

  const TAB_GROUPS = {
    'verano-2026': 'verano',
    natacion: 'natacion',
    kallpa: 'natacion',
    'natacion-pers': 'natacion',
    bunker: 'gimnasio',
    'gimnasio-pers': 'gimnasio',
    'paddle-openbox': 'gimnasio',
    'atletas-juveniles': 'especial',
    triatlon: 'especial',
    'muay-thai': 'especial',
    promociones: 'verano',
    contacto: 'especial',
  };

  const programasNav = document.getElementById('programas');
  const searchInput = document.getElementById('program-quick-search');
  const filterChips = document.querySelectorAll('[data-filter-group]');
  let activeGroup = 'all';
  let emptyStateEl = null;

  function ensureEmptyState() {
    if (emptyStateEl) return emptyStateEl;
    if (!programasNav) return null;
    emptyStateEl = document.createElement('div');
    emptyStateEl.id = 'program-filter-empty';
    emptyStateEl.className = 'program-filter-empty';
    emptyStateEl.setAttribute('role', 'status');
    emptyStateEl.hidden = true;
    emptyStateEl.style.cssText = 'display:none;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:20px;border-radius:14px;background:rgba(24,32,48,0.9);border:1px solid rgba(255,255,255,0.18);text-align:center;color:#f1f5f9;';
    emptyStateEl.innerHTML = `
      <p style="margin:0;font-size:0.96rem;font-weight:700;">No encontramos programas con esa búsqueda o filtro.</p>
      <button type="button" id="reset-program-filters-btn" style="min-height:44px;padding:10px 18px;border-radius:10px;border:1px solid #00d2ff;background:rgba(0,210,255,0.16);color:#ffffff;font-weight:800;font-size:0.92rem;cursor:pointer;">Mostrar todos</button>
    `;
    programasNav.after(emptyStateEl);
    emptyStateEl.querySelector('#reset-program-filters-btn')?.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      activeGroup = 'all';
      filterChips.forEach(c => c.classList.toggle('active', c.getAttribute('data-filter-group') === 'all'));
      applyProgramFilters();
      document.querySelector('#programas .nav-btn.active')?.focus();
    });
    return emptyStateEl;
  }

  function applyProgramFilters() {
    const q = (searchInput?.value || '').trim().toLowerCase();
    const hasActiveFilter = Boolean(q) || activeGroup !== 'all';
    programasNav?.classList.toggle('has-active-filter', hasActiveFilter);

    const tabs = document.querySelectorAll('#programas .nav-btn');
    let firstVisible = null;
    let visibleCount = 0;
    tabs.forEach(btn => {
      const key = btn.getAttribute('data-tab') || '';
      const text = (btn.textContent || '').toLowerCase();
      const groupOk = activeGroup === 'all' || TAB_GROUPS[key] === activeGroup || (activeGroup === 'verano' && key === 'verano-2026');
      const queryOk = !q || text.includes(q) || key.includes(q);
      const show = groupOk && queryOk;
      btn.style.display = show ? '' : 'none';
      if (show) {
        visibleCount++;
        if (!firstVisible) firstVisible = btn;
      }
    });

    const emptyBox = ensureEmptyState();
    if (emptyBox) {
      emptyBox.hidden = visibleCount > 0;
      emptyBox.style.display = visibleCount === 0 ? 'flex' : 'none';
    }

    if (firstVisible && hasActiveFilter && firstVisible.getAttribute('aria-selected') !== 'true') {
      const currentActive = document.querySelector('#programas .nav-btn.active');
      if (!currentActive || currentActive.style.display === 'none') {
        firstVisible.click();
      }
    }
  }

  searchInput?.addEventListener('input', applyProgramFilters);
  filterChips.forEach(chip => {
    chip.addEventListener('click', () => {
      activeGroup = chip.getAttribute('data-filter-group') || 'all';
      filterChips.forEach(c => c.classList.toggle('active', c === chip));
      applyProgramFilters();
    });
  });

  // Lightweight click-to-play TikTok facade (loads third-party player only on user click)
  document.querySelectorAll('.tiktok-lite-trigger[data-tiktok-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      const videoId = (btn.getAttribute('data-tiktok-id') || '').trim();
      if (!/^\d{15,25}$/.test(videoId)) return;
      const iframe = document.createElement('iframe');
      iframe.width = '325';
      iframe.height = '578';
      iframe.src = `https://www.tiktok.com/player/v1/${videoId}?embed_from=webapp_share&music_info=1&description=1&autoplay=1&muted=0`;
      iframe.style.border = '0';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; web-share';
      iframe.allowFullscreen = true;
      iframe.title = btn.getAttribute('data-tiktok-title') || 'Video de TikTok Kallpa Triatlón';
      btn.replaceWith(iframe);
    });
  });
})();
