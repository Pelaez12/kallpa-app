# Campaña SEO Integral — Kallpa & Búnker Cross (Jesús María, Lima)

**Dominio objetivo:** `https://info.comunidadfortaleza.com/`  
**Fecha de auditoría y ejecución inicial:** 27 de noviembre de 2026  
**Objetivo:** Posicionar en Top 1–3 de Google Search y Google Maps (Local Pack) para búsquedas de natación temperada, gimnasio funcional, entrenamiento personalizado, triatlón, atletas juveniles y paddle surf en Jesús María y distritos colindantes (Lince, Pueblo Libre, Magdalena, Breña y San Isidro).

---

## 1. Diagnóstico Inicial (Por qué no aparecía en Google)

1. **Indexación actual en cero:** La consulta `site:info.comunidadfortaleza.com` devolvió **0 resultados indexados** en Google.
2. **Trampa SPA de URL única:** Antes de esta campaña, el sitio solo exponía `index.html` y usaba hashes (`#triatlon`, `#bunker`) más 6 pestañas renderizadas únicamente por JavaScript. Google ignora los `#hash` como páginas independientes.
3. **Competencia directa identificada en SERP real (Jesús María):**
   - **Natación temperada:** Círculo Militar (AD Natación), Piscina Municipal de Jesús María, Campo de Marte (FDPN), `piscinalibre.com` (posicionando a `ECM SWIM` dentro del mismo Colegio Teresa González de Fanning) y `feelingperu.com` (`CATEC / Tr3bol Club`).
   - **Gimnasio / Funcional:** XFly (Av. Garzón), Strongym Club (Av. República de Chile), Wolf's Crosstraining (Jr. Canterac), Smart Fit y `gimnasios.com.pe`.
   - **Reconocimiento de marca:** Google vincula `Kallpa Triatlón S.A.C.` con `Av. Talara 450`, pero aún **no asocia "Búnker Cross Jesús María"** con un gimnasio local verificado.
4. **Activos rotos / pesados detectados en el repositorio local (`kallpa-app/assets/`):**
   - `assets/flyer_bunker_natacion.png` tiene **0 bytes**.
   - `assets/flyer_bunker_gymbox.png` y `assets/flyer_kallpa_natacion.jpg` están eliminados del árbol de trabajo (pendientes en `git status`). *Se agregó fallback automático en `app.js` para evitar imágenes rotas, pero conviene restaurar o reemplazar los archivos definitivos.*
   - Varios afiches pesan entre **798 KB y 970 KB** (PNG/JPG sin comprimir), penalizando LCP móvil.

---

## 2. Arquitectura Técnica On-Page Implementada

| URL (Silo SEO) | Palabra Clave Principal | Palabras Clave Secundarias | Schema JSON-LD |
| :--- | :--- | :--- | :--- |
| `/` (`index.html`) | Kallpa & Búnker Cross Jesús María | natación y gimnasio Jesús María, reservas WhatsApp | `WebSite`, `ExerciseGym`, `SportsClub`, `OfferCatalog`, `FAQPage` |
| `/clases-de-natacion-jesus-maria.html` | clases de natación Jesús María | piscina temperada Colegio Fanning, natación adultos desde cero, natación personalizada 1 a 1 | `BreadcrumbList`, `SportsActivityLocation`, `Course`, `Offer`, `FAQPage` |
| `/gimnasio-bunker-cross-jesus-maria.html` | gimnasio Jesús María / Búnker Cross | gimnasio funcional Jesús María, crossfit Av Talara, GymBox personalizado, OpenBox S/ 70 | `BreadcrumbList`, `ExerciseGym`, `OfferCatalog`, `FAQPage` |
| `/muay-thai-mujeres-jesus-maria.html` | Muay Thai para mujeres Jesús María | clases muay thai mujeres Lima, 8 clases S/ 200, 12 clases S/ 290, 18 clases S/ 360 | `BreadcrumbList`, `Course`, `Offer`, `FAQPage` |
| `/club-triatlon-lima-kallpa.html` | club de triatlón Lima | Kallpa Triatlón, entrenamiento acuatlón Lima, nadar ciclismo running Jesús María | `BreadcrumbList`, `SportsClub`, `FAQPage` |
| `/entrenamiento-atletas-juveniles-lima.html` | entrenamiento atletas juveniles Lima | preparación física adolescentes Jesús María, Elite Training Camp Athletic Sans | `BreadcrumbList`, `Course`, `FAQPage` |
| `/paddle-surf-lima.html` | clases de paddle surf Lima | paddle surf con traslado Lima, stand up paddle principiantes todo incluido | `BreadcrumbList`, `Service`, `Offer`, `FAQPage` |

### Mejoras técnicas aplicadas en código
- **Enlazado interno Hub & Spoke:** `index.html`, `sitemap.html` y las 5 páginas silo se enlazan mutuamente con anchor text descriptivo.
- **Eliminación de bloqueo de renderizado:** Se quitó el `@import` de Google Fonts en `styles.css` y se consolidaron las fuentes + `<link rel="preload">` del hero LCP.
- **Imágenes optimizadas en carga:** `fetchpriority="high"` en LCP, `loading="lazy" decoding="async"` en afiches secundarios y fallback seguro en `app.js`.
- **Freshness y Rich Snippets:** Se reemplazó la fecha vencida (`Agosto • Setiembre • Octubre`), se añadieron FAQs visibles sincronizadas 1:1 con `FAQPage` JSON-LD, etiquetas `geo.*` (`PE-LMA`), `hreflang="es-PE"`, `robots.txt` bloqueando `/docs/` y `sitemap.xml` actualizado al `2026-11-27`.

---

## 3. Acciones Inmediatas Día 1 (Google Search Console & Deploy)

1. **Publicar los cambios** a producción (`https://info.comunidadfortaleza.com/`).
2. **Restaurar/comprimir imágenes:**
   - Reemplazar `flyer_bunker_natacion.png` (0 bytes), `flyer_bunker_gymbox.png` y `flyer_kallpa_natacion.jpg`.
   - Convertir los flyers pesados (`>300 KB`) a `.webp` o `.jpg` progresivo calidad 80 (`<150 KB`) para subir PageSpeed móvil por encima de 90.
3. **Google Search Console (Propiedad `https://info.comunidadfortaleza.com/`):**
   - Ir a **Sitemaps** → enviar `https://info.comunidadfortaleza.com/sitemap.xml` y confirmar estado *Correcto* (8 URLs descubiertas).
   - Usar **Inspección de URL** → **Solicitar indexación** manualmente para las 7 URLs principales:
     1. `https://info.comunidadfortaleza.com/`
     2. `https://info.comunidadfortaleza.com/clases-de-natacion-jesus-maria.html`
     3. `https://info.comunidadfortaleza.com/gimnasio-bunker-cross-jesus-maria.html`
     4. `https://info.comunidadfortaleza.com/muay-thai-mujeres-jesus-maria.html`
     5. `https://info.comunidadfortaleza.com/club-triatlon-lima-kallpa.html`
     6. `https://info.comunidadfortaleza.com/entrenamiento-atletas-juveniles-lima.html`
     7. `https://info.comunidadfortaleza.com/paddle-surf-lima.html`
   - Validar el marcado estructurado en `https://search.google.com/test/rich-results` para verificar cero errores en `FAQPage`, `Course`, `ExerciseGym` y `SportsClub`.

---

## 4. Estrategia Google Business Profile (Local Pack #1 en Jesús María)

En búsquedas locales ("clases de natación Jesús María", "gimnasio Jesús María"), **Google Maps (Local Pack de 3 resultados)** captura más del 65% de los clics. Deben optimizarse **dos fichas separadas y coherentes**:

### Ficha 1: Gimnasio Búnker Cross — Jesús María
- **Nombre GBP:** `Búnker Cross - Gimnasio Funcional & GymBox Jesús María`
- **Dirección exacta (NAP):** `Av. Talara 450, Jesús María 15072, Lima`
- **Categoría principal:** `Gimnasio` (`Gym`)
- **Categorías secundarias:** `Centro de entrenamiento físico`, `Entrenador personal`, `Club deportivo`
- **Sitio web en ficha:** `https://info.comunidadfortaleza.com/gimnasio-bunker-cross-jesus-maria.html`
- **Teléfono:** `+51 902 937 359` (secundario `+51 955 882 306`)
- **Productos/Servicios cargados en GBP:** Plan Mensual Funcional (S/ 160), OpenBox Libre (S/ 70), GymBox Personalizado 8/12 sesiones (S/ 200 / S/ 250), Atletas Juveniles Elite Training Camp (S/ 150).

### Ficha 2: Kallpa Natación & Triatlón — Jesús María
- **Nombre GBP:** `Kallpa Natación & Triatlón — Piscina Temperada Jesús María`
- **Dirección (NAP):** `Colegio Teresa González de Fanning, Jesús María 15072, Lima` *(o punto exacto de ingreso autorizado)*
- **Categoría principal:** `Escuela de natación` (`Swimming school`)
- **Categorías secundarias:** `Piscina cubierta`, `Club de natación`, `Club deportivo`
- **Sitio web en ficha:** `https://info.comunidadfortaleza.com/clases-de-natacion-jesus-maria.html`
- **Teléfono:** `+51 955 882 306`

### Motor de Reseñas 5★ con Palabras Clave (Automatizable vía WhatsApp n8n)
Cuando un alumno cumpla su **semana 3**, enviar por WhatsApp:
> *"Hola [Nombre], nos alegra verte entrenar con nosotros. Si estás disfrutando tus clases, ¿nos apoyas con una reseña de 20 segundos en Google? Contar si entrenas **natación temperada en Jesús María** o **gimnasio funcional en Búnker Cross** ayuda a que más vecinos nos encuentren: [LINK DIRECTO RESEÑA GBP]."*

- **Meta 60 días:** 35+ reseñas 5★ en Búnker Cross y 35+ reseñas 5★ en Kallpa Natación, respondiendo cada reseña en <24 horas incluyendo la disciplina y "Jesús María".

---

## 5. Autoridad Local, Citaciones y Backlinks en Perú

Publicar el perfil del negocio con **NAP idéntico** (Nombre, Dirección, Teléfono y enlace a la landing específica) en los mismos portales que hoy dominan el Top 5 en Jesús María:

1. **`piscinalibre.com`** → Solicitar ficha/actualización de *Kallpa Natación* en Colegio Teresa González de Fanning con enlace a `/clases-de-natacion-jesus-maria.html`.
2. **`gimnasios.com.pe`** → Registrar *Búnker Cross (Av. Talara 450, Jesús María)* apuntando a `/gimnasio-bunker-cross-jesus-maria.html`.
3. **`feelingperu.com`**, **`paginasamarillas.com.pe`**, **`superprof.pe`**, **Bing Places** y **Apple Business Connect**.
4. **Señales sociales con enlace indexable:** Colocar `https://info.comunidadfortaleza.com/` en las bios de `@kallpa_triatlon` (Instagram), `@kallpa.triatlon.clases` (TikTok), página de Facebook y YouTube Shorts (títulos SEO tipo *"Clases de Natación en Piscina Temperada Jesús María | Colegio Fanning"*).

---

## 6. Plan de Ejecución de 90 Días

| Fase | Semanas | Entregables Concretos | KPI de Control |
| :--- | :---: | :--- | :--- |
| **Fase 1: Indexación y Base** | 1–2 | Deploy de las 6 páginas + `sitemap.xml`, envío en GSC, compresión de imágenes a WebP, verificación de las 2 fichas GBP, carga de 20 fotos reales con geotag y catálogo de precios en GBP. | 7/7 URLs indexadas en Google (`site:info.comunidadfortaleza.com`), LCP móvil < 2.5s. |
| **Fase 2: Local Pack y Autoridad** | 3–6 | 2 publicaciones semanales en cada ficha GBP (ofertas + horarios), campaña WhatsApp de reseñas (meta 20 reseñas), alta en 6 directorios locales de Perú, 2 videos/semana en TikTok/Reels con SEO local en captions. | Top 5 en Google Maps para *"natación Jesús María"* y *"gimnasio Av Talara / Jesús María"*. |
| **Fase 3: Escala y Contenido Long-Tail** | 7–12 | Publicar 4 guías locales adicionales (`/piscina-temperada-cerca-lince-pueblo-libre.html`, `/clases-natacion-adultos-principiantes-lima.html`, `/como-preparar-tu-primer-triatlon-lima.html`, `/gimnasio-con-piscina-jesus-maria.html`), auditar consultas con impresiones altas y CTR bajo en GSC y optimizar `<title>`/`<meta description>`. | Top 1–3 orgánico y Local Pack en keywords de Jesús María; aumento sostenido de leads por WhatsApp. |
