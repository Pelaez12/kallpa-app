/**
 * Kallpa & Búnker OX — Minimalist Multi-Step Enrollment & Free-Trial Wizard
 * Styled exclusively with Meta StyleX atomic classes (stylex-generated.css / stylex-classes.js).
 */
(() => {
  const MONTH_FULL_NAMES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre'];
  const MONTH_LABELS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Setiembre', 'Octubre', 'Noviembre', 'Diciembre'];

  /**
   * CICLOS MENSUALES AUTOMÁTICOS (con opción de sobreescritura manual):
   * - Detecta automáticamente en qué mes y día estamos hoy.
   * - Solo Enero inicia el día 7; los demás meses inician el día 1 y terminan el último día de ese mes.
   * - Si faltan menos de 7 días para terminar el mes actual (ej. fin de diciembre),
   *   el primer ciclo disponible pasa automáticamente al siguiente mes (Enero),
   *   agrupando Enero + Febrero + Marzo para paquetes de 3 meses.
   * - Para forzar ciclos manualmente, reemplaza `null` por un arreglo de objetos.
   */
  const MANUAL_CYCLES_OVERRIDE = null;

  function buildDynamicCycles(count = 2, refDate = new Date()) {
    if (Array.isArray(MANUAL_CYCLES_OVERRIDE) && MANUAL_CYCLES_OVERRIDE.length) {
      return MANUAL_CYCLES_OVERRIDE.slice(0, count);
    }
    const now = new Date(refDate);
    now.setHours(12, 0, 0, 0);
    const curYear = now.getFullYear();
    const curMonth = now.getMonth();
    const curDay = now.getDate();
    const daysInCurMonth = new Date(curYear, curMonth + 1, 0).getDate();
    const daysLeftInCurMonth = daysInCurMonth - curDay;

    // If fewer than 7 days remain in the current month (e.g., Dec 25–31),
    // start from the 1st cycle of next month (never mixing old cycle days).
    const firstMonthOffset = daysLeftInCurMonth < 7 ? 1 : 0;
    const out = [];

    for (let i = 0; i < count; i++) {
      const target = new Date(curYear, curMonth + firstMonthOffset + i, 1, 12);
      const y = target.getFullYear();
      const m = target.getMonth();
      const endDay = new Date(y, m + 1, 0).getDate();
      const isCurrentMonth = y === curYear && m === curMonth;
      const startDay = m === 0 ? 7 : 1;
      const inProgress = isCurrentMonth && curDay >= startDay;
      const effectiveStartDay = inProgress ? curDay : startDay;
      const id = `${y}-${String(m + 1).padStart(2, '0')}`;
      out.push({
        id,
        label: `Ciclo ${MONTH_LABELS[m]}`,
        monthLabel: MONTH_LABELS[m],
        sublabel: `Del ${startDay} al ${endDay} de ${MONTH_FULL_NAMES[m]}`,
        statusLabel: inProgress
          ? `En curso · inició ${startDay} ${MONTH_NAMES[m].toLowerCase()}`
          : `Inicia el ${startDay} de ${MONTH_FULL_NAMES[m]}`,
        inProgress,
        year: y,
        monthIndex: m,
        startDay,
        effectiveStartDay,
        endDay,
      });
    }
    return out;
  }

  function getTodayBannerText(refDate = new Date()) {
    const d = new Date(refDate);
    return `Hoy: ${d.getDate()} de ${MONTH_FULL_NAMES[d.getMonth()]} de ${d.getFullYear()}`;
  }

  const PERU_HOLIDAYS = new Map([
    ['2026-01-01', 'Año Nuevo'],
    ['2026-04-02', 'Jueves Santo'],
    ['2026-04-03', 'Viernes Santo'],
    ['2026-05-01', 'Día del Trabajo'],
    ['2026-06-07', 'Batalla de Arica'],
    ['2026-06-29', 'San Pedro y San Pablo'],
    ['2026-07-23', 'Día de la Fuerza Aérea'],
    ['2026-07-28', 'Fiestas Patrias'],
    ['2026-07-29', 'Fiestas Patrias'],
    ['2026-08-06', 'Batalla de Junín'],
    ['2026-08-30', 'Santa Rosa de Lima'],
    ['2026-10-08', 'Combate de Angamos'],
    ['2026-11-01', 'Todos los Santos'],
    ['2026-12-08', 'Inmaculada Concepción'],
    ['2026-12-09', 'Batalla de Ayacucho'],
    ['2026-12-25', 'Navidad'],
    ['2027-01-01', 'Año Nuevo'],
    ['2027-03-25', 'Jueves Santo'],
    ['2027-03-26', 'Viernes Santo'],
    ['2027-05-01', 'Día del Trabajo'],
    ['2027-06-07', 'Batalla de Arica'],
    ['2027-06-29', 'San Pedro y San Pablo'],
    ['2027-07-23', 'Día de la Fuerza Aérea'],
    ['2027-07-28', 'Fiestas Patrias'],
    ['2027-07-29', 'Fiestas Patrias'],
    ['2027-08-06', 'Batalla de Junín'],
    ['2027-08-30', 'Santa Rosa de Lima'],
    ['2027-10-08', 'Combate de Angamos'],
    ['2027-11-01', 'Todos los Santos'],
    ['2027-12-08', 'Inmaculada Concepción'],
    ['2027-12-09', 'Batalla de Ayacucho'],
    ['2027-12-25', 'Navidad'],
  ]);

  const FIXED_PERU_HOLIDAYS = new Map([
    ['01-01', 'Año Nuevo'],
    ['05-01', 'Día del Trabajo'],
    ['06-07', 'Batalla de Arica'],
    ['06-29', 'San Pedro y San Pablo'],
    ['07-23', 'Día de la Fuerza Aérea'],
    ['07-28', 'Fiestas Patrias'],
    ['07-29', 'Fiestas Patrias'],
    ['08-06', 'Batalla de Junín'],
    ['08-30', 'Santa Rosa de Lima'],
    ['10-08', 'Combate de Angamos'],
    ['11-01', 'Todos los Santos'],
    ['12-08', 'Inmaculada Concepción'],
    ['12-09', 'Batalla de Ayacucho'],
    ['12-25', 'Navidad'],
  ]);

  function getPeruHoliday(isoKey) {
    if (PERU_HOLIDAYS.has(isoKey)) return PERU_HOLIDAYS.get(isoKey);
    const year = Number(isoKey.slice(0, 4));
    if (year >= 2028) {
      return FIXED_PERU_HOLIDAYS.get(isoKey.slice(5)) || null;
    }
    return null;
  }

  const DAY_NAMES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const MONTH_NAMES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Set', 'Oct', 'Nov', 'Dic'];

  const MAP_SWIM_EMBED = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3901.604345820127!2d-77.04777982493863!3d-12.070720888167786!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9105c98bcd1d29eb%3A0xa5c76c0ca4e061c8!2sAcademia%20de%20Natacion%20Kallpa%20Triatlon!5e0!3m2!1ses-419!2spe!4v1797895280458!5m2!1ses-419!2spe';
  const MAP_GYM_EMBED = 'https://maps.google.com/maps?q=Av.%20Talara%20450,%20Jesus%20Maria,%20Lima,%20Peru&t=&z=16&ie=UTF8&iwloc=&output=embed';

  const SWIM_PERSONALIZED_OPTIONS = [
    { id: 'swim-1a1-1h', label: 'Natación Personalizada 1 a 1 — 1 clase (1 hora)', price: 'S/ 70', priceNum: 70, sku: 'KALLPA-NAT-PERS-1H', schedule: 'Sáb 2:00 p. m. o Dom 9:00 a. m. (coordinación con profesor)', days: [0, 6] },
    { id: 'swim-1a1-4c', label: 'Natación Personalizada 1 a 1 — Paquete x4 clases', price: 'S/ 240', priceNum: 240, sku: 'KALLPA-NAT-PERS-4C', schedule: 'Sáb 2:00 p. m. o Dom 9:00 a. m. (coordinación con profesor)', days: [0, 6] },
  ];

  const GYM_PERSONALIZED_OPTIONS = [
    { id: 'gym-1a1-8s', label: 'GymBox Personalizado — 8 sesiones con Coach', price: 'S/ 200', priceNum: 200, sku: 'BUNKER-GYMBOX-8S', schedule: 'L–V 9:00 a. m.–4:00 p. m. / Sáb 8:00, 9:00 u 11:00 a. m.', days: [1, 2, 3, 4, 5, 6] },
    { id: 'gym-1a1-12s', label: 'GymBox Personalizado — 12 sesiones con Coach', price: 'S/ 250', priceNum: 250, sku: 'BUNKER-GYMBOX-12S', schedule: 'L–V 9:00 a. m.–4:00 p. m. / Sáb 8:00, 9:00 u 11:00 a. m.', days: [1, 2, 3, 4, 5, 6] },
  ];

  const PROGRAM_CONFIG = {
    veranoNinos: {
      name: 'Natación de Verano — Niñas y niños',
      type: 'swim',
      autoSelectSlotDays: true,
      dynamicSwimPricing: true,
      defaultPrice: 'Desde S/ 270',
      defaultSku: 'KALLPA-NAT-NINO-8M',
      slots: [
        { id: 'ninos-lmv', label: 'Lun, mié y vie · 1:00 p. m.', note: 'Paquete 12 clases al mes (S/ 330/mes o S/ 600 x 2 meses)', days: [1, 3, 5], monthlyLimit: 12, defaultMonthlyPrice: 330 },
        { id: 'ninos-mj', label: 'Mar y jue · 1:00 p. m.', note: 'Paquete 8 clases al mes (S/ 270/mes o S/ 500 x 2 meses)', days: [2, 4], monthlyLimit: 8, defaultMonthlyPrice: 270 },
      ],
    },
    veranoAdultos: {
      name: 'Natación de Verano — Adultos',
      type: 'swim',
      autoSelectSlotDays: true,
      dynamicSwimPricing: true,
      defaultPrice: 'Desde S/ 270',
      defaultSku: 'KALLPA-NAT-ADUL-8M',
      slots: [
        { id: 'adul-lmv', label: 'Lun, mié y vie · 9:00 p. m.', note: 'Paquete 12 clases al mes (S/ 330/mes o S/ 600 x 2 meses)', days: [1, 3, 5], monthlyLimit: 12, defaultMonthlyPrice: 330 },
        { id: 'adul-mj', label: 'Mar y jue · 9:00 p. m.', note: 'Paquete 8 clases al mes (S/ 270/mes o S/ 500 x 2 meses)', days: [2, 4], monthlyLimit: 8, defaultMonthlyPrice: 270 },
        { id: 'adul-sd', label: 'Sáb · 1:00 p. m. / Dom · 9:00 a. m.', note: 'Paquete 8 clases al mes (S/ 270/mes o S/ 500 x 2 meses)', days: [0, 6], monthlyLimit: 8, defaultMonthlyPrice: 270 },
      ],
    },
    natacionIntegral: {
      name: 'Natación Integral (Natación + Gimnasio — 3 Meses)',
      type: 'integral',
      cashOnly: true,
      cyclesCount: 3,
      defaultPrice: 'S/ 750 / S/ 870',
      defaultSku: 'KALLPA-NAT-INT-3M1',
      planOptions: [
        {
          id: 'int-opt1',
          badge: 'Opción 1 · 8 clases/mes',
          label: 'Opción 1 — Paquete 3 meses (8 Clases de Natación/mes + 10 CrossFit)',
          shortTitle: 'Opción 1 · 8 Clases x Mes',
          details: '8 Clases de Natación x Mes • 10 Entrenamientos Funcional CrossFit • Flexibilidad total de horarios',
          priceText: 'S/ 750',
          priceNum: 750,
          monthlyLimit: 8,
          sku: 'KALLPA-NAT-INT-3M1',
        },
        {
          id: 'int-opt2',
          badge: 'Más Popular · 12 clases/mes',
          label: 'Opción 2 Más Popular — Paquete 3 meses (12 Clases de Natación/mes + 15 CrossFit)',
          shortTitle: 'Opción 2 · 12 Clases x Mes',
          details: '12 Clases de Natación x Mes • 15 Entrenamientos Funcional CrossFit • Flexibilidad total de horarios',
          priceText: 'S/ 870',
          priceNum: 870,
          monthlyLimit: 12,
          sku: 'KALLPA-NAT-INT-3M2',
        },
      ],
      slots: [
        { id: 'int-flex', label: 'Flexibilidad total · Lunes a Sábado (arma tus días)', note: 'Natación L–V 9:00 p. m. / Sáb 1:00 p. m. • Gimnasio Búnker OX: 6–9 a. m. y 6–9 p. m.', days: [1, 2, 3, 4, 5, 6] },
        { id: 'int-dom', label: 'Incluir Domingos · 9:00 a. m. (Lunes a Domingo)', note: 'Natación L–V 9:00 p. m., Sáb 1:00 p. m. y Dom 9:00 a. m. • Gimnasio L–S', days: [0, 1, 2, 3, 4, 5, 6] },
      ],
    },
    bunkerOx2027: {
      name: 'Gimnasio Búnker OX (CrossFit • Hyrox • Natación)',
      type: 'gym',
      allowFreeTrial: true,
      defaultPrice: 'Desde S/ 140',
      defaultSku: 'BUNKER-GYM-1M',
      slots: [
        { id: 'ox-am', label: 'Turno Mañana · 6:00 a. m. a 9:00 a. m.', note: 'Lunes a sábado (feriados cerrado)', days: [1, 2, 3, 4, 5, 6] },
        { id: 'ox-pm', label: 'Turno Noche · 6:00 p. m. a 9:00 p. m.', note: 'Lunes a viernes (feriados cerrado)', days: [1, 2, 3, 4, 5] },
      ],
    },
    bunkerAtletas: {
      name: 'Club de Atletas Juveniles — CrossFit y Funcional',
      type: 'gym',
      allowFreeTrial: true,
      defaultPrice: 'Desde S/ 150',
      defaultSku: 'KALLPA-JUV-1M',
      slots: [
        { id: 'juv-9', label: 'Mañana · 9:00 a. m.', note: 'Av. Talara 450, Jesús María', days: [1, 2, 3, 4, 5] },
        { id: 'juv-10', label: 'Mañana · 10:00 a. m.', note: 'Av. Talara 450, Jesús María', days: [1, 2, 3, 4, 5] },
        { id: 'juv-15', label: 'Tarde · 3:00 p. m.', note: 'Av. Talara 450, Jesús María', days: [1, 2, 3, 4, 5] },
        { id: 'juv-16', label: 'Avanzados · 4:00 p. m.', note: 'Av. Talara 450, Jesús María', days: [1, 2, 3, 4, 5] },
        { id: 'juv-17', label: 'Tarde · 5:00 p. m.', note: 'Av. Talara 450, Jesús María', days: [1, 2, 3, 4, 5] },
      ],
    },
    bunkerCross: {
      name: 'Gimnasio Búnker Cross / Búnker OX',
      type: 'gym',
      allowFreeTrial: true,
      defaultPrice: 'Desde S/ 160',
      defaultSku: 'BUNKER-GYM-1M',
      slots: [
        { id: 'bc-am', label: 'Turno Mañana · 6:00 a. m. a 9:00 a. m.', note: 'Lunes a sábado (feriados cerrado)', days: [1, 2, 3, 4, 5, 6] },
        { id: 'bc-pm', label: 'Turno Noche · 6:00 p. m. a 9:00 p. m.', note: 'Lunes a viernes (feriados cerrado)', days: [1, 2, 3, 4, 5] },
      ],
    },
    muayThai: {
      name: 'Muay Thai para mujeres',
      type: 'gym',
      allowFreeTrial: false,
      defaultPrice: 'Desde S/ 200',
      defaultSku: 'KALLPA-MUAY-8C',
      slots: [
        { id: 'mt-prox', label: 'Próximamente — Horario por confirmar', note: 'Aplica reserva • Sede: Av. Talara 450, Jesús María', days: [1, 2, 3, 4, 5, 6] },
      ],
    },
    bunkerNatacion: {
      name: 'Natación Personalizada 1 a 1',
      type: 'swim',
      defaultPrice: 'S/ 70 / S/ 240',
      defaultSku: 'KALLPA-NAT-PERS-1H',
      planOptions: [
        {
          id: 'np-1c',
          badge: '1 Clase (1 hora)',
          label: 'Natación Personalizada 1 a 1 — 1 Clase',
          shortTitle: '1 Clase Individual',
          details: '1 clase contratada • Profesor dedicado 1 a 1',
          priceText: 'S/ 70',
          priceNum: 70,
          monthlyLimit: 1,
          sku: 'KALLPA-NAT-PERS-1H',
        },
        {
          id: 'np-4c',
          badge: 'Paquete x4 clases',
          label: 'Natación Personalizada 1 a 1 — Paquete 4 Clases',
          shortTitle: 'Paquete 4 Clases',
          details: '4 clases contratadas en el mes • Profesor dedicado 1 a 1',
          priceText: 'S/ 240',
          priceNum: 240,
          monthlyLimit: 4,
          sku: 'KALLPA-NAT-PERS-4C',
        },
      ],
      slots: [
        { id: 'np-sab', label: 'Sábados · 2:00 p. m.', note: '1 hora S/ 70 · Pack x4 S/ 240', days: [6] },
        { id: 'np-dom', label: 'Domingos · 9:00 a. m.', note: '1 hora S/ 70 · Pack x4 S/ 240', days: [0] },
      ],
    },
    kallpaNatacion: {
      name: 'Clases Grupales de Natación',
      type: 'swim',
      dynamicSwimPricing: true,
      defaultPrice: 'Desde S/ 160',
      defaultSku: 'KALLPA-NAT-ADUL-8M',
      planOptions: [
        {
          id: 'kn-4c',
          badge: 'Paquete 4 clases',
          label: 'Paquete Mensual — 4 Clases de Natación',
          shortTitle: '4 Clases x Mes',
          details: '1 vez por semana • Cada clase adicional en el mes: S/ 45 (no recuperable)',
          priceText: 'S/ 160',
          priceNum: 160,
          monthlyLimit: 4,
          sku: 'KALLPA-NAT-ADUL-4M',
        },
        {
          id: 'kn-8c',
          badge: 'Paquete 8 clases',
          label: 'Paquete Mensual — 8 Clases de Natación',
          shortTitle: '8 Clases x Mes',
          details: '2 veces por semana • Cada clase adicional en el mes: S/ 45 (no recuperable)',
          priceText: 'S/ 270',
          priceNum: 270,
          monthlyLimit: 8,
          sku: 'KALLPA-NAT-ADUL-8M',
        },
        {
          id: 'kn-12c',
          badge: 'Más Popular · 12 clases',
          label: 'Paquete Mensual — 12 Clases de Natación',
          shortTitle: '12 Clases x Mes',
          details: '3 veces por semana • Cada clase adicional en el mes: S/ 45 (no recuperable)',
          priceText: 'S/ 330',
          priceNum: 330,
          monthlyLimit: 12,
          sku: 'KALLPA-NAT-ADUL-12M',
        },
      ],
      slots: [
        { id: 'kn-lv', label: 'Lunes a viernes · 9:00 p. m. a 10:00 p. m.', note: 'Piscina temperada Col. Fanning', days: [1, 2, 3, 4, 5] },
        { id: 'kn-sab', label: 'Sábados · 1:00 p. m. a 2:00 p. m.', note: 'Piscina temperada Col. Fanning', days: [6] },
        { id: 'kn-dom', label: 'Domingos · 9:00 a. m.', note: 'Piscina temperada Col. Fanning', days: [0] },
      ],
    },
    bunkerGymBox: {
      name: 'Gimnasio Personalizado (GymBox)',
      type: 'gym',
      allowFreeTrial: true,
      defaultPrice: 'S/ 200 / S/ 250',
      defaultSku: 'BUNKER-GYMBOX-8S',
      slots: [
        { id: 'gb-lv', label: 'Lunes a viernes · 9:00 a. m. a 4:00 p. m.', note: 'Coach dedicado en Av. Talara 450', days: [1, 2, 3, 4, 5] },
        { id: 'gb-sab', label: 'Sábados · 8:00 a. m., 9:00 a. m. u 11:00 a. m.', note: 'Coach dedicado en Av. Talara 450', days: [6] },
      ],
    },
    bunkerOpenBox: {
      name: 'Gimnasio Libre (OpenBox)',
      type: 'gym',
      allowFreeTrial: true,
      defaultPrice: 'S/ 70 / S/ 120',
      defaultSku: 'BUNKER-OPENBOX-1M',
      slots: [
        { id: 'ob-lv', label: 'Lunes a viernes · 9:00 a. m. a 4:00 p. m.', note: 'Uso libre de instalaciones en Av. Talara 450', days: [1, 2, 3, 4, 5] },
      ],
    },
    triatlon: {
      name: 'Club de Triatlón Kallpa',
      type: 'swim',
      defaultPrice: 'S/ 330 / S/ 890',
      defaultSku: 'KALLPA-TRI-1M',
      planOptions: [
        {
          id: 'tri-1m',
          badge: 'Plan 1 Mes',
          label: 'Club de Triatlón — Mensual (12 clases/mes)',
          shortTitle: 'Mensual · 12 Clases',
          details: '12 sesiones contratadas en el mes • Natación, Acuatlón y Fondos',
          priceText: 'S/ 330',
          priceNum: 330,
          monthlyLimit: 12,
          sku: 'KALLPA-TRI-1M',
        },
        {
          id: 'tri-3m',
          badge: 'Plan 3 Meses',
          label: 'Club de Triatlón — Trimestral (12 clases/mes)',
          shortTitle: '3 Meses · 12 Clases/mes',
          details: '12 sesiones contratadas por mes • Ahorro trimestral',
          priceText: 'S/ 890',
          priceNum: 890,
          monthlyLimit: 12,
          sku: 'KALLPA-TRI-3M',
        },
      ],
      slots: [
        { id: 'tri-lv', label: 'Natación Lun–Vie · 9:00 p. m. a 10:00 p. m.', note: 'Mismo horario que Natación • Feriados cerrado', days: [1, 2, 3, 4, 5], monthlyLimit: 12 },
        { id: 'tri-sab', label: 'Sábados (Acuatlón) · 1:00 p. m. a 2:00 p. m.', note: 'Mismo horario que Natación • Feriados cerrado', days: [6], monthlyLimit: 4 },
        { id: 'tri-dom', label: 'Domingos (Fondos Ciclismo/Running) · 9:00 a. m.', note: 'Mismo horario que Natación • Feriados cerrado', days: [0], monthlyLimit: 4 },
      ],
    },
    bunkerPaddleSurf: {
      name: 'Paddle Surf Experiencia',
      type: 'swim',
      defaultPrice: 'S/ 110 / S/ 360',
      defaultSku: 'KALLPA-PAD-1S',
      slots: [
        { id: 'pad-coord', label: 'Siempre por coordinación con el instructor', note: 'Incluye traslado ida y vuelta, wetsuit, tabla y chaleco', days: [0, 1, 2, 3, 4, 5, 6] },
      ],
    },
  };

  function getStyles() {
    return window.STYLEX?.wizard || {};
  }

  function cls(...keys) {
    const map = getStyles();
    return keys.filter(Boolean).map(k => map[k] || '').filter(Boolean).join(' ');
  }

  function isoDate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getEffectiveCyclesCount(cfg = getConfig()) {
    if (cfg?.cyclesCount === 3) return 3;
    if (isTwoMonthSummerPromo()) return 2;
    return 1;
  }

  function getAvailableCycles(cfg = getConfig()) {
    const effective = getEffectiveCyclesCount(cfg);
    const count = effective >= 2 ? effective : 2;
    return buildDynamicCycles(count);
  }

  function getSelectedCycle() {
    const list = getAvailableCycles();
    return list.find(c => c.id === state.selectedCycleId) || list[0];
  }

  function buildDaysForCycle(cycle, allowedWeekdays) {
    const out = [];
    const start = new Date(cycle.year, cycle.monthIndex, cycle.effectiveStartDay || cycle.startDay, 12);
    const end = new Date(cycle.year, cycle.monthIndex, cycle.endDay, 12);
    const cursor = new Date(start);

    while (cursor <= end) {
      const dow = cursor.getDay();
      if (!allowedWeekdays || !allowedWeekdays.length || allowedWeekdays.includes(dow)) {
        const key = isoDate(cursor);
        const holidayName = getPeruHoliday(key);
        out.push({
          key,
          label: `${DAY_NAMES[dow]} ${cursor.getDate()} ${MONTH_NAMES[cursor.getMonth()]}`,
          dayName: DAY_NAMES[dow],
          dayNum: cursor.getDate(),
          monthName: MONTH_NAMES[cursor.getMonth()],
          holidayName,
          isCycleStart: cursor.getDate() === cycle.startDay,
        });
      }
      cursor.setDate(cursor.getDate() + 1);
    }
    return out;
  }

  function buildUpcomingDays(allowedWeekdays, isFreeTrial = false) {
    if (isFreeTrial) {
      const out = [];
      const base = new Date();
      base.setHours(12, 0, 0, 0);
      const end = new Date(base);
      end.setDate(base.getDate() + 30);
      const cursor = new Date(base);
      while (cursor <= end) {
        const dow = cursor.getDay();
        if (!allowedWeekdays || !allowedWeekdays.length || allowedWeekdays.includes(dow)) {
          const key = isoDate(cursor);
          const holidayName = getPeruHoliday(key);
          out.push({
            key,
            label: `${DAY_NAMES[dow]} ${cursor.getDate()} ${MONTH_NAMES[cursor.getMonth()]}`,
            dayName: DAY_NAMES[dow],
            dayNum: cursor.getDate(),
            monthName: MONTH_NAMES[cursor.getMonth()],
            holidayName,
            isCycleStart: false,
          });
        }
        cursor.setDate(cursor.getDate() + 1);
      }
      return out;
    }

    const cfg = getConfig();
    if (getEffectiveCyclesCount(cfg) >= 2 && state.selectedCycleId === 'all') {
      return getAvailableCycles(cfg).flatMap(c => buildDaysForCycle(c, allowedWeekdays));
    }
    return buildDaysForCycle(getSelectedCycle(), allowedWeekdays);
  }

  function formatGroupedSelectedDates(cfg = getConfig()) {
    if (!state.selectedDates.length) return 'Por coordinar';
    const sorted = [...state.selectedDates].sort();
    if (getEffectiveCyclesCount(cfg) >= 2) {
      const cycles = getAvailableCycles(cfg);
      const parts = cycles.map(c => {
        const prefix = `${c.year}-${String(c.monthIndex + 1).padStart(2, '0')}-`;
        const inMonth = sorted.filter(k => k.startsWith(prefix));
        if (!inMonth.length) return null;
        const labels = inMonth.map(k => {
          const [y, m, d] = k.split('-').map(Number);
          const dt = new Date(y, m - 1, d, 12);
          return `${DAY_NAMES[dt.getDay()]} ${d}/${String(m).padStart(2, '0')}`;
        }).join(', ');
        return `${c.monthLabel} (${inMonth.length}): ${labels}`;
      }).filter(Boolean);
      if (parts.length) return parts.join(' | ');
    }
    return sorted.map(k => {
      const [y, m, d] = k.split('-').map(Number);
      const dt = new Date(y, m - 1, d, 12);
      return `${DAY_NAMES[dt.getDay()]} ${d}/${String(m).padStart(2, '0')}`;
    }).join(', ');
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const state = {
    open: false,
    step: 'choice', // 'choice' | 1 | 2 | 3 | 'personalized'
    programId: 'veranoNinos',
    planLabel: '',
    priceText: '',
    priceNum: 0,
    basePriceNum: 0,
    basePriceText: '',
    sku: '',
    isFreeTrial: false,
    selectedPlanOptionId: '',
    selectedCycleId: '',
    selectedSlotId: '',
    selectedDates: [],
    allowExtraClasses: false,
    showExtraNotice: false,
    acceptedTerms: false,
    step1Error: '',
    step3Error: '',
    locationNear: null,
    fullName: '',
    age: '',
    swimLevel: 'Principiante (desde cero)',
    personalizedSource: 'step1',
  };

  let modalEl = null;
  let openerEl = null;

  function ensureModal() {
    if (modalEl) return modalEl;
    modalEl = document.createElement('div');
    modalEl.id = 'kallpa-wizard-backdrop';
    modalEl.setAttribute('role', 'dialog');
    modalEl.setAttribute('aria-modal', 'true');
    modalEl.setAttribute('aria-labelledby', 'kallpa-wizard-title');
    modalEl.setAttribute('aria-hidden', 'true');
    modalEl.className = `${cls('backdrop', 'backdropHidden')}`;
    modalEl.innerHTML = `<div id="kallpa-wizard-dialog" class="${cls('dialog')}"></div>`;
    modalEl.addEventListener('click', e => {
      if (e.target === modalEl) closeWizard();
    });
    document.body.appendChild(modalEl);

    document.addEventListener('keydown', e => {
      if (!state.open) return;
      if (e.key === 'Escape') {
        closeWizard();
        return;
      }
      if (e.key === 'Tab') {
        const dialog = document.getElementById('kallpa-wizard-dialog');
        if (!dialog) return;
        const focusables = [...dialog.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])')]
          .filter(el => el.offsetParent !== null || el.getClientRects().length > 0);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
          e.preventDefault();
          first.focus();
        }
      }
    });
    return modalEl;
  }

  function getConfig() {
    return PROGRAM_CONFIG[state.programId] || PROGRAM_CONFIG.veranoNinos;
  }

  function isSwimProgram(cfg) {
    return cfg.type === 'swim' || cfg.type === 'integral';
  }

  function getSelectedSlot(cfg) {
    return cfg.slots.find(s => s.id === state.selectedSlotId) || cfg.slots[0];
  }

  function getMonthlyClassLimit(cfg = getConfig()) {
    if (state.isFreeTrial) return 1;
    if (Array.isArray(cfg.planOptions) && cfg.planOptions.length) {
      const opt = cfg.planOptions.find(o => o.id === state.selectedPlanOptionId) || cfg.planOptions[0];
      if (opt?.monthlyLimit) return opt.monthlyLimit;
    }
    const slot = getSelectedSlot(cfg);
    if (slot?.monthlyLimit) return slot.monthlyLimit;
    return null;
  }

  function trimDatesToMonthlyLimit(limit) {
    if (!limit) return;
    const byMonth = new Map();
    const kept = [];
    for (const k of [...state.selectedDates].sort()) {
      const prefix = k.slice(0, 7);
      const count = byMonth.get(prefix) || 0;
      if (count < limit) {
        kept.push(k);
        byMonth.set(prefix, count + 1);
      }
    }
    state.selectedDates = kept;
  }

  function getExtraClassesBreakdown(cfg = getConfig()) {
    const limit = getMonthlyClassLimit(cfg);
    if (!limit || state.isFreeTrial) return { limit: null, totalExtras: 0, extraCost: 0, perMonth: [] };
    const cycles = getAvailableCycles(cfg);
    const perMonth = [];
    let totalExtras = 0;
    for (const c of cycles) {
      const prefix = `${c.year}-${String(c.monthIndex + 1).padStart(2, '0')}-`;
      const count = state.selectedDates.filter(k => k.startsWith(prefix)).length;
      const extras = Math.max(0, count - limit);
      if (extras > 0) {
        totalExtras += extras;
        perMonth.push({ monthLabel: c.monthLabel, count, limit, extras, cost: extras * 45 });
      }
    }
    return { limit, totalExtras, extraCost: totalExtras * 45, perMonth };
  }

  function applyAutoSelectForCurrentSlot() {
    const cfg = getConfig();
    if (state.isFreeTrial || !cfg.autoSelectSlotDays) return;
    const slot = getSelectedSlot(cfg);
    const limit = getMonthlyClassLimit(cfg);
    const effCount = getEffectiveCyclesCount(cfg);
    if (effCount >= 2 && state.selectedCycleId === 'all') {
      state.selectedDates = getAvailableCycles(cfg).flatMap(c => {
        const keys = buildDaysForCycle(c, slot.days)
          .filter(d => !d.holidayName)
          .map(d => d.key);
        return limit ? keys.slice(0, limit) : keys;
      });
      return;
    }
    if (effCount >= 2) {
      const c = getSelectedCycle();
      const prefix = `${c.year}-${String(c.monthIndex + 1).padStart(2, '0')}-`;
      const others = state.selectedDates.filter(k => !k.startsWith(prefix));
      const keys = buildDaysForCycle(c, slot.days)
        .filter(d => !d.holidayName)
        .map(d => d.key);
      const capped = limit ? keys.slice(0, limit) : keys;
      state.selectedDates = [...others, ...capped];
      return;
    }
    const validKeys = buildUpcomingDays(slot.days, false)
      .filter(d => !d.holidayName)
      .map(d => d.key);
    state.selectedDates = limit ? validKeys.slice(0, limit) : validKeys;
  }

  /**
   * Tarifario oficial de Natación Grupal por número de clases marcadas:
   * - 1 a 3 clases: n × S/ 45 (paquete personalizado)
   * - 4 clases: S/ 160
   * - 5 a 7 clases: S/ 160 + (n - 4) × S/ 45 (ej. 5 -> S/ 205, 6 -> S/ 250)
   * - 8 clases: S/ 270
   * - 9 a 11 clases: S/ 270 + (n - 8) × S/ 45 (ej. 9 -> S/ 315)
   * - 12 clases: S/ 330
   * - > 12 clases: S/ 330 + (n - 12) × S/ 45
   */
  function calculateSwimGroupPrice(count) {
    const n = Number(count) || 0;
    if (n <= 0) return null;
    if (n < 4) {
      return {
        total: n * 45,
        detail: `Paquete personalizado (${n} ${n === 1 ? 'clase' : 'clases'} × S/ 45)`,
        tip: '',
      };
    }
    if (n === 4) {
      return { total: 160, detail: 'Paquete de 4 clases (S/ 160)', tip: '' };
    }
    if (n < 8) {
      const extra = n - 4;
      const total = 160 + extra * 45;
      return {
        total,
        detail: `Paquete 4 clases (S/ 160) + ${extra} ${extra === 1 ? 'clase adicional' : 'clases adicionales'} (${extra} × S/ 45)`,
        tip: n === 7 ? 'Tip: con 1 clase más (8 clases) te sale S/ 270 y ahorras S/ 25.' : '',
      };
    }
    if (n === 8) {
      return { total: 270, detail: 'Paquete de 8 clases (S/ 270)', tip: '' };
    }
    if (n < 12) {
      const extra = n - 8;
      const total = 270 + extra * 45;
      return {
        total,
        detail: `Paquete 8 clases (S/ 270) + ${extra} ${extra === 1 ? 'clase adicional' : 'clases adicionales'} (${extra} × S/ 45)`,
        tip: n >= 10 ? 'Tip: el paquete de 12 clases cuesta S/ 330.' : '',
      };
    }
    if (n === 12) {
      return { total: 330, detail: 'Paquete de 12 clases (S/ 330)', tip: '' };
    }
    const extra = n - 12;
    return {
      total: 330 + extra * 45,
      detail: `Paquete 12 clases (S/ 330) + ${extra} ${extra === 1 ? 'clase adicional' : 'clases adicionales'} (${extra} × S/ 45)`,
      tip: '',
    };
  }

  function isDiscountSeason() {
    if (window.KALLPA_SEASON && typeof window.KALLPA_SEASON.isDiscountSeason === 'boolean') {
      return window.KALLPA_SEASON.isDiscountSeason;
    }
    const m = new Date().getMonth() + 1;
    return m === 1 || m === 2 || m === 12;
  }

  function isTwoMonthSummerPromo() {
    return /-(8B|12B)$/i.test(state.sku || '')
      || state.basePriceNum === 500
      || state.basePriceNum === 600
      || state.basePriceNum === 540
      || state.basePriceNum === 660
      || state.priceNum === 500
      || state.priceNum === 600
      || state.priceNum === 540
      || state.priceNum === 660
      || /2\s*meses/i.test(state.planLabel || '');
  }

  function getEffectiveBasePrice(cfg = getConfig()) {
    if (state.basePriceNum > 0) return state.basePriceNum;
    const slot = getSelectedSlot(cfg);
    if (isTwoMonthSummerPromo() && slot?.monthlyLimit) {
      if (isDiscountSeason()) {
        return slot.monthlyLimit === 12 ? 600 : (slot.monthlyLimit === 8 ? 500 : 320);
      }
      return slot.monthlyLimit === 12 ? 660 : (slot.monthlyLimit === 8 ? 540 : 320);
    }
    if (slot?.defaultMonthlyPrice) return slot.defaultMonthlyPrice;
    return 0;
  }

  function getDynamicPriceInfo() {
    const cfg = getConfig();
    if (state.isFreeTrial) return null;
    const extraInfo = getExtraClassesBreakdown(cfg);
    const effBase = getEffectiveBasePrice(cfg);

    if (extraInfo.limit && effBase > 0) {
      const total = effBase + extraInfo.extraCost;
      const extraDesc = extraInfo.totalExtras > 0
        ? ` + ${extraInfo.totalExtras} ${extraInfo.totalExtras === 1 ? 'clase adicional' : 'clases adicionales'} (S/ ${extraInfo.extraCost} · S/ 45 c/u, exclusiva del mes y no recuperable)`
        : '';
      return {
        total,
        detail: `Paquete contratado (${extraInfo.limit} ${extraInfo.limit === 1 ? 'clase' : 'clases'}/mes: S/ ${effBase})${extraDesc}`,
        tip: '',
        extraInfo,
      };
    }

    if (!cfg.dynamicSwimPricing || isTwoMonthSummerPromo()) return null;
    return calculateSwimGroupPrice(state.selectedDates.length);
  }

  function syncDynamicPriceState() {
    const dyn = getDynamicPriceInfo();
    if (!dyn) {
      const effBase = getEffectiveBasePrice();
      if (effBase > 0) {
        state.priceNum = effBase;
        state.priceText = state.basePriceText || `S/ ${effBase}`;
      }
      return;
    }
    state.priceNum = dyn.total;
    state.priceText = `S/ ${dyn.total}`;
  }

  function applyPlanOption(opt) {
    if (!opt) return;
    state.selectedPlanOptionId = opt.id;
    state.planLabel = opt.label;
    state.priceText = opt.priceText;
    state.priceNum = opt.priceNum;
    state.basePriceNum = opt.priceNum;
    state.basePriceText = opt.priceText;
    state.sku = opt.sku;
    state.showExtraNotice = false;
    if (opt.monthlyLimit && !state.allowExtraClasses) {
      trimDatesToMonthlyLimit(opt.monthlyLimit);
    }
  }

  function copyText(text, btn) {
    const fallback = () => {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch { /* ignore */ }
      ta.remove();
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(fallback);
    } else {
      fallback();
    }
    const prev = btn.textContent;
    btn.textContent = '¡Copiado!';
    setTimeout(() => { btn.textContent = prev; }, 1400);
  }

  function buildWhatsAppMessage() {
    const cfg = getConfig();
    const slot = getSelectedSlot(cfg);
    const daysText = formatGroupedSelectedDates(cfg);

    if (state.isFreeTrial) {
      return [
        `¡Hola! Quiero reservar mi CLASE GRATIS en ${cfg.name}.`,
        `• Nombres: ${state.fullName || 'Por indicar'}`,
        `• Edad: ${state.age || 'Por indicar'}`,
        `• Horario elegido: ${slot.label}`,
        `• Día de asistencia (sin feriados): ${daysText}`,
        `• Sede: Av. Talara 450, Jesús María`,
      ].join('\n');
    }

      const effCount = getEffectiveCyclesCount(cfg);
      const cyclesList = getAvailableCycles(cfg);
      const groupedLabel = cyclesList.map(c => c.monthLabel).join(' + ');
      const cycleSummary = effCount >= 2
        ? `Paquete agrupado ${effCount} meses: ${groupedLabel} (Enero inicia el 7; demás meses desde el 1)`
        : `${getSelectedCycle().label} (${getSelectedCycle().sublabel})`;
    const dyn = getDynamicPriceInfo();
    const extraInfo = getExtraClassesBreakdown(cfg);
    const effectivePriceText = dyn ? `S/ ${dyn.total}` : (state.priceText || cfg.defaultPrice);
    const lines = [
      `Hola 👋 Envío mi pre-reserva y baucher de abono:`,
      `• Programa: ${cfg.name}`,
      `• Plan / Costo total: ${state.planLabel || effectivePriceText} (${effectivePriceText})${dyn ? ` — ${dyn.detail}` : ''}`,
      extraInfo.totalExtras > 0
        ? `• Clases adicionales aceptadas: +${extraInfo.totalExtras} (${extraInfo.perMonth.map(m => `${m.monthLabel}: ${m.limit} + ${m.extras}`).join(', ')}) a S/ 45 c/u (exclusivas de ese mes, no recuperables)`
        : null,
      cfg.cashOnly ? `• Modalidad de pago: AL CONTADO (Promoción Natación Integral)` : null,
      `• Nombres completos: ${state.fullName || 'Por indicar'}`,
      `• Edad: ${state.age || 'Por indicar'}`,
      isSwimProgram(cfg) ? `• Nivel de Natación: ${state.swimLevel}` : null,
      `• Horario elegido: ${slot.label}`,
      `• Ciclo elegido: ${cycleSummary}`,
      `• Días que asistiré (${state.selectedDates.length}): ${daysText}`,
      isSwimProgram(cfg)
        ? `• Sede piscina: Colegio Teresa González de Fanning (Matrículas en Av. Talara 450, Jesús María)`
        : `• Sede: Av. Talara 450, Jesús María`,
      `• Normativa: Acepté los Términos y Condiciones (/terminos-y-condiciones)`,
      ``,
      `Adjunto mi baucher de abono (Yape/Plin 955 882 306 Luis Peláez o BBVA).`,
    ].filter(Boolean);
    return lines.join('\n');
  }

  function sendToWhatsApp(direct = false) {
    const cfg = getConfig();
    const message = direct
      ? `¡Hola! Quiero consultar sobre ${state.planLabel || cfg.name} (${state.priceText || cfg.defaultPrice}).`
      : buildWhatsAppMessage();
    const input = document.getElementById('custom-msg-input');
    if (input) input.value = message;
    if (typeof window.openWhatsApp === 'function') {
      window.openWhatsApp('955882306', {
        sku: state.sku || cfg.defaultSku,
        name: state.planLabel || cfg.name,
        price: state.priceNum || 0,
      });
    } else {
      window.open(`https://wa.me/51955882306?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    }
    closeWizard();
  }

  function renderStepBar(current) {
    if (current === 'choice' || current === 'personalized') return '';
    const steps = [
      { n: 1, label: '1. Horario' },
      { n: 2, label: '2. Ubicación' },
      { n: 3, label: state.isFreeTrial ? '3. Clase gratis' : '3. Pago' },
    ];
    return `<div class="${cls('stepBar')}">
      ${steps.map(s => {
        const variant = s.n === current ? 'stepPillActive' : (s.n < current ? 'stepPillDone' : 'stepPillIdle');
        return `<div class="${cls('stepPill', variant)}">${s.label}</div>`;
      }).join('')}
    </div>`;
  }

  function escapeAttrVal(v) {
    const s = String(v ?? '');
    return typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
      ? CSS.escape(s)
      : s.replace(/["\\]/g, '\\$&');
  }

  function getWizardFocusSelector(dialog) {
    const active = document.activeElement;
    if (!active || !dialog || !dialog.contains(active)) return null;
    if (active.id) return `#${escapeAttrVal(active.id)}`;
    const attrs = ['data-wiz-day', 'data-wiz-slot', 'data-wiz-cycle', 'data-wiz-plan-opt', 'data-wiz-action', 'data-wiz-copy', 'data-wiz-pers'];
    for (const attr of attrs) {
      const val = active.getAttribute(attr);
      if (val !== null) return `[${attr}="${escapeAttrVal(val)}"]`;
    }
    if (active.hasAttribute('data-wiz-close')) return '[data-wiz-close]';
    return null;
  }

  function render() {
    const dialog = document.getElementById('kallpa-wizard-dialog');
    if (!dialog) return;
    const focusSelector = getWizardFocusSelector(dialog);
    const cfg = getConfig();
    const slot = getSelectedSlot(cfg);
    syncDynamicPriceState();
    const dynPrice = getDynamicPriceInfo();
    const headerHtml = `
      <div class="${cls('header')}">
        <div>
          <span class="${cls('kicker')}">${escapeHtml(cfg.name)} • ${escapeHtml(state.priceText || cfg.defaultPrice)}</span>
          <h3 id="kallpa-wizard-title" class="${cls('title')}">${
            state.step === 'choice' ? '¿Cómo quieres continuar?' :
            state.step === 1 ? (state.isFreeTrial ? 'Elige el día de tu Clase Gratis' : 'Arma tu horario') :
            state.step === 2 ? 'Confirma la ubicación' :
            state.step === 3 ? (state.isFreeTrial ? 'Confirma tu Clase Gratis' : 'Pasos de Matrícula y Pago') :
            'Horarios personalizados 1:1 con profesor'
          }</h3>
        </div>
        <button type="button" class="${cls('closeBtn')}" data-wiz-close aria-label="Cerrar asistente">&times;</button>
      </div>
      ${renderStepBar(state.step)}
    `;

    let body = '';

    if (state.step === 'choice') {
      const trialBanner = cfg.allowFreeTrial ? `
        <div class="${cls('noticeBox')}">
          <strong>¿No estás decidido?</strong> Puedes reservar tu <strong>CLASE GRATIS</strong> eligiendo el día que puedas asistir (no abrimos feriados).
        </div>
        <button type="button" class="${cls('choiceCard', 'choiceCardTrial')}" data-wiz-action="start-trial">
          <strong style="font-size:1rem;color:#fde047;">Reservar mi Clase Gratis ya</strong>
          <span style="font-size:0.82rem;color:#f8fafc;">Elige tu día disponible en el calendario y confirma por WhatsApp.</span>
        </button>
      ` : '';

      const cashBanner = cfg.cashOnly ? `
        <div class="${cls('noticeBox')}">
          <strong>Promoción combinada (Natación + Gimnasio):</strong> Esta promoción se paga <strong>SÍ O SÍ al contado</strong>. Elige tus días de natación y completa el abono.
        </div>
      ` : '';

      body = `
        ${cashBanner}
        ${trialBanner}
        <div class="${cls('choiceGrid')}">
          <button type="button" class="${cls('choiceCard', 'choiceCardIdle')}" data-wiz-action="start-wizard">
            <strong style="font-size:1rem;color:#00d2ff;">Armar tu horario</strong>
            <span style="font-size:0.82rem;color:#9fb0c7;">Elige tus días en calendario, revisa la sede en Google Maps y los pasos de matrícula.</span>
          </button>
          <button type="button" class="${cls('choiceCard', 'choiceCardIdle')}" data-wiz-action="direct-wa">
            <strong style="font-size:1rem;color:#25d366;">Consultar directo por WhatsApp</strong>
            <span style="font-size:0.82rem;color:#9fb0c7;">Habla ahora mismo con un asesor al 955 882 306.</span>
          </button>
        </div>
      `;
    } else if (state.step === 1) {
      const days = buildUpcomingDays(slot.days, state.isFreeTrial);
      const availableCycles = getAvailableCycles(cfg);
      const activeCycle = getSelectedCycle();
      const effCyclesCount = getEffectiveCyclesCount(cfg);
      const isGroupedMulti = effCyclesCount >= 2;
      const isGrouped3m = effCyclesCount === 3;
      const groupedMonthsTitle = availableCycles.map(c => c.monthLabel).join(' + ');
      const hasPlanOptions = Array.isArray(cfg.planOptions) && cfg.planOptions.length > 0;
      const stepOffset = hasPlanOptions ? 1 : 0;
      const monthlyLimit = getMonthlyClassLimit(cfg);
      const hasAnySelected = state.selectedDates.length > 0;
      const quickSelectLabel = monthlyLimit
        ? (isGroupedMulti && state.selectedCycleId === 'all'
          ? `✓ Marcar mis ${monthlyLimit} clases por mes`
          : `✓ Marcar mis ${monthlyLimit} clases del mes`)
        : '✓ Seleccionar todo el ciclo';
      const renderDayChips = (dayList) => `
        <div class="${cls('calendarGrid')}">
          ${dayList.map(d => {
            const selected = state.selectedDates.includes(d.key);
            const isHoliday = !!d.holidayName;
            const monthPrefix = d.key.slice(0, 7);
            const countInMonth = state.selectedDates.filter(k => k.startsWith(monthPrefix)).length;
            const lockedByQuota = !selected && !isHoliday && !state.isFreeTrial && Boolean(monthlyLimit) && !state.allowExtraClasses && countInMonth >= monthlyLimit;
            const disabled = isHoliday || lockedByQuota;
            const chipVariant = isHoliday
              ? 'dayChipHoliday'
              : (selected ? 'dayChipSelected' : (lockedByQuota ? 'dayChipIdle' : (d.isCycleStart ? 'dayChipStart' : 'dayChipIdle')));
            return `
              <button type="button" class="${cls('dayChip', chipVariant)}"
                style="${lockedByQuota ? 'opacity:0.42;cursor:not-allowed;' : ''}"
                data-wiz-day="${d.key}" aria-pressed="${selected ? 'true' : 'false'}" ${disabled ? `disabled title="${isHoliday ? 'Feriado — Cerrado' : 'Cupo completo del paquete contratado'}"` : ''}>
                <span style="font-size:0.82rem;opacity:0.92;">${d.dayName}</span>
                <span style="font-size:1.12rem;font-weight:900;line-height:1.1;">${d.dayNum} ${d.monthName}</span>
                <span style="font-size:0.74rem;font-weight:900;letter-spacing:0.02em;margin-top:2px;white-space:nowrap;${selected ? 'color:#00f0ff;' : (d.isCycleStart && !lockedByQuota ? 'color:#fde047;' : 'color:#cbd5e1;')}">${
                  isHoliday ? 'FERIADO' : (selected ? '✓ Elegido' : (lockedByQuota ? 'Cupo lleno' : (d.isCycleStart ? `INICIO DÍA ${d.dayNum}` : 'Tocar')))
                }</span>
              </button>
            `;
          }).join('')}
        </div>
      `;
      body = `
        ${cfg.cashOnly ? `<div class="${cls('noticeBox')}"><strong>Pago al contado:</strong> La promoción Natación Integral agrupa <strong>3 meses (${escapeHtml(groupedMonthsTitle)})</strong>. ${escapeHtml(getTodayBannerText())}.</div>` : ''}
        ${!cfg.cashOnly && effCyclesCount === 2 && !state.isFreeTrial ? `<div class="${cls('noticeBox')}"><strong>Promoción Verano 2 meses:</strong> Agrupa <strong>2 meses consecutivos (${escapeHtml(groupedMonthsTitle)})</strong>. ${escapeHtml(getTodayBannerText())}.</div>` : ''}
        ${hasPlanOptions ? `
          <div style="display:flex;flex-direction:column;gap:8px;">
            <strong style="font-size:0.98rem;">1. Elige tu opción de paquete${isGrouped3m ? ' (3 meses)' : ''}:</strong>
            <div class="${cls('cycleRow')}">
              ${cfg.planOptions.map(opt => {
                const active = opt.id === state.selectedPlanOptionId;
                return `
                  <button type="button" class="${cls('slotCard', active ? 'slotCardSelected' : 'slotCardIdle')}" data-wiz-plan-opt="${opt.id}" aria-pressed="${active ? 'true' : 'false'}">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;">
                      <span style="font-size:0.8rem;font-weight:900;text-transform:uppercase;color:${opt.badge === 'Más Popular' ? '#ffc700' : '#00d2ff'};">${escapeHtml(opt.badge)}</span>
                      <span style="font-size:0.8rem;font-weight:900;padding:3px 9px;border-radius:999px;white-space:nowrap;${active ? 'background:#00f0ff;color:#04121d;box-shadow:0 0 10px rgba(0,240,255,0.55);' : 'background:rgba(255,255,255,0.10);color:#cbd5e1;'}">${active ? '✓ Elegido' : 'Elegir'}</span>
                    </div>
                    <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;width:100%;">
                      <strong style="font-size:0.96rem;">${escapeHtml(opt.shortTitle)}</strong>
                      <span style="font-size:1.15rem;font-weight:900;color:#ffc700;white-space:nowrap;">${escapeHtml(opt.priceText)}</span>
                    </div>
                    <span style="font-size:0.84rem;color:#cbd5e1;line-height:1.4;">${escapeHtml(opt.details)}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}
        ${!state.isFreeTrial ? `
          <div style="display:flex;flex-direction:column;gap:8px;">
            <strong style="font-size:0.98rem;">${1 + stepOffset}. ${isGroupedMulti ? `Ciclos agrupados (${effCyclesCount} meses): ${escapeHtml(groupedMonthsTitle)}` : 'Elige tu ciclo mensual'} <span style="color:#cbd5e1;font-weight:500;">(${escapeHtml(getTodayBannerText())} · Enero inicia el 7; demás meses desde el 1)</span>:</strong>
            <div class="${cls('cycleRow')}">
              ${isGroupedMulti ? `
                <button type="button" class="${cls('cyclePill', state.selectedCycleId === 'all' ? 'cyclePillSelected' : 'cyclePillIdle')}" data-wiz-cycle="all" aria-pressed="${state.selectedCycleId === 'all' ? 'true' : 'false'}">
                  <strong>Ver ${effCyclesCount} meses juntos${state.selectedCycleId === 'all' ? ' ✓' : ''}</strong>
                  <span style="font-size:0.82rem;font-weight:600;color:${state.selectedCycleId === 'all' ? '#a5f3fc' : '#cbd5e1'};">${escapeHtml(groupedMonthsTitle)}</span>
                </button>
              ` : ''}
              ${availableCycles.map(c => {
                const active = state.selectedCycleId === c.id;
                const monthPrefix = `${c.year}-${String(c.monthIndex + 1).padStart(2, '0')}-`;
                const countInCycle = state.selectedDates.filter(k => k.startsWith(monthPrefix)).length;
                return `
                  <button type="button" class="${cls('cyclePill', active ? 'cyclePillSelected' : 'cyclePillIdle')}" data-wiz-cycle="${c.id}" aria-pressed="${active ? 'true' : 'false'}">
                    <strong>${escapeHtml(c.label)}${active ? ' ✓' : ''}</strong>
                    <span style="font-size:0.82rem;font-weight:600;color:${active ? '#a5f3fc' : '#cbd5e1'};">${escapeHtml(c.statusLabel)}${countInCycle ? ` · ${countInCycle} d.` : ''}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}
        <div style="display:flex;flex-direction:column;gap:8px;">
          <strong style="font-size:0.98rem;">${state.isFreeTrial ? '1' : String(2 + stepOffset)}. Toca tu turno preferido${cfg.autoSelectSlotDays ? ' <span style="color:#a5f3fc;font-weight:500;">(marca automáticamente tus días)</span>' : ''}:</strong>
          ${cfg.slots.map(s => {
            const isSelected = s.id === slot.id;
            return `
            <button type="button" class="${cls('slotCard', isSelected ? 'slotCardSelected' : 'slotCardIdle')}" data-wiz-slot="${s.id}" aria-pressed="${isSelected ? 'true' : 'false'}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;flex-wrap:wrap;">
                <span style="font-weight:800;font-size:0.96rem;">${escapeHtml(s.label)}</span>
                <span style="font-size:0.8rem;font-weight:900;letter-spacing:0.02em;padding:4px 10px;border-radius:999px;white-space:nowrap;${isSelected ? 'background:#00f0ff;color:#04121d;box-shadow:0 0 12px rgba(0,240,255,0.6);' : 'background:rgba(255,255,255,0.10);color:#cbd5e1;'}">${isSelected ? '✓ Elegido' : 'Tocar para elegir'}</span>
              </div>
              <span style="font-size:0.86rem;color:#cbd5e1;">${escapeHtml(s.note)}</span>
            </button>`;
          }).join('')}
        </div>
        <div id="wiz-calendar-section" style="display:flex;flex-direction:column;gap:10px;">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
            <strong style="font-size:0.98rem;">${state.isFreeTrial ? '2' : String(3 + stepOffset)}. ${cfg.autoSelectSlotDays ? 'Días marcados según tu turno' : `Marca ${state.isFreeTrial ? 'el día de tu clase gratis' : 'los días que asistirás'}`} <span style="color:#fde047;font-weight:700;">(${monthlyLimit && !state.isFreeTrial ? `paquete: ${monthlyLimit} clases/mes · ` : ''}obligatorio)</span>:</strong>
            ${!state.isFreeTrial ? `
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" class="${cls('copyBtn')}" data-wiz-action="select-package-days" style="min-height:44px;padding:8px 14px;font-size:0.85rem;">
                  ${escapeHtml(quickSelectLabel)}
                </button>
                ${hasAnySelected ? `
                  <button type="button" class="${cls('copyBtn')}" data-wiz-action="clear-days" style="min-height:44px;padding:8px 14px;font-size:0.85rem;border-color:rgba(255,255,255,0.28);color:#e2e8f0;background:rgba(255,255,255,0.08);">
                    Quitar selección
                  </button>
                ` : ''}
              </div>
            ` : ''}
          </div>
          ${isSwimProgram(cfg) && monthlyLimit && !state.isFreeTrial ? (
            state.allowExtraClasses ? `
              <div id="wiz-extra-active" class="${cls('noticeBox')}" style="border-width:2px;border-color:#00f0ff;background:rgba(0,240,255,0.12);color:#e0f2fe;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">
                <div style="display:flex;flex-direction:column;gap:4px;">
                  <strong style="color:#00f0ff;font-size:0.96rem;">✓ Clases adicionales habilitadas (+S/ 45 por clase adicional)</strong>
                  <span style="font-size:0.88rem;color:#e2e8f0;">Puedes marcar días por encima de tus ${monthlyLimit} ${monthlyLimit === 1 ? 'clase contratada' : 'clases contratadas'}/mes. Cada clase adicional cuesta <strong>S/ 45</strong>, es exclusiva de ese mes y <strong>no es recuperable</strong>.</span>
                </div>
                <button type="button" class="${cls('secondaryBtn')}" data-wiz-action="disable-extra-classes" style="min-height:44px;padding:8px 14px;font-size:0.85rem;border-color:#fde047;color:#fde047;">
                  Desactivar adicionales (dejar solo ${monthlyLimit}/mes)
                </button>
              </div>
            ` : (state.showExtraNotice ? `
              <div id="wiz-extra-notice" class="${cls('noticeBox')}" role="alertdialog" aria-live="assertive" style="border-width:2px;border-color:#ffc700;background:rgba(255,199,0,0.15);display:flex;flex-direction:column;gap:10px;box-shadow:0 0 20px rgba(255,199,0,0.25);">
                <strong style="font-size:1rem;color:#fde047;">Notificación: Clases Adicionales (+S/ 45 c/u)</strong>
                <p style="margin:0;color:#ffffff;font-size:0.94rem;line-height:1.45;">
                  Tu paquete contratado permite marcar hasta <strong>${monthlyLimit} ${monthlyLimit === 1 ? 'clase' : 'clases'} por mes</strong>. Si habilitas clases adicionales:
                </p>
                <p style="margin:0;color:#fef08a;font-size:0.9rem;line-height:1.45;">
                  • Se cobrará <strong>S/ 45 por cada clase adicional</strong> que agregues sobre tu paquete.<br>
                  • Cada clase adicional es <strong>exclusiva para ese ciclo mensual y NO se podrá recuperar</strong>.
                </p>
                <div style="display:flex;flex-wrap:wrap;gap:10px;">
                  <button type="button" class="${cls('primaryBtn')}" data-wiz-action="enable-extra-classes" style="min-height:44px;padding:10px 16px;font-size:0.9rem;">
                    ✓ Entendido, habilitar clases adicionales (+S/ 45 c/u)
                  </button>
                  <button type="button" class="${cls('secondaryBtn')}" data-wiz-action="cancel-extra-notice" style="min-height:44px;padding:10px 16px;font-size:0.9rem;">
                    No, mantener solo mi paquete (${monthlyLimit}/mes)
                  </button>
                </div>
              </div>
            ` : `
              <div style="display:flex;justify-content:flex-end;">
                <button type="button" id="wiz-toggle-extra-btn" class="${cls('copyBtn')}" data-wiz-action="open-extra-notice" style="min-height:44px;padding:8px 14px;font-size:0.88rem;border-color:#ffc700;color:#fde047;background:rgba(255,199,0,0.10);">
                  + ¿Deseas clases adicionales? (+S/ 45 c/u)
                </button>
              </div>
            `)
          ) : ''}
          <div style="font-size:0.88rem;color:#a5f3fc;font-weight:700;padding:10px 12px;border-radius:10px;background:rgba(0,240,255,0.08);border:1px solid rgba(0,240,255,0.28);">
            ${(() => {
              const isAll = isGroupedMulti && state.selectedCycleId === 'all';
              const activePrefix = `${activeCycle.year}-${String(activeCycle.monthIndex + 1).padStart(2, '0')}-`;
              const activeMonthCount = state.selectedDates.filter(k => k.startsWith(activePrefix)).length;
              const cycleText = !state.isFreeTrial
                ? `${isAll ? `Paquete ${effCyclesCount} meses (${escapeHtml(groupedMonthsTitle)})` : `${escapeHtml(activeCycle.label)} (${escapeHtml(activeCycle.sublabel)})`} · `
                : '';
              let countText = 'Aún no marcas ningún día';
              if (state.selectedDates.length) {
                if (isGroupedMulti && !isAll) {
                  countText = `${activeMonthCount} en ${escapeHtml(activeCycle.monthLabel)} (${state.selectedDates.length} en total)`;
                } else {
                  countText = `${state.selectedDates.length} ${state.selectedDates.length === 1 ? 'día marcado' : 'días marcados'}${monthlyLimit && !isGroupedMulti ? ` (paquete: ${monthlyLimit}/mes)` : ''}`;
                }
              }
              return `${cycleText}Turno: ${escapeHtml(slot.label)} · <strong>${countText}</strong>`;
            })()}
          </div>
          ${isGroupedMulti && state.selectedCycleId === 'all' ? availableCycles.map(c => {
            const monthDays = buildDaysForCycle(c, slot.days);
            const prefix = `${c.year}-${String(c.monthIndex + 1).padStart(2, '0')}-`;
            const countInMonth = state.selectedDates.filter(k => k.startsWith(prefix)).length;
            const extrasInMonth = monthlyLimit ? Math.max(0, countInMonth - monthlyLimit) : 0;
            const quotaLabel = monthlyLimit
              ? (extrasInMonth > 0
                ? `${monthlyLimit} + ${extrasInMonth} adic. (${countInMonth} clases · +S/ ${extrasInMonth * 45})`
                : `${countInMonth} / ${monthlyLimit} clases del paquete`)
              : `${countInMonth} d.`;
            return `
              <div style="display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:12px;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.12);">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                  <strong style="font-size:0.92rem;color:#f8fafc;">${escapeHtml(c.label)} · <span style="color:#00f0ff;">${escapeHtml(c.statusLabel)}</span></strong>
                  <span style="font-size:0.84rem;color:${extrasInMonth > 0 ? '#fde047' : '#cbd5e1'};"><strong>${escapeHtml(quotaLabel)}</strong></span>
                </div>
                ${renderDayChips(monthDays)}
              </div>
            `;
          }).join('') : renderDayChips(days)}
          ${dynPrice ? `
            <div id="wiz-dynamic-price" class="${cls('infoBox')}" style="border-color:rgba(255,199,0,0.45);background:rgba(255,199,0,0.08);display:flex;flex-direction:column;gap:4px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                <strong style="font-size:0.96rem;color:#f8fafc;">Costo estimado (${state.selectedDates.length} ${state.selectedDates.length === 1 ? 'clase' : 'clases'}):</strong>
                <span style="font-size:1.25rem;font-weight:900;color:#ffc700;">S/ ${dynPrice.total}</span>
              </div>
              <span style="font-size:0.86rem;color:#e2e8f0;">${escapeHtml(dynPrice.detail)}</span>
              ${dynPrice.tip ? `<span style="font-size:0.84rem;color:#00f0ff;font-weight:700;">${escapeHtml(dynPrice.tip)}</span>` : ''}
            </div>
          ` : (cfg.dynamicSwimPricing && !state.isFreeTrial && !isTwoMonthSummerPromo() ? `
            <div class="${cls('infoBox')}" style="font-size:0.86rem;color:#cbd5e1;padding:12px;">
              <strong>Tarifario:</strong> 4 clases <strong>S/ 160</strong> • 8 clases <strong>S/ 270</strong> • 12 clases <strong>S/ 330</strong> • Clase adicional o paquete personalizado: <strong>S/ 45 c/u</strong>.
            </div>
          ` : '')}
          ${state.step1Error ? `<div id="wiz-step1-error" class="${cls('errorBox')}" role="alert">${escapeHtml(state.step1Error)}</div>` : ''}
        </div>
        <button type="button" class="${cls('linkBtn')}" data-wiz-action="open-personalized">
          ¿Aún no te decides por estos horarios? Ver horarios personalizados 1:1 con profesor
        </button>
        <div class="${cls('footerRow')}">
          <button type="button" class="${cls('secondaryBtn')}" data-wiz-action="back-choice">← Atrás</button>
          <button type="button" class="${cls('primaryBtn')}" data-wiz-action="go-step2">Siguiente: Ver ubicación →</button>
        </div>
      `;
    } else if (state.step === 2) {
      const swim = isSwimProgram(cfg);
      const mapSrc = swim ? MAP_SWIM_EMBED : MAP_GYM_EMBED;
      const mapsLink = swim
        ? 'https://maps.google.com/?q=Colegio+Teresa+Gonzalez+de+Fanning+Jesus+Maria'
        : 'https://maps.google.com/?q=Av.+Talara+450+Jesus+Maria';
      body = `
        <div class="${cls('infoBox')}">
          ${swim
            ? `<p style="margin:0 0 8px;"><strong>Las matrículas se realizan en Av. Talara 450, Jesús María</strong>, pero la <strong>sede de la piscina</strong> es en el <strong>Colegio Teresa González de Fanning, Jesús María</strong>.</p>`
            : `<p style="margin:0 0 8px;"><strong>Sede:</strong> Av. Talara 450, Jesús María, Lima.</p>`
          }
          <a href="${mapsLink}" target="_blank" rel="noopener noreferrer" style="color:#00d2ff;font-size:0.82rem;font-weight:700;">Abrir en Google Maps ↗</a>
        </div>
        <div style="border-radius:12px;overflow:hidden;border:1px solid rgba(255,255,255,0.14);background:#0b1220;">
          <iframe title="Ubicación sede Kallpa y Búnker" src="${mapSrc}" style="width:100%;height:240px;border:0;display:block;" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <strong style="font-size:0.95rem;text-align:center;">¿Te queda cerca esta ubicación?</strong>
          <div class="${cls('choiceGrid')}">
            <button type="button" class="${cls('primaryBtn')}" data-wiz-action="loc-yes">Sí, continuar →</button>
            <button type="button" class="${cls('secondaryBtn')}" data-wiz-action="loc-no">No, ver horarios personalizados 1:1</button>
          </div>
        </div>
        <div class="${cls('footerRow')}">
          <button type="button" class="${cls('secondaryBtn')}" data-wiz-action="back-step1">← Cambiar horario</button>
        </div>
      `;
    } else if (state.step === 'personalized') {
      const swim = isSwimProgram(cfg);
      const opts = swim ? SWIM_PERSONALIZED_OPTIONS : GYM_PERSONALIZED_OPTIONS;
      body = `
        <div class="${cls('infoBox')}">
          <strong>${swim ? 'Natación Personalizada 1:1 con Profesor' : 'GymBox Personalizado 1:1 con Coach'}</strong>
          <p style="margin:4px 0 0;color:#9fb0c7;">Si los horarios grupales no se ajustan a tu rutina, elige un paquete personalizado:</p>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${opts.map(o => `
            <button type="button" class="${cls('choiceCard', 'choiceCardIdle')}" data-wiz-pers="${o.id}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <strong style="font-size:0.92rem;">${escapeHtml(o.label)}</strong>
                <span style="color:#ffc700;font-weight:900;font-size:1.05rem;white-space:nowrap;">${escapeHtml(o.price)}</span>
              </div>
              <span style="font-size:0.78rem;color:#9fb0c7;">${escapeHtml(o.schedule)}</span>
            </button>
          `).join('')}
        </div>
        <div class="${cls('footerRow')}">
          <button type="button" class="${cls('secondaryBtn')}" data-wiz-action="back-from-pers">← Volver</button>
          <button type="button" class="${cls('secondaryBtn')}" data-wiz-action="direct-wa">Consultar por WhatsApp</button>
        </div>
      `;
    } else if (state.step === 3) {
      const swim = isSwimProgram(cfg);
      const daysSummary = formatGroupedSelectedDates(cfg);
      const cyclesList = getAvailableCycles(cfg);
      const groupedLabel = cyclesList.map(c => c.monthLabel).join(' + ');
      const effCyclesCount = getEffectiveCyclesCount(cfg);

      body = `
        <div class="${cls('infoBox')}" style="display:flex;flex-direction:column;gap:6px;">
          <strong>Resumen de tu pre-reserva:</strong>
          <span>• <strong>Plan / Costo:</strong> ${escapeHtml(state.planLabel || cfg.name)} — <strong style="color:#ffc700;">${escapeHtml(state.priceText || cfg.defaultPrice)}</strong>${dynPrice ? ` (${escapeHtml(dynPrice.detail)})` : ''}${cfg.cashOnly ? ' (AL CONTADO)' : ''}</span>
          <span>• <strong>Horario:</strong> ${escapeHtml(slot.label)}</span>
          ${!state.isFreeTrial ? `<span>• <strong>Ciclo:</strong> ${effCyclesCount >= 2 ? `Paquete agrupado ${effCyclesCount} meses: ${escapeHtml(groupedLabel)} (Enero inicia el 7; demás meses desde el 1)` : `${escapeHtml(getSelectedCycle().label)} (${escapeHtml(getSelectedCycle().sublabel)})`}</span>` : ''}
          <span>• <strong>Días seleccionados:</strong> ${escapeHtml(daysSummary)}</span>
        </div>

        <div style="display:grid;grid-template-columns:1fr;gap:10px;">
          <label style="display:flex;flex-direction:column;gap:6px;font-size:0.9rem;font-weight:700;">
            1. Nombres completos
            <input type="text" id="wiz-fullname" class="${cls('field')}" placeholder="Ej. María Pérez López" value="${escapeHtml(state.fullName)}">
          </label>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;">
            <label style="display:flex;flex-direction:column;gap:6px;font-size:0.9rem;font-weight:700;">
              Edad
              <input type="number" id="wiz-age" min="4" max="99" class="${cls('field')}" placeholder="Ej. 28" value="${escapeHtml(state.age)}">
            </label>
            ${swim ? `
              <label style="display:flex;flex-direction:column;gap:6px;font-size:0.9rem;font-weight:700;">
                2. Nivel de Natación
                <select id="wiz-level" class="${cls('field')}">
                  <option value="Principiante (desde cero)" ${state.swimLevel === 'Principiante (desde cero)' ? 'selected' : ''}>Principiante (desde cero)</option>
                  <option value="Intermedio" ${state.swimLevel === 'Intermedio' ? 'selected' : ''}>Intermedio</option>
                  <option value="Avanzado / Competencia" ${state.swimLevel === 'Avanzado / Competencia' ? 'selected' : ''}>Avanzado / Competencia</option>
                </select>
              </label>
            ` : ''}
          </div>
        </div>

        ${state.isFreeTrial ? `
          <div class="${cls('noticeBox')}">
            Tu clase gratuita no requiere pago previo. Al presionar el botón, enviaremos tus datos y el día elegido por WhatsApp para confirmarte el cupo.
          </div>
        ` : `
          <div class="${cls('infoBox')}" style="display:flex;flex-direction:column;gap:8px;border-color:rgba(255,199,0,0.4);">
            <p style="margin:0;font-weight:800;color:#ffc700;font-size:0.96rem;">Hola 👋 Para Matrículas seguir los siguientes pasos:</p>
            <ol style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:8px;font-size:0.88rem;">
              <li>Enviar Nombres completos y edad</li>
              <li>Indicar Nivel y horarios elegidos (solo para curso de Natación)</li>
              <li>Enviar Baucher de Abono</li>
              <li>
                Yape o Plinear al <strong>955882306</strong> a nombre de <strong>Luis Peláez</strong>
                <button type="button" class="${cls('copyBtn')}" data-wiz-copy="955882306" style="margin-left:6px;">Copiar</button>
              </li>
              <li>
                <strong>BBVA</strong> CCI <strong>01116600020073587466</strong>
                <button type="button" class="${cls('copyBtn')}" data-wiz-copy="01116600020073587466" style="margin-left:6px;">Copiar CCI</button>
                <br>Cta <strong>001101660200735874</strong>
                <button type="button" class="${cls('copyBtn')}" data-wiz-copy="001101660200735874" style="margin-left:6px;">Copiar Cta</button>
              </li>
            </ol>
          </div>

          <div id="wiz-terms-box" class="${cls('infoBox')}" style="display:flex;flex-direction:column;gap:10px;border-width:2px;border-color:${state.acceptedTerms ? '#00f0ff' : 'rgba(255,255,255,0.24)'};background:${state.acceptedTerms ? 'rgba(0,240,255,0.10)' : 'rgba(14,20,32,0.85)'};">
            <label for="wiz-accept-terms" style="display:flex;align-items:flex-start;gap:12px;cursor:pointer;font-size:0.94rem;font-weight:800;color:#ffffff;line-height:1.45;">
              <input type="checkbox" id="wiz-accept-terms" ${state.acceptedTerms ? 'checked' : ''} style="width:24px;height:24px;margin-top:2px;accent-color:#00f0ff;flex-shrink:0;cursor:pointer;">
              <span>Acepto nuestros <strong>Términos y Condiciones (Normativa de Matrícula)</strong> <span style="color:#fde047;">(obligatorio)</span> ${state.acceptedTerms ? '<span style="color:#00f0ff;">· ✓ ACEPTADO</span>' : ''}</span>
            </label>
            <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;padding-left:36px;font-size:0.86rem;">
              <a href="/terminos-y-condiciones" target="_blank" rel="noopener noreferrer" style="color:#00f0ff;font-weight:800;text-decoration:underline;min-height:44px;display:inline-flex;align-items:center;">
                Abrir Términos y Condiciones en /terminos-y-condiciones ↗
              </a>
            </div>
            <details style="padding-left:36px;font-size:0.86rem;color:#cbd5e1;">
              <summary style="cursor:pointer;font-weight:700;color:#fde047;min-height:44px;display:flex;align-items:center;">Leer los 8 puntos de la Normativa aquí mismo</summary>
              <ol style="margin:8px 0 0;padding-left:18px;display:flex;flex-direction:column;gap:6px;line-height:1.5;">
                <li>Una vez generada la matrícula no hay devolución de dinero.</li>
                <li>Es responsabilidad del alumno asistir, cuidar su salud e implementos personales.</li>
                <li>Previa presentación de descanso médico se brindará como máximo 3 clases de recuperación. Para Damas en periodo menstrual UN día.</li>
                <li>Las clases son para ser tomadas dentro del mes o acuerdos previamente tomados.</li>
                <li>El uso de Lentes y Gorra de natación es obligatorio.</li>
                <li>Es prioritaria la puntualidad.</li>
                <li>Solo brindaremos recuperación si se cuenta con aforo, de lo contrario no sería posible.</li>
                <li>Tener presente que con sus abonos se reserva su cupo, y se cancela de manera anticipada el alquiler de piscina y se proyecta el pago de Instructores.</li>
              </ol>
            </details>
            ${state.step3Error ? `<div id="wiz-step3-error" class="${cls('errorBox')}" role="alert">${escapeHtml(state.step3Error)}</div>` : ''}
          </div>
        `}

        <div class="${cls('footerRow')}">
          <button type="button" class="${cls('secondaryBtn')}" data-wiz-action="back-step2">← Atrás</button>
          <button type="button" class="${cls('primaryBtn')}" data-wiz-action="submit-wa">
            <i class="fa-brands fa-whatsapp" aria-hidden="true"></i>
            ${state.isFreeTrial ? 'Confirmar mi Clase Gratis por WhatsApp' : 'Enviar Baucher de Abono por WhatsApp'}
          </button>
        </div>
      `;
    }

    dialog.innerHTML = headerHtml + body;
    bindEvents(dialog);
    if (focusSelector) {
      const target = dialog.querySelector(focusSelector);
      if (target && !target.disabled) {
        target.focus({ preventScroll: true });
      }
    }
  }

  function syncInputs() {
    const fn = document.getElementById('wiz-fullname');
    const age = document.getElementById('wiz-age');
    const lvl = document.getElementById('wiz-level');
    if (fn) state.fullName = fn.value.trim();
    if (age) state.age = age.value.trim();
    if (lvl) state.swimLevel = lvl.value;
  }

  function bindEvents(dialog) {
    dialog.querySelector('[data-wiz-close]')?.addEventListener('click', closeWizard);

    dialog.querySelector('#wiz-accept-terms')?.addEventListener('change', e => {
      syncInputs();
      state.acceptedTerms = Boolean(e.target.checked);
      if (state.acceptedTerms) state.step3Error = '';
      render();
    });

    dialog.querySelectorAll('[data-wiz-copy]').forEach(btn => {
      btn.addEventListener('click', () => copyText(btn.dataset.wizCopy, btn));
    });

    dialog.querySelectorAll('[data-wiz-plan-opt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cfg = getConfig();
        const opt = cfg.planOptions?.find(o => o.id === btn.dataset.wizPlanOpt);
        applyPlanOption(opt);
        render();
      });
    });

    dialog.querySelectorAll('[data-wiz-cycle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cfg = getConfig();
        state.selectedCycleId = btn.dataset.wizCycle;
        state.showExtraNotice = false;
        if (cfg.autoSelectSlotDays) {
          applyAutoSelectForCurrentSlot();
        } else if (getEffectiveCyclesCount(cfg) < 2) {
          state.selectedDates = [];
        }
        state.step1Error = '';
        render();
      });
    });

    dialog.querySelectorAll('[data-wiz-slot]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cfg = getConfig();
        state.selectedSlotId = btn.dataset.wizSlot;
        const slot = getSelectedSlot(cfg);
        if (!Array.isArray(cfg.planOptions) && slot?.defaultMonthlyPrice) {
          const twoMonth = isTwoMonthSummerPromo();
          const isTwelve = slot.monthlyLimit === 12;
          if (twoMonth) {
            state.basePriceNum = isTwelve ? 600 : 500;
            state.basePriceText = `S/ ${state.basePriceNum}`;
          } else {
            state.basePriceNum = slot.defaultMonthlyPrice;
            state.basePriceText = `S/ ${slot.defaultMonthlyPrice}`;
          }
          const suffix = `${isTwelve ? 12 : 8}${twoMonth ? 'B' : 'M'}`;
          if (/-(4|8|12)[MB]$/i.test(state.sku || '')) {
            state.sku = state.sku.replace(/-(4|8|12)[MB]$/i, `-${suffix}`);
          } else if (state.programId === 'veranoNinos') {
            state.sku = `KALLPA-NAT-NINO-${suffix}`;
          } else if (state.programId === 'veranoAdultos') {
            state.sku = `KALLPA-NAT-ADUL-${suffix}`;
          }
          const classesText = isTwelve ? '12 CLASES/MES' : '8 CLASES/MES';
          const termText = twoMonth ? 'X 2 MESES' : 'MENSUAL';
          state.planLabel = `${cfg.name} (${classesText} · ${termText} x ${state.basePriceText})`;
        }
        state.showExtraNotice = false;
        if (cfg.autoSelectSlotDays) {
          applyAutoSelectForCurrentSlot();
        } else {
          state.selectedDates = state.selectedDates.filter(k => {
            const [y, m, d] = k.split('-').map(Number);
            const dow = new Date(y, m - 1, d, 12).getDay();
            return !slot.days?.length || slot.days.includes(dow);
          });
        }
        if (slot?.monthlyLimit && !state.allowExtraClasses) {
          trimDatesToMonthlyLimit(slot.monthlyLimit);
        }
        state.step1Error = '';
        render();
      });
    });

    dialog.querySelectorAll('[data-wiz-day]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        const key = btn.dataset.wizDay;
        state.step1Error = '';
        if (state.isFreeTrial) {
          state.selectedDates = [key];
        } else {
          const idx = state.selectedDates.indexOf(key);
          if (idx >= 0) {
            state.selectedDates.splice(idx, 1);
          } else {
            const cfg = getConfig();
            const limit = getMonthlyClassLimit(cfg);
            const monthPrefix = key.slice(0, 7);
            const countInMonth = state.selectedDates.filter(k => k.startsWith(monthPrefix)).length;
            if (limit && !state.allowExtraClasses && countInMonth >= limit) {
              return;
            }
            const maxDays = getEffectiveCyclesCount(cfg) * 31;
            if (state.selectedDates.length < maxDays) state.selectedDates.push(key);
          }
        }
        render();
      });
    });

    dialog.querySelectorAll('[data-wiz-pers]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cfg = getConfig();
        const opts = isSwimProgram(cfg) ? SWIM_PERSONALIZED_OPTIONS : GYM_PERSONALIZED_OPTIONS;
        const chosen = opts.find(o => o.id === btn.dataset.wizPers);
        if (!chosen) return;
        state.planLabel = chosen.label;
        state.priceText = chosen.price;
        state.priceNum = chosen.priceNum;
        state.sku = chosen.sku;
        state.isFreeTrial = false;
        state.step = 3;
        render();
      });
    });

    dialog.querySelectorAll('[data-wiz-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        syncInputs();
        const act = btn.dataset.wizAction;
        if (act === 'start-wizard') {
          state.isFreeTrial = false;
          state.step = 1;
          applyAutoSelectForCurrentSlot();
          render();
        } else if (act === 'start-trial') {
          state.isFreeTrial = true;
          state.step = 1;
          render();
        } else if (act === 'direct-wa') {
          sendToWhatsApp(true);
        } else if (act === 'open-extra-notice') {
          state.showExtraNotice = true;
          render();
          document.getElementById('wiz-extra-notice')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else if (act === 'cancel-extra-notice') {
          state.showExtraNotice = false;
          render();
        } else if (act === 'enable-extra-classes') {
          state.allowExtraClasses = true;
          state.showExtraNotice = false;
          render();
        } else if (act === 'disable-extra-classes') {
          state.allowExtraClasses = false;
          state.showExtraNotice = false;
          const limit = getMonthlyClassLimit();
          if (limit) trimDatesToMonthlyLimit(limit);
          render();
        } else if (act === 'select-package-days' || act === 'select-all-days') {
          const cfg = getConfig();
          const slot = getSelectedSlot(cfg);
          const limit = getMonthlyClassLimit(cfg);
          const effCount = getEffectiveCyclesCount(cfg);
          state.showExtraNotice = false;
          if (effCount >= 2 && state.selectedCycleId === 'all') {
            const picked = getAvailableCycles(cfg).flatMap(c => {
              const keys = buildDaysForCycle(c, slot.days).filter(d => !d.holidayName).map(d => d.key);
              return limit ? keys.slice(0, limit) : keys;
            });
            state.selectedDates = picked;
          } else {
            const cycleKeys = buildUpcomingDays(slot.days, false)
              .filter(d => !d.holidayName)
              .map(d => d.key);
            const capped = limit ? cycleKeys.slice(0, limit) : cycleKeys;
            if (effCount >= 2) {
              const c = getSelectedCycle();
              const prefix = `${c.year}-${String(c.monthIndex + 1).padStart(2, '0')}-`;
              const others = state.selectedDates.filter(k => !k.startsWith(prefix));
              state.selectedDates = [...others, ...capped];
            } else {
              state.selectedDates = capped;
            }
          }
          state.step1Error = '';
          render();
        } else if (act === 'clear-days') {
          const cfg = getConfig();
          state.showExtraNotice = false;
          if (getEffectiveCyclesCount(cfg) >= 2 && state.selectedCycleId !== 'all') {
            const c = getSelectedCycle();
            const prefix = `${c.year}-${String(c.monthIndex + 1).padStart(2, '0')}-`;
            state.selectedDates = state.selectedDates.filter(k => !k.startsWith(prefix));
          } else {
            state.selectedDates = [];
          }
          render();
        } else if (act === 'back-choice') {
          state.showExtraNotice = false;
          state.step1Error = '';
          state.step = 'choice';
          render();
        } else if (act === 'go-step2') {
          state.showExtraNotice = false;
          if (!state.selectedDates.length) {
            state.step1Error = state.isFreeTrial
              ? 'Por favor, marca el día de tu clase gratis en el calendario para continuar.'
              : 'Por favor, marca al menos 1 día en el calendario (o toca "Seleccionar todo el ciclo") para continuar.';
            render();
            document.getElementById('wiz-calendar-section')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            return;
          }
          state.step1Error = '';
          state.step = 2;
          render();
        } else if (act === 'back-step1') {
          state.step = 1;
          render();
        } else if (act === 'loc-yes') {
          state.locationNear = true;
          state.step = 3;
          render();
        } else if (act === 'loc-no') {
          state.locationNear = false;
          state.personalizedSource = 'step2';
          state.step = 'personalized';
          render();
        } else if (act === 'open-personalized') {
          state.personalizedSource = 'step1';
          state.step = 'personalized';
          render();
        } else if (act === 'back-from-pers') {
          state.step = state.personalizedSource === 'step2' ? 2 : 1;
          render();
        } else if (act === 'back-step2') {
          state.step = 2;
          render();
        } else if (act === 'submit-wa') {
          if (!state.isFreeTrial && !state.acceptedTerms) {
            state.step3Error = 'Debes aceptar nuestros Términos y Condiciones (Normativa) marcando la casilla para continuar con el pago.';
            render();
            document.getElementById('wiz-terms-box')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            return;
          }
          state.step3Error = '';
          sendToWhatsApp(false);
        }
      });
    });
  }

  function openWizard(opts = {}) {
    const backdrop = ensureModal();
    openerEl = document.activeElement;
    const pid = PROGRAM_CONFIG[opts.programId] ? opts.programId : 'veranoNinos';
    const cfg = PROGRAM_CONFIG[pid];

    state.open = true;
    state.step = opts.initialStep || 'choice';
    state.programId = pid;
    state.planLabel = opts.planLabel || cfg.name;
    state.priceText = opts.priceText || cfg.defaultPrice;
    state.priceNum = Number(opts.priceNum) || 0;
    state.basePriceNum = state.priceNum;
    state.basePriceText = state.priceText;
    state.sku = opts.sku || cfg.defaultSku;
    state.isFreeTrial = Boolean(opts.isFreeTrial);
    state.selectedPlanOptionId = '';
    state.allowExtraClasses = false;
    state.showExtraNotice = false;
    state.acceptedTerms = false;
    state.step3Error = '';
    if (Array.isArray(cfg.planOptions) && cfg.planOptions.length) {
      const matched = cfg.planOptions.find(o => o.sku === state.sku || o.priceNum === state.priceNum) || cfg.planOptions[1] || cfg.planOptions[0];
      const defaultOpt = cfg.type === 'integral'
        ? (cfg.planOptions.find(o => o.sku === state.sku || o.priceNum === state.priceNum) || cfg.planOptions[0])
        : matched;
      applyPlanOption(defaultOpt);
    }
    const availableCycles = getAvailableCycles(cfg);
    state.selectedCycleId = getEffectiveCyclesCount(cfg) >= 2 ? 'all' : availableCycles[0].id;
    let initialSlot = cfg.slots[0];
    if (!Array.isArray(cfg.planOptions)) {
      const isEightClasses = /-8[MB]$/i.test(state.sku || '')
        || /\b8\s+CLASES/i.test(state.planLabel || '')
        || state.priceNum === 270
        || state.priceNum === 500;
      const isTwelveClasses = /-12[MB]$/i.test(state.sku || '')
        || /\b12\s+CLASES/i.test(state.planLabel || '')
        || state.priceNum === 330
        || state.priceNum === 600;
      if (isEightClasses) {
        initialSlot = cfg.slots.find(s => s.monthlyLimit === 8) || cfg.slots[0];
      } else if (isTwelveClasses) {
        initialSlot = cfg.slots.find(s => s.monthlyLimit === 12) || cfg.slots[0];
      }
    }
    state.selectedSlotId = initialSlot.id;
    if (!Array.isArray(cfg.planOptions) && state.basePriceNum <= 0) {
      const initPrice = isTwoMonthSummerPromo() && initialSlot?.monthlyLimit
        ? (initialSlot.monthlyLimit === 12 ? 600 : 500)
        : (initialSlot?.defaultMonthlyPrice || 0);
      if (initPrice > 0) {
        state.basePriceNum = initPrice;
        state.basePriceText = `S/ ${initPrice}`;
        state.priceNum = initPrice;
        state.priceText = `S/ ${initPrice}`;
      }
    }
    state.selectedDates = [];
    if (state.step === 1) {
      applyAutoSelectForCurrentSlot();
    }
    state.step1Error = '';
    state.locationNear = null;

    backdrop.className = cls('backdrop', 'backdropVisible');
    backdrop.setAttribute('aria-hidden', 'false');
    const viewport = document.querySelector('.app-viewport');
    if (viewport) viewport.inert = true;
    document.body.style.overflow = 'hidden';
    render();
    document.querySelector('#kallpa-wizard-dialog button')?.focus();
  }

  function closeWizard() {
    if (!modalEl || !state.open) return;
    state.open = false;
    modalEl.className = cls('backdrop', 'backdropHidden');
    modalEl.setAttribute('aria-hidden', 'true');
    const viewport = document.querySelector('.app-viewport');
    if (viewport) viewport.inert = false;
    document.body.style.overflow = '';
    openerEl?.focus?.();
  }

  window.openKallpaWizard = openWizard;
  window.closeKallpaWizard = closeWizard;
})();
