/* ==========================================================================
   IKAL CHUKUM® · SITIO PÚBLICO BILINGÜE (🇲🇽 ESPAÑOL / 🇺🇸 ENGLISH)
   100% Público para ikalchukum.com:
   - Sin simuladores internos de administración ni código oculto de usuarios/roles
   - Sin notas internas de duda en la interfaz pública (cifras únicas oficiales: 5 L/saco + 5 L curado; 9 tonos con SKU único)
   - Meta description y textos históricos verificados ("en sus revestimientos de cal")
   - Cotizador coherente (Durock 11–15 m², Masilla 8–11 m², Revoco 5–8 m² con equivalentes en sq ft)
   - Botón fijo y enlaces de WhatsApp (+52 1 999 275 8500) + proyectos@ikalchukum.com + Aviso de Privacidad
   - Variedad de fotografías sin repeticiones excesivas y logotipos con nombres de archivo limpios
   ========================================================================== */

(() => {
  'use strict';

  function getLocalDateStr(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  const byId = (id) => document.getElementById(id);
  const setText = (id, text) => {
    const el = byId(id);
    if (el) el.textContent = text;
  };
  const setHtml = (id, html) => {
    const el = byId(id);
    if (el) el.innerHTML = html;
  };

  let currentRegion = 'mx'; // 'mx' | 'usa'
  let currentPage = 'home'; // 'home' | 'galeria' | 'blog' | 'cotizador' | 'comunidad'
  let currentHeroScale = 'espacio';
  let currentLabMode = 'seco';

  const WHATSAPP_NUMBER = '5219992758500';
  const ANALYTICS_ENDPOINT = 'https://app.ikalchukum.com/api/public/web-analytics';

  function getOrCreateAnalyticsId(storage, key) {
    try {
      let id = storage.getItem(key);
      if (!id) {
        id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
        storage.setItem(key, id);
      }
      return id;
    } catch (e) {
      return `anon-${Date.now().toString(36)}`;
    }
  }

  function detectDeviceType() {
    const w = window.innerWidth || 1280;
    if (w <= 680) return 'mobile';
    if (w <= 1024) return 'tablet';
    return 'desktop';
  }

  function getUtmParams() {
    try {
      const qs = new URLSearchParams(window.location.search);
      return {
        utmSource: qs.get('utm_source') || undefined,
        utmCampaign: qs.get('utm_campaign') || undefined
      };
    } catch (e) {
      return {};
    }
  }

  const ANALYTICS_VISITOR_ID = getOrCreateAnalyticsId(window.localStorage, 'ikal_visitor_id_v1');
  const ANALYTICS_SESSION_ID = getOrCreateAnalyticsId(window.sessionStorage, 'ikal_session_id_v1');
  const ANALYTICS_UTM = getUtmParams();
  let initialFbPageViewSkipped = false;

  // Capa unificada de medición (App IKAL CHUKUM DB Real + Microsoft Clarity + GTM/GA4 + Meta Pixel)
  function trackEvent(eventName, params = {}) {
    try {
      const payload = {
        region: currentRegion,
        page: currentPage,
        ...params
      };

      // 1. Enviar evento real al panel de Administradores de app.ikalchukum.com
      const targetVal =
        payload.project ||
        payload.tone ||
        payload.source_id ||
        payload.form ||
        payload.target ||
        undefined;

      const dbBody = JSON.stringify({
        visitorId: ANALYTICS_VISITOR_ID,
        sessionId: ANALYTICS_SESSION_ID,
        eventType: eventName,
        page: payload.page || currentPage || 'home',
        region: payload.region || currentRegion || 'mx',
        device: detectDeviceType(),
        referrer: document.referrer || '',
        utmSource: ANALYTICS_UTM.utmSource,
        utmCampaign: ANALYTICS_UTM.utmCampaign,
        target: targetVal ? String(targetVal).slice(0, 140) : undefined,
        metadata: payload
      });

      if (navigator.sendBeacon) {
        const blob = new Blob([dbBody], { type: 'text/plain;charset=UTF-8' });
        navigator.sendBeacon(ANALYTICS_ENDPOINT, blob);
      } else {
        fetch(ANALYTICS_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: dbBody,
          keepalive: true
        }).catch(() => {});
      }

      // 2. Microsoft Clarity + GTM/GA4 + Meta Pixel
      if (typeof window.clarity === 'function') {
        window.clarity('event', eventName);
        if (payload.region) window.clarity('set', 'region', String(payload.region));
        if (payload.page) window.clarity('set', 'section', String(payload.page));
        if (payload.tone) window.clarity('set', 'tone_viewed', String(payload.tone));
        if (payload.project) window.clarity('set', 'project_viewed', String(payload.project));
      }
      if (Array.isArray(window.dataLayer)) {
        window.dataLayer.push({ event: `ikal_${eventName}`, ...payload });
      }
      if (typeof window.gtag === 'function') {
        window.gtag('event', eventName, payload);
      }
      if (typeof window.fbq === 'function') {
        if (eventName === 'page_view') {
          if (!initialFbPageViewSkipped) {
            initialFbPageViewSkipped = true;
          } else {
            window.fbq('track', 'PageView');
          }
        } else if (eventName === 'whatsapp_click') {
          window.fbq('track', 'Contact', payload);
        } else if (eventName === 'form_submit') {
          window.fbq('track', 'Lead', payload);
        } else if (eventName === 'gallery_project_open' || eventName === 'color_select') {
          window.fbq('track', 'ViewContent', {
            content_name: payload.project || payload.tone || eventName,
            content_category: payload.category || 'IKAL CHUKUM'
          });
        } else {
          window.fbq('trackCustom', eventName, payload);
        }
      }
    } catch (e) {}
  }

  // 1. LAS 3 VISTAS DE PORTADA (Con el cuadro derecho fijo: "Convierte cada proyecto en arte.")
  const HERO_SCALES = {
    cerca: {
      image: 'assets/matices/natural.jpg',
      altEs: 'Textura macro real de acabado IKAL CHUKUM Natural',
      altEn: 'Real macro texture of IKAL CHUKUM Natural finish',
      es: {
        badge: 'Acabado artesanal',
        spec: '',
        eyebrow: 'Convierte cada proyecto en arte.',
        caption: 'La textura mineral y los matices del acabado aplicado a mano se revelan con la luz del día. Cada superficie tiene su propio carácter y aporta calidez al espacio.'
      },
      en: {
        badge: 'Artisanal finish',
        spec: '',
        eyebrow: 'Turns every project into art.',
        caption: 'The mineral texture and nuances of the hand-applied finish reveal themselves with daylight. Every surface has its own character and brings warmth to the space.'
      }
    },
    espacio: {
      image: 'assets/photos/casa-playa-sala.jpg',
      altEs: 'Sala de Casa Playa con acabado IKAL CHUKUM frente al mar',
      altEn: 'Casa Playa living room finished in IKAL CHUKUM',
      es: {
        badge: 'Acabado artesanal',
        spec: '',
        eyebrow: 'Convierte cada proyecto en arte.',
        caption: 'La textura mineral y los matices del acabado aplicado a mano se revelan con la luz del día. Cada superficie tiene su propio carácter y aporta calidez al espacio.'
      },
      en: {
        badge: 'Artisanal finish',
        spec: '',
        eyebrow: 'Turns every project into art.',
        caption: 'The mineral texture and nuances of the hand-applied finish reveal themselves with daylight. Every surface has its own character and brings warmth to the space.'
      }
    },
    agua: {
      image: 'assets/photos/piscina-casa-mococha.jpg',
      altEs: 'Alberca con acabado IKAL CHUKUM bajo el agua',
      altEn: 'Swimming pool finished in IKAL CHUKUM underwater',
      es: {
        badge: 'Acabado artesanal',
        spec: '',
        eyebrow: 'Convierte cada proyecto en arte.',
        caption: 'La textura mineral y los matices del acabado aplicado a mano se revelan con la luz del día. Cada superficie tiene su propio carácter y aporta calidez al espacio.'
      },
      en: {
        badge: 'Artisanal finish',
        spec: '',
        eyebrow: 'Turns every project into art.',
        caption: 'The mineral texture and nuances of the hand-applied finish reveal themselves with daylight. Every surface has its own character and brings warmth to the space.'
      }
    }
  };

  // 2. MODOS DEL VISOR INTERACTIVO
  const LAB_MODES = {
    seco: {
      es: {
        hudLeft: 'CORTINA INTERACTIVA: AGUA ↔ SECO',
        hudRight: 'CAMBIA EL MODO DE INSPECCIÓN:',
        leftSmall: 'IZQUIERDA · BAJO EL AGUA',
        rightSmall: 'DERECHA · EN SECO',
        leftTitle: 'Puerto Morelos · Piscina Natural',
        rightTitle: 'Proyecto Mocochá · Interior',
        fact: 'Desliza el divisor central para comparar la piscina natural del proyecto Puerto Morelos bajo el agua con el interior en seco del proyecto Mocochá. Selecciona "21:00 Cálida" para ver la piscina iluminada de noche.'
      },
      en: {
        hudLeft: 'INTERACTIVE CURTAIN: WATER ↔ DRY',
        hudRight: 'SWITCH INSPECTION MODE:',
        leftSmall: 'LEFT · UNDERWATER',
        rightSmall: 'RIGHT · DRY SURFACE',
        leftTitle: 'Puerto Morelos · Natural Pool',
        rightTitle: 'Mocochá Project · Interior',
        fact: 'Drag the center divider to compare the Puerto Morelos natural pool underwater with the dry interior walls of the Mocochá project. Select "21:00 Warm Light" to view the pool illuminated at night.'
      }
    },
    macro: {
      es: {
        hudLeft: 'INSPECCIÓN MACRO 1:1 (LUPA 4×)',
        hudRight: 'LIJA DE AGUA GRANO 220 + PAÑO HUMEDECIDO CON AGUA DE CHUKUM',
        leftSmall: 'IZQUIERDA · ESCALA 1:1',
        rightSmall: 'DERECHA · EN SECO',
        leftTitle: 'De cerca: la huella de la llana (Mueve el cursor para Lupa 4×)',
        rightTitle: 'Proyecto Mocochá · Interior',
        fact: 'La aplicación a mano deja variaciones sutiles de textura y tono en la superficie. Mueve la lupa sobre la muestra mineral o sobre el interior de Mocochá para inspeccionar el detalle.'
      },
      en: {
        hudLeft: '1:1 MACRO INSPECTION (4× LOUPE)',
        hudRight: '220-GRIT WET SANDPAPER + CLOTH MOISTENED WITH CHUKUM WATER',
        leftSmall: 'LEFT · 1:1 SCALE',
        rightSmall: 'RIGHT · DRY SURFACE',
        leftTitle: 'Up close: the mark of the trowel (Move cursor for 4× Loupe)',
        rightTitle: 'Mocochá Project · Interior',
        fact: 'Hand application leaves subtle variations of texture and tone across the surface. Move the loupe over either the mineral sample or the Mocochá interior to inspect the detail.'
      }
    },
    agua: {
      es: {
        hudLeft: 'ALBERCAS, JACUZZIS Y ESPEJOS DE AGUA',
        hudRight: 'CURADO INICIAL 24–48 h · MÍNIMO 7 DÍAS CON LA ALBERCA LLENA',
        leftSmall: 'IZQUIERDA · LUZ DE DÍA',
        rightSmall: 'DERECHA · DE NOCHE',
        leftTitle: 'Puerto Morelos · Piscina Natural (Día)',
        rightTitle: 'Puerto Morelos · Piscina Natural (Noche)',
        fact: 'Según el Manual Oficial de Albercas: esperar 24 h antes de llenar en buen clima (48 h con baja temperatura o alta humedad), llenar de forma continua y mantener mínimo 7 días con la alberca llena antes de operar.'
      },
      en: {
        hudLeft: 'SWIMMING POOLS, JACUZZIS & WATER MIRRORS',
        hudRight: '24–48 h INITIAL CURE · MINIMUM 7 DAYS WITH THE POOL FULL',
        leftSmall: 'LEFT · DAYLIGHT',
        rightSmall: 'RIGHT · NIGHTTIME',
        leftTitle: 'Puerto Morelos · Natural Pool (Day)',
        rightTitle: 'Puerto Morelos · Natural Pool (Night)',
        fact: 'Per the Official Pool Manual: wait 24 hours before filling in favorable weather (48 hours in low temperatures or high humidity), fill continuously, and keep the pool full for at least 7 continuous days before operation.'
      }
    },
    espacio: {
      es: {
        hudLeft: 'INTERIORES Y EXTERIORES',
        hudRight: 'MUROS · NICHOS · CURVAS',
        leftSmall: 'IZQUIERDA · INTERIOR',
        rightSmall: 'DERECHA · EXTERIOR',
        leftTitle: 'Proyecto Mocochá Natural · Comedor Interior',
        rightTitle: 'Proyecto Mocochá Natural · Piscina Exterior',
        fact: 'El acabado sigue la geometría del espacio y unifica visualmente muros, nichos y curvas tanto en estancias interiores como en volúmenes exteriores.'
      },
      en: {
        hudLeft: 'INTERIORS & EXTERIORS',
        hudRight: 'WALLS · NICHES · CURVES',
        leftSmall: 'LEFT · INTERIOR',
        rightSmall: 'RIGHT · EXTERIOR',
        leftTitle: 'Mocochá Natural Project · Interior Dining',
        rightTitle: 'Mocochá Natural Project · Exterior Pool',
        fact: 'The finish follows the geometry of the space and visually unifies walls, niches, and curves across both interior rooms and exterior volumes.'
      }
    }
  };

  // 3. CATÁLOGO OFICIAL DE 9 ACABADOS CON SKU INDIVIDUAL CONFIRMADO (KIT-NAT-001 A KIT-TRA-009)
  const COLORS = [
    {
      key: 'Natural',
      nameEs: 'Natural',
      nameEn: 'Natural',
      codeMx: '#IK-NAT',
      codeUsa: '#IK-NAT-USA',
      hex: '#d5c9ac',
      productId: 'cmqprgvya000e8oliq8w7gfqy',
      sku: 'KIT-NAT-001',
      priceUsd: 300.0,
      priceMxn: 1300.0,
      availEs: 'Disponible en catálogo oficial para México y Estados Unidos',
      availEn: 'Official catalog finish for the United States and Mexico',
      texture: 'assets/matices/natural.jpg',
      spacePhoto: 'assets/photos/casa-playa-sala.jpg',
      poolPhoto: 'assets/photos/piscina-puerto.jpg',
      waterEs: 'Adquiere matices turquesa según la luz y la profundidad',
      waterEn: 'Acquires turquoise nuances depending on light and water depth',
      useEs: 'Muros interiores, exteriores, baños, nichos y albercas',
      useEn: 'Interior and exterior walls, bathrooms, niches, and swimming pools',
      descEs: 'El tono mineral de referencia de IKAL CHUKUM. Conserva la huella artesanal de la llana, unifica muros y plafones, y en albercas se vuelve turquesa según la luz y la profundidad.',
      descEn: 'The signature mineral tone of IKAL CHUKUM. It preserves the artisanal mark of the trowel, unifies walls and ceilings, and turns turquoise in pools depending on light and water depth.'
    },
    {
      key: 'Gris',
      nameEs: 'Gris',
      nameEn: 'Grey',
      codeMx: '#IK-GRIS',
      codeUsa: '#IK-GRIS-USA',
      hex: '#90958e',
      productId: 'cmqprgvzy000f8oliuhnbni1r',
      sku: 'KIT-GRS-002',
      priceUsd: 300.0,
      priceMxn: 1300.0,
      availEs: 'Disponible en catálogo oficial para México y Estados Unidos',
      availEn: 'Official catalog finish for the United States and Mexico',
      texture: 'assets/matices/gris.jpg',
      spacePhoto: 'assets/photos/obra-cancun.jpg',
      poolPhoto: 'assets/photos/piscina-casa-mococha.jpg',
      waterEs: 'Tonalidad pizarra mineral con matices gris-azulados según la luz',
      waterEn: 'Mineral slate tone with soft bluish-grey reflections depending on light',
      useEs: 'Muros interiores contemporáneos, fachadas, terrazas y espejos de agua',
      useEn: 'Contemporary interior walls, facades, terraces, and water mirrors',
      descEs: 'Sobriedad mineral para arquitectura contemporánea. Sus vetas naturales atenúan el reflejo solar y acompañan superficies de concreto, piedra y madera.',
      descEn: 'Mineral sobriety for contemporary architecture. Its natural veining softens sunlight reflection and pairs naturally with concrete, stone, and timber.'
    },
    {
      key: 'Palo de Rosa',
      nameEs: 'Palo de Rosa',
      nameEn: 'Rosewood',
      codeMx: '#IK-ROSA',
      codeUsa: '#IK-ROSA-USA',
      hex: '#cda999',
      productId: 'cmqprgw1k000g8oliitikxjze',
      sku: 'KIT-PDR-003',
      priceUsd: 312.0,
      priceMxn: 1350.0,
      availEs: 'Disponible en catálogo oficial para México y Estados Unidos',
      availEn: 'Official catalog finish for the United States and Mexico',
      texture: 'assets/matices/palo-de-rosa.jpg',
      spacePhoto: 'assets/photos/muro-palo-de-rosa.jpg',
      poolPhoto: 'assets/photos/terrazas-piscina.jpg',
      waterEs: 'Matices cálidos suaves bajo iluminación natural',
      waterEn: 'Warm, soft mineral reflections under natural light',
      useEs: 'Recámaras, estancias, baños, hoteles boutique y muros acento',
      useEn: 'Bedrooms, living spaces, bathrooms, boutique hospitality, and accent walls',
      descEs: 'Un matiz de tierra rosada que aporta calidez serena a los recintos interiores y suaviza la incidencia de la luz de la tarde sobre muros curvos.',
      descEn: 'A soft rose-earth hue that brings calm warmth to interior rooms and softens late-afternoon light across curved walls.'
    },
    {
      key: 'Azul Maya',
      nameEs: 'Azul Maya',
      nameEn: 'Mayan Blue',
      codeMx: '#IK-MAYA',
      codeUsa: '#IK-MAYA-USA',
      hex: '#448a94',
      productId: 'cmqprgw36000h8olialxl2mzw',
      sku: 'KIT-AZM-004',
      priceUsd: 312.0,
      priceMxn: 1350.0,
      availEs: 'Disponible en catálogo oficial para México y Estados Unidos',
      availEn: 'Official catalog finish for the United States and Mexico',
      texture: 'assets/matices/azul-maya.jpg',
      spacePhoto: 'assets/photos/bano-azul-maya.jpg',
      poolPhoto: 'assets/photos/alberca-azul-maya.jpg',
      waterEs: 'Azul mineral profundo en albercas y espejos de agua',
      waterEn: 'Deep mineral blue in swimming pools and water features',
      useEs: 'Albercas, jacuzzis, baños y muros protagonistas',
      useEn: 'Swimming pools, jacuzzis, bathrooms, and feature walls',
      descEs: 'Inspirado en el pigmento histórico del mundo maya. Ideal para vasos de alberca, baños y muros de agua donde se busca una lectura azul profunda desde el acabado mismo.',
      descEn: 'Inspired by historic Mayan mineral pigments. Designed for pool shells, bathrooms, and water walls seeking a deep blue reading directly from the mineral surface.'
    },
    {
      key: 'Verde Jade',
      nameEs: 'Verde Jade',
      nameEn: 'Jade',
      codeMx: '#IK-JADE',
      codeUsa: '#IK-JADE-USA',
      hex: '#839d83',
      productId: 'cmqprgw4s000i8oli74tund4k',
      sku: 'KIT-VJD-005',
      priceUsd: 312.0,
      priceMxn: 1350.0,
      availEs: 'Disponible en catálogo oficial para México y Estados Unidos',
      availEn: 'Official catalog finish for the United States and Mexico',
      texture: 'assets/matices/verde-jade.jpg',
      spacePhoto: 'assets/photos/interior-verde-jade.jpg',
      poolPhoto: 'assets/photos/piscina-casa-mococha.jpg',
      waterEs: 'Tonalidad verde jade que dialoga con jardines y vegetación',
      waterEn: 'Jade-green water tone that blends with tropical landscaping',
      useEs: 'Salas de doble altura, vestíbulos, patios interiores y albercas',
      useEn: 'Double-height living rooms, foyers, interior courtyards, and pools',
      descEs: 'Frescura botánica y serenidad mineral. En muros interiores de gran altura y patios arbolados integra la vegetación con el acabado arquitectónico.',
      descEn: 'Botanical freshness and mineral calm. Across double-height interior walls and planted courtyards, it connects surrounding greenery with the architecture.'
    },
    {
      key: 'Amarillo Hacienda',
      nameEs: 'Amarillo Hacienda',
      nameEn: 'Amarillo Hacienda',
      codeMx: '#IK-HACIENDA',
      codeUsa: '#IK-HACIENDA',
      hex: '#cba354',
      productId: 'cmqprgw6e000j8olihsttojau',
      sku: 'KIT-AMH-006',
      priceUsd: 312.0,
      priceMxn: 1350.0,
      availEs: 'Disponible sobre pedido desde nuestra planta en Mérida',
      availEn: 'Available by special order from our Mérida production plant',
      texture: 'assets/matices/amarillo-hacienda.jpg',
      spacePhoto: 'assets/photos/cuarto-hamaca-muna.jpg',
      poolPhoto: 'assets/photos/terrazas-piscina.jpg',
      waterEs: 'Reflejo cálido dorado-verdoso bajo iluminación solar',
      waterEn: 'Warm golden-greenish reflection under direct sunlight',
      useEs: 'Fachadas, patios, corredores, galerías y muros exteriores',
      useEn: 'Facades, courtyards, corridors, galleries, and exterior walls',
      descEs: 'Calidez luminosa inspirada en el ocre tradicional de las haciendas yucatecas, con variaciones orgánicas propias del acabado mineral bruñido.',
      descEn: 'Luminous warmth inspired by the traditional ochre of Yucatecan haciendas, with organic variations characteristic of hand-burnished mineral plaster.'
    },
    {
      key: 'Pixoy Rojo',
      nameEs: 'Pixoy Rojo',
      nameEn: 'Red (Pixoy)',
      codeMx: '#IK-ROJO',
      codeUsa: '#IK-ROJO-USA',
      hex: '#a55d4d',
      productId: 'cmqprgw7z000k8oli8eye5p6x',
      sku: 'KIT-PXR-007',
      priceUsd: 330.0,
      priceMxn: 1400.0,
      availEs: 'Disponible en catálogo oficial para México y Estados Unidos',
      availEn: 'Official catalog finish for the United States and Mexico',
      texture: 'assets/matices/pixoy-rojo.jpg',
      spacePhoto: 'assets/photos/casa-playa-fachada.jpg',
      poolPhoto: 'assets/photos/terrazas-piscina.jpg',
      waterEs: 'Reflejo terracota cálido en fuentes y elementos decorativos',
      waterEn: 'Warm terracotta reflection in fountains and architectural features',
      useEs: 'Muros esculturales, fachadas, restaurantes y volúmenes de acento',
      useEn: 'Sculptural walls, facades, hospitality spaces, and accent volumes',
      descEs: 'Carácter cálido que evoca las tierras rojas y la corteza rica en taninos del sur de México, revelando vetas intensas con el bruñido de la llana.',
      descEn: 'Warm mineral character evoking red earth and tannin-rich bark from southern Mexico, revealing rich veining as the trowel burnishes the surface.'
    },
    {
      key: 'Negro',
      nameEs: 'Negro',
      nameEn: 'Black',
      codeMx: '#IK-NEGRO',
      codeUsa: '#IK-NEGRO',
      hex: '#363d39',
      productId: 'cmqprgw9l000l8oliscne4p0h',
      sku: 'KIT-NGR-008',
      priceUsd: 350.0,
      priceMxn: 1500.0,
      availEs: 'Disponible sobre pedido desde nuestra planta en Mérida',
      availEn: 'Available by special order from our Mérida production plant',
      texture: 'assets/matices/negro.jpg',
      spacePhoto: 'assets/photos/vasijas-9-colores.jpg',
      poolPhoto: 'assets/photos/piscina-puerto.jpg',
      waterEs: 'Efecto espejo oscuro en espejos de agua y fuentes',
      waterEn: 'Dark mirror effect in reflection pools and water features',
      useEs: 'Espejos de agua reflectantes, muros de contraste, bares y chimeneas',
      useEn: 'Reflecting water mirrors, contrast walls, hospitality bars, and fireplaces',
      descEs: 'Profundidad gráfica y contraste arquitectónico. En espejos de agua favorece el reflejo del cielo y la vegetación circundante.',
      descEn: 'Graphic depth and architectural contrast. In shallow reflecting pools, it enhances the mirror reflection of the sky and surrounding landscape.'
    },
    {
      key: 'Tierra',
      nameEs: 'Tierra',
      nameEn: 'Terra',
      codeMx: '#IK-TIERRA',
      codeUsa: '#IK-TERRA',
      hex: '#876e58',
      productId: 'cmqprgwb6000m8oli44wcu3qy',
      sku: 'KIT-TRA-009',
      priceUsd: 350.0,
      priceMxn: 1500.0,
      availEs: 'Disponible en catálogo oficial (SKU: KIT-TRA-009)',
      availEn: 'Official catalog finish (SKU: KIT-TRA-009)',
      texture: 'assets/matices/tierra-cafe.jpg',
      spacePhoto: 'assets/photos/bano-cafe-chukum.jpg',
      poolPhoto: 'assets/photos/terrazas-piscina.jpg',
      waterEs: 'Matiz tierra cálida en elementos arquitectónicos y espejos de agua',
      waterEn: 'Warm earth tone for architectural features and water mirrors',
      useEs: 'Baños orgánicos, exteriores, muros de contención, terrazas y villas',
      useEn: 'Organic bathrooms, exteriors, retaining walls, terraces, and villas',
      descEs: 'Tono mineral de tierra húmeda y corteza que dialoga con paisajes naturales, piedra y maderas.',
      descEn: 'An earthen mineral hue that pairs naturally with tropical landscapes, stone, and native hardwoods.'
    }
  ];

  // 4. GALERÍA PÚBLICA DE APLICACIONES (CON FOTOS VARIADAS Y FICHAS LIMPIAS SIN NOTAS INTERNAS)
  const INITIAL_STATE = {
    projects: [
      {
        id: 'proj-puerto-morelos',
        featured: true,
        title: 'Proyecto Puerto Morelos · Piscina Natural',
        titleEn: 'Puerto Morelos Project · Natural Pool',
        category: 'Piscinas',
        categories: ['Piscinas', 'Exteriores'],
        tone: 'Natural',
        sku: 'KIT-NAT-001',
        location: 'Puerto Morelos, Quintana Roo',
        locationEn: 'Puerto Morelos, Quintana Roo',
        credits: 'Acabado IKAL CHUKUM Natural (KIT-NAT-001) · Vaso orgánico, cascada e iluminación',
        creditsEn: 'IKAL CHUKUM Natural (KIT-NAT-001) · Organic pool shell, waterfall & lighting',
        photo: 'assets/photos/puerto-morelos-galeria-dia.jpg',
        gallery: [
          {
            type: 'image',
            src: 'assets/photos/puerto-morelos-galeria-dia.jpg',
            captionEs: 'Piscina natural en la selva de Puerto Morelos bajo luz de día',
            captionEn: 'Natural jungle pool in Puerto Morelos under daylight'
          },
          {
            type: 'image',
            src: 'assets/photos/puerto-morelos-proceso.jpg',
            captionEs: 'Aplicación artesanal en seco del vaso orgánico, gruta y macetero integrado',
            captionEn: 'Artisanal dry application across the organic shell, grotto niche, and planter'
          },
          {
            type: 'image',
            src: 'assets/photos/puerto-morelos-piscina-noche.jpg',
            captionEs: 'Vista nocturna con cascada de piedra e iluminación subacuática',
            captionEn: 'Nighttime view with stone waterfall and underwater lighting'
          },
          {
            type: 'image',
            src: 'assets/photos/puerto-morelos-galeria-noche.jpg',
            captionEs: 'Matices esmeralda y turquesa con iluminación cálida nocturna',
            captionEn: 'Emerald and turquoise nuances under warm nocturnal lighting'
          }
        ],
        description: 'Piscina natural de geometría orgánica inmersa en la selva de Puerto Morelos. Haz clic para recorrer la galería completa: proceso artesanal del vaso en seco, agua turquesa de día e iluminación nocturna.',
        descriptionEn: 'Organic-form natural pool immersed in the jungle of Puerto Morelos. Click to open the full project gallery: dry artisanal shell application, turquoise daylight water, and nighttime lighting.',
        technicalNotes: 'Aplicación artesanal en todo el vaso orgánico con cascada de piedra natural. Protocolo de Albercas: curado inicial de 24 a 48 h, llenado continuo y 7 días con el vaso lleno antes de operar.',
        technicalNotesEn: 'Hand-applied across the entire organic pool shell with a natural stone waterfall. Pool Manual protocol: 24–48 h initial cure, continuous filling, and 7 full days before operation.',
        comments: []
      },
      {
        id: 'proj-mococha',
        featured: true,
        title: 'Proyecto Mocochá · Residencia Natural',
        titleEn: 'Mocochá Project · Natural Residence',
        category: 'Interiores',
        categories: ['Interiores', 'Piscinas', 'Exteriores', 'Baños y Spas'],
        tone: 'Natural',
        sku: 'KIT-NAT-001',
        location: 'Mocochá, Yucatán',
        locationEn: 'Mocochá, Yucatán',
        credits: 'Acabado IKAL CHUKUM Natural (KIT-NAT-001) · Comedor, habitación, baño y piscina',
        creditsEn: 'IKAL CHUKUM Natural (KIT-NAT-001) · Dining room, bedroom, bathroom & pool',
        photo: 'assets/photos/mococha-comedor.jpg',
        gallery: [
          {
            type: 'image',
            src: 'assets/photos/mococha-comedor.jpg',
            captionEs: 'Comedor y cocina abiertos con muros y plafón en IKAL CHUKUM Natural',
            captionEn: 'Open dining room and kitchen with IKAL CHUKUM Natural walls and ceiling'
          },
          {
            type: 'image',
            src: 'assets/photos/mococha-cuarto.jpg',
            captionEs: 'Habitación interior con hamaca y luz natural lateral',
            captionEn: 'Interior bedroom with woven hammock and side daylight'
          },
          {
            type: 'video',
            src: 'assets/media/mococha-bano.mp4',
            poster: 'assets/photos/mococha-bano-poster.jpg',
            captionEs: 'Recorrido en video · Baño monolítico en tono Natural',
            captionEn: 'Video walkthrough · Monolithic bathroom in Natural tone'
          },
          {
            type: 'image',
            src: 'assets/photos/mococha-piscina-exterior.jpg',
            captionEs: 'Piscina natural y fachada exterior en continuidad mineral',
            captionEn: 'Natural pool and exterior facade in continuous mineral finish'
          }
        ],
        description: 'Residencia integral en Mocochá revestida en IKAL CHUKUM Natural. Haz clic para abrir la galería del proyecto con comedor, habitación con hamaca, video del baño y piscina exterior.',
        descriptionEn: 'Complete residence in Mocochá finished in IKAL CHUKUM Natural. Click to open the project gallery featuring the dining room, hammock bedroom, bathroom video walkthrough, and exterior pool.',
        technicalNotes: 'Sistema completo con promotor de adherencia IKAL BOND (2.5 L) y mezcla oficial de 5 L de Agua de Chukum por saco de 20 kg. En alberca, curado inicial 24–48 h y 7 días de llenado continuo.',
        technicalNotesEn: 'Complete system primed with IKAL BOND (2.5 L) and mixed at 5 L of Chukum Water per 20 kg bag. Pool shell cured per the 24–48 h initial cure and 7-day continuous water cure protocol.',
        comments: []
      },
      {
        id: 'proj-casa-playa',
        featured: true,
        title: 'Casa Playa · Residencia Costera',
        titleEn: 'Casa Playa · Coastal Residence',
        category: 'Exteriores',
        categories: ['Exteriores', 'Interiores', 'Piscinas'],
        tone: 'Natural',
        sku: 'KIT-NAT-001',
        location: 'Costa de Yucatán',
        locationEn: 'Yucatán Coast',
        credits: 'Acabado IKAL CHUKUM Natural (KIT-NAT-001) · Fachada curva, alberca con cascada e interior',
        creditsEn: 'IKAL CHUKUM Natural (KIT-NAT-001) · Curved facade, waterfall pool & interior',
        photo: 'assets/photos/casa-playa-exterior-nueva.jpg',
        gallery: [
          {
            type: 'image',
            src: 'assets/photos/casa-playa-exterior-nueva.jpg',
            captionEs: 'Fachada orgánica curva, cascada de piedra, alberca y jacuzzi en IKAL CHUKUM Natural',
            captionEn: 'Organic curved facade, stone waterfall, swimming pool, and jacuzzi in IKAL CHUKUM Natural'
          },
          {
            type: 'image',
            src: 'assets/photos/casa-playa-sala-alberca.jpg',
            captionEs: 'Sala abierta hacia la alberca con vigas de madera y muros en IKAL CHUKUM Natural',
            captionEn: 'Open-plan living room facing the pool with timber beams and IKAL CHUKUM Natural walls'
          },
          {
            type: 'image',
            src: 'assets/photos/casa-playa-interior-nueva.jpg',
            captionEs: 'Estancia interior con muros en chukum natural, madera orgánica y patio central',
            captionEn: 'Interior living space with natural chukum walls, live-edge wood, and garden courtyard'
          }
        ],
        description: 'Residencia costera de volúmenes curvos donde el acabado IKAL CHUKUM Natural unifica fachadas, terrazas, alberca con cascada, jacuzzi y estancias interiores. Haz clic para recorrer las vistas del proyecto.',
        descriptionEn: 'Coastal residence with organic curved volumes where IKAL CHUKUM Natural unifies facades, terraces, waterfall pool, jacuzzi, and interior spaces. Click to browse the project views.',
        technicalNotes: 'Aplicación sobre superficie mineral nivelada con promotor IKAL BOND (2.5 L) y pulido progresivo con llana de puntas redondeadas. En zonas expuestas al exterior se recomienda sellador o barniz mate.',
        technicalNotesEn: 'Applied over a leveled mineral substrate primed with IKAL BOND (2.5 L) and finished with progressive rounded-trowel burnishing. Matte sealer or varnish recommended on exterior-exposed zones.',
        comments: []
      },
      {
        id: 'proj-interior-verde-jade',
        featured: false,
        title: 'Residencia Interior en Verde Jade',
        titleEn: 'Interior Residence in Jade',
        category: 'Interiores',
        categories: ['Interiores', 'Baños y Spas'],
        tone: 'Verde Jade',
        sku: 'KIT-VJD-005',
        location: 'Mérida, Yucatán',
        locationEn: 'Mérida, Yucatán',
        credits: 'Acabado IKAL CHUKUM Verde Jade (KIT-VJD-005) · Sala con arco, doble altura y regadera spa',
        creditsEn: 'IKAL CHUKUM Jade (KIT-VJD-005) · Arched living room, double-height hall & spa shower',
        photo: 'assets/photos/verde-jade-sala-arco.jpg',
        gallery: [
          {
            type: 'image',
            src: 'assets/photos/verde-jade-sala-arco.jpg',
            captionEs: 'Sala abierta con arco de piedra hacia el jardín y muros en IKAL CHUKUM Verde Jade',
            captionEn: 'Open living room with stone archway to the garden and IKAL CHUKUM Jade walls'
          },
          {
            type: 'image',
            src: 'assets/photos/verde-jade-doble-altura-v2.jpg',
            captionEs: 'Estancia de doble altura y escalera escultórica revestidas en IKAL CHUKUM Verde Jade',
            captionEn: 'Double-height living hall and sculptural staircase finished in IKAL CHUKUM Jade'
          },
          {
            type: 'image',
            src: 'assets/photos/verde-jade-regadera-spa.jpg',
            captionEs: 'Regadera spa rodeada de muro vegetal vivo con paredes laterales en Verde Jade',
            captionEn: 'Tropical spa rain shower framed by a living green wall and IKAL CHUKUM Jade surfaces'
          }
        ],
        description: 'Arquitectura interior y zonas húmedas en IKAL CHUKUM Verde Jade que integran sala con arco tropical, estancia de doble altura con escalera escultórica y regadera tipo spa. Haz clic para recorrer las vistas.',
        descriptionEn: 'Interior architecture and wet areas finished in IKAL CHUKUM Jade, uniting a tropical arched living room, double-height hall with sculptural stairs, and a lush spa shower. Click to browse the views.',
        technicalNotes: 'Sobre Durock / Tablaroca, el rendimiento aproximado es de 11 a 15 m² (118 a 161 sq ft) por kit de 60 kg + 20 L.',
        technicalNotesEn: 'Over Durock / Drywall, approximate coverage is 11 to 15 m² (118 to 161 sq ft) per 60 kg + 20 L kit.',
        comments: []
      },
      {
        id: 'proj-bano-tierra-cafe',
        featured: false,
        title: 'Residencia y Baño en Pixoy Rojo',
        titleEn: 'Residence & Bathroom in Pixoy Red',
        category: 'Interiores',
        categories: ['Interiores', 'Baños y Spas'],
        tone: 'Pixoy Rojo',
        sku: 'KIT-PXR-007',
        location: 'Yucatán',
        locationEn: 'Yucatán',
        credits: 'Acabado IKAL CHUKUM Pixoy Rojo (KIT-PXR-007) · Doble altura, arcos y baño',
        creditsEn: 'IKAL CHUKUM Red (KIT-PXR-007) · Double-height living, arches & bathroom',
        photo: 'assets/photos/pixoy-rojo-doble-altura.jpg',
        gallery: [
          {
            type: 'image',
            src: 'assets/photos/pixoy-rojo-doble-altura.jpg',
            captionEs: 'Estancia de doble altura abierta al jardín con muro monumental en IKAL CHUKUM Pixoy Rojo',
            captionEn: 'Double-height living room opening to the garden with a monumental IKAL CHUKUM Red wall'
          },
          {
            type: 'image',
            src: 'assets/photos/pixoy-rojo-arcos.jpg',
            captionEs: 'Sala con arcos, nichos y óculos escultóricos revestidos en IKAL CHUKUM Pixoy Rojo',
            captionEn: 'Lounge with arches, niches, and sculptural oculus openings coated in IKAL CHUKUM Red'
          },
          {
            type: 'image',
            src: 'assets/photos/pixoy-rojo-bano.jpg',
            captionEs: 'Baño monolítico en tono Pixoy Rojo con iluminación indirecta cálida y nicho en regadera',
            captionEn: 'Monolithic bathroom in Pixoy Red with warm indirect lighting and recessed shower niche'
          }
        ],
        description: 'Arquitectura interior y zonas húmedas en tono Pixoy Rojo (KIT-PXR-007), donde la textura mineral bruñida a mano envuelve muros de doble altura, arcos, nichos y baño sin juntas. Haz clic para recorrer las vistas.',
        descriptionEn: 'Interior architecture and wet areas finished in Pixoy Red (KIT-PXR-007), where hand-burnished mineral texture wraps double-height walls, arches, niches, and a seamless bathroom. Click to browse the views.',
        technicalNotes: 'En interiores puede aplicarse una cera de acabado opcional para realzar el brillo natural, facilitar la limpieza cotidiana con agua y jabón neutro e incrementar la protección superficial.',
        technicalNotesEn: 'On interior surfaces, an optional finishing wax may be applied to enhance natural sheen, ease routine cleaning with water and neutral soap, and add surface protection.',
        comments: []
      },
      {
        id: 'proj-alberca-azul-maya',
        featured: false,
        title: 'Resistencia al Agua · Baños y Alberca en Azul Maya',
        titleEn: 'Water Resistance · Bathrooms & Pool in Mayan Blue',
        category: 'Piscinas',
        categories: ['Piscinas', 'Baños y Spas'],
        tone: 'Azul Maya',
        sku: 'KIT-AZM-004',
        location: 'Península de Yucatán',
        locationEn: 'Yucatán Peninsula',
        credits: 'Acabado IKAL CHUKUM Azul Maya (KIT-AZM-004) · Zonas húmedas, baños spa y alberca',
        creditsEn: 'IKAL CHUKUM Mayan Blue (KIT-AZM-004) · Wet zones, spa bathrooms & swimming pool',
        photo: 'assets/photos/azul-maya-bano-selva.jpg',
        gallery: [
          {
            type: 'image',
            src: 'assets/photos/azul-maya-bano-selva.jpg',
            captionEs: 'Baño spa con regadera y alberca privada integrada hacia la selva en IKAL CHUKUM Azul Maya',
            captionEn: 'Spa bathroom with rain shower and integrated plunge pool facing the jungle in IKAL CHUKUM Mayan Blue'
          },
          {
            type: 'image',
            src: 'assets/photos/azul-maya-bano-tina.jpg',
            captionEs: 'Baño monolítico con meseta continua, regadera y tina sumergida resistente al agua en Azul Maya',
            captionEn: 'Monolithic bathroom with continuous vanity, shower, and water-resistant sunken tub in Mayan Blue'
          },
          {
            type: 'image',
            src: 'assets/photos/azul-maya-alberca.jpg',
            captionEs: 'Alberca exterior con escalinata y banca sumergida revestida en IKAL CHUKUM Azul Maya',
            captionEn: 'Outdoor swimming pool with steps and submerged bench finished in IKAL CHUKUM Mayan Blue'
          }
        ],
        description: 'Proyecto diseñado para demostrar la resistencia al agua de IKAL CHUKUM Azul Maya (KIT-AZM-004) en baños monolíticos, regaderas, tinas sumergidas y albercas sin juntas. Haz clic para recorrer las vistas.',
        descriptionEn: 'Project showcasing the water resistance of IKAL CHUKUM Mayan Blue (KIT-AZM-004) across seamless monolithic bathrooms, rain showers, sunken tubs, and swimming pools. Click to browse the views.',
        technicalNotes: 'Rendimiento aproximado sobre superficies de revoco / mortero en albercas: 5 a 8 m² (54 a 86 sq ft) por kit de 3 sacos + 1 bidón. En albercas, respetar curado inicial de 24–48 h y mínimo 7 días con llenado continuo.',
        technicalNotesEn: 'Approximate coverage over stucco / mortar surfaces in swimming pools: 5 to 8 m² (54 to 86 sq ft) per 3-bag + 1-drum kit. For pools, follow the 24–48 h initial cure and minimum 7-day continuous water cure.',
        comments: []
      },
      {
        id: 'proj-muro-palo-de-rosa',
        featured: false,
        title: 'Interiores Artísticos y Relieves en Palo de Rosa',
        titleEn: 'Artistic Interiors & Reliefs in Rosewood',
        category: 'Interiores',
        categories: ['Interiores', 'Baños y Spas'],
        tone: 'Palo de Rosa',
        sku: 'KIT-PDR-003',
        location: 'Mérida, Yucatán',
        locationEn: 'Mérida, Yucatán',
        credits: 'Acabado IKAL CHUKUM Palo de Rosa (KIT-PDR-003) · Relieves, baño con arcos y estancias',
        creditsEn: 'IKAL CHUKUM Rosewood (KIT-PDR-003) · Wall reliefs, arched bathroom & living spaces',
        photo: 'assets/photos/palo-de-rosa-relieve-arbol.jpg',
        gallery: [
          {
            type: 'image',
            src: 'assets/photos/palo-de-rosa-relieve-arbol.jpg',
            captionEs: 'Muro escultórico con relieve botánico modelado a mano e iluminación rasante cálida',
            captionEn: 'Sculptural wall with hand-carved botanical relief and warm grazing lighting'
          },
          {
            type: 'image',
            src: 'assets/photos/palo-de-rosa-bano-arcos.jpg',
            captionEs: 'Baño boutique con espejos en arco retroiluminados, lavabos de piedra y jardín interior',
            captionEn: 'Boutique bathroom with backlit arched mirrors, carved stone sinks, and indoor garden'
          },
          {
            type: 'image',
            src: 'assets/photos/palo-de-rosa-estancia-oculo.jpg',
            captionEs: 'Estancia costera con columnas, nichos arqueados y plafón continuo con óculo cenital',
            captionEn: 'Coastal living space with columns, arched niches, and continuous oculus ceiling'
          },
          {
            type: 'image',
            src: 'assets/photos/palo-de-rosa-cuarto-infantil.jpg',
            captionEs: 'Habitación infantil temática con muros, plafón y detalles orgánicos en acabado mineral',
            captionEn: 'Themed children’s room with continuous mineral walls, ceiling, and organic sculptural details'
          }
        ],
        description: 'Colección de interiores de autor en tono Palo de Rosa (KIT-PDR-003) donde la iluminación rasante y el modelado artesanal en obra destacan relieves, arcos, nichos y plafones continuos. Haz clic para recorrer las vistas.',
        descriptionEn: 'Signature interior spaces in Rosewood (KIT-PDR-003) where grazing light and on-site craftsmanship highlight wall reliefs, arches, niches, and seamless ceilings. Click to browse the views.',
        technicalNotes: 'Una vez seco el acabado, se lija suavemente con lija de agua grano 220, se retira el polvo y se pasa un paño de microfibra humedecido con Agua de Chukum.',
        technicalNotesEn: 'Once dry, the surface is lightly sanded with 220-grit wet sandpaper, wiped clean, and finished with a microfiber cloth moistened with Chukum Water.',
        comments: []
      }
    ],

    blogs: [
      {
        id: 'blog-ritual-4-etapas',
        category: 'Instalación',
        title: 'El arte de aplicar IKAL CHUKUM: Proporción 15 L + 5 L, preparación y pulido progresivo',
        titleEn: 'The Art of Applying IKAL CHUKUM: The 15 L + 5 L Ratio, Preparation & Progressive Burnishing',
        readTime: '6 min lectura · Manual Oficial',
        readTimeEn: '6 min read · Official Manual',
        author: 'Equipo Técnico IKAL CHUKUM',
        date: '2026-10-10',
        image: 'assets/photos/venancio-maestro.jpg',
        pdfUrl: 'assets/docs/Ikal-Chukum-Manual-Aplicacion.pdf',
        summary: 'Procedimiento oficial para interiores y exteriores: verificación del sustrato, mezcla de 5 L de Agua de Chukum por saco de 20 kg y reserva de 5 L para el pulido y curado.',
        summaryEn: 'Official procedure for interiors and exteriors: substrate inspection, mixing 5 L of Chukum Water per 20 kg bag, and reserving 5 L for progressive burnishing and curing.',
        content: [
          '1. PREPARACIÓN DE LA SUPERFICIE (MANUAL PÁG. 6): La superficie debe encontrarse limpia, libre de polvo, sin grasas, sin pintura, sin selladores, sin humedad permanente y sin partes sueltas. Verifique también que no existan tuberías de agua caliente u otras fuentes de calor detrás del muro que generen diferencias de temperatura durante el secado. Se recomienda aplicar el promotor de adherencia IKAL BOND antes de iniciar.',
          '2. PROPORCIÓN 15 L + 5 L DEL KIT: Cada Kit IKAL CHUKUM® contiene 3 sacos de 20 kg de polvo fino y 1 bidón de 20 L de Agua de Chukum. Mezcle 1 saco de 20 kg con 5 litros de Agua de Chukum (15 litros en total para los 3 sacos). Los 5 litros restantes del bidón se reservan para el proceso posterior de pulido y curado con atomizador.',
          '3. MEZCLADO, CERNIDO Y REPOSO: Cierna o cuele el material para evitar partículas que afecten la textura. Mezcle con taladro mezclador a baja velocidad hasta obtener una pasta homogénea, cremosa y libre de grumos. Deje reposar la mezcla de 5 a 10 minutos y vuelva a batir antes de comenzar la aplicación (tiempo de vida útil en cubeta: 45 a 60 minutos).',
          '4. APLICACIÓN Y PULIDO PROGRESIVO (MANUAL PÁG. 7): Aplique con llana de acero inoxidable de puntas redondeadas, trabajando por secciones completas para evitar cortes visibles y manteniendo un espesor recomendado de 1 a 2 mm por capa. Respete el punto de fraguado y realice: (1) Primera pulida para compactar ligeramente la superficie; (2) Segunda pulida para refinar la textura y eliminar pequeñas marcas; y (3) Tercera pulida opcional para obtener una superficie más fina y uniforme.'
        ],
        contentEn: [
          '1. SURFACE PREPARATION (MANUAL PAGE 6): The substrate must be clean, dust-free, grease-free, paint-free, sealer-free, free of permanent moisture, and free of loose particles. Verify there are no hot-water pipes or heat sources behind the wall that could cause temperature differentials during drying. Applying IKAL BOND adhesion promoter is recommended prior to coating.',
          '2. THE 15 L + 5 L KIT RATIO: Each IKAL CHUKUM® Kit includes three 20 kg bags of fine powder and one 20 L drum of Chukum Water. Mix one 20 kg bag with 5 liters of Chukum Water (15 liters total across the 3 bags). The remaining 5 liters in the drum are reserved for misting during progressive burnishing and curing.',
          '3. MIXING, SIEVING & RESTING: Sieve or strain the mixture to remove any particles that could affect texture. Mix with a low-speed paddle mixer until homogeneous, creamy, and lump-free. Let the mixture rest for 5 to 10 minutes, then remix briefly before application (working pot life: 45 to 60 minutes).',
          '4. COMPLETE SECTIONS & PROGRESSIVE BURNISHING (MANUAL PAGE 7): Apply with a rounded-edge stainless steel trowel across complete wall sections to avoid visible joints, maintaining a recommended thickness of 1 to 2 mm per coat. Wait for the initial setting point and perform: (1) First burnish to lightly compact the surface; (2) Second burnish to refine texture and remove minor trowel marks; and (3) Optional third burnish for a finer, more uniform architectural finish.'
        ],
        comments: []
      },
      {
        id: 'blog-chukum-bajo-el-agua',
        category: 'Instalación',
        title: 'Manual Oficial de Albercas, Jacuzzis y Espejos de Agua: Curado inicial (24–48 h) y curado con agua (7 días)',
        titleEn: 'Official Pool, Jacuzzi & Water Feature Manual: Initial Curing (24–48 h), Continuous Filling & 7-Day Water Cure',
        readTime: '6 min lectura · Manual de Albercas',
        readTimeEn: '6 min read · Official Pool Manual',
        author: 'Equipo Técnico IKAL CHUKUM',
        date: '2026-10-16',
        image: 'assets/photos/piscina-casa-mococha.jpg',
        pdfUrl: 'assets/docs/Ficha-Tecnica-Saco-Ikal-Chukum.pdf',
        summary: 'Protocolo paso a paso del Manual de Albercas: condiciones ambientales (10 °C a 35 °C), espera de 24 a 48 horas antes de llenar, llenado continuo y mínimo 7 días con la alberca llena antes de operar.',
        summaryEn: 'Step-by-step protocol from the Official Pool Manual: ambient conditions (10 °C to 35 °C), 24-to-48-hour initial wait before filling, continuous filling, and a minimum of 7 days with the pool full before operation.',
        content: [
          '1. SUSTRATOS COMPATIBLES Y RENDIMIENTO: En albercas, jacuzzis y espejos de agua, IKAL CHUKUM se aplica sobre concreto estructural, mortero cemento-arena o aplanados nuevos que sean estructuralmente estables y estén completamente fraguados. El rendimiento aproximado en revoco y albercas es de 5 a 8 m² (54 a 86 sq ft) por kit, dependiendo de la absorción y uniformidad del sustrato.',
          '2. CONDICIONES DE APLICACIÓN Y PULIDO: Se recomienda aplicar con temperatura ambiente entre 10 °C y 35 °C, sin lluvia, evitando sol directo intenso o viento excesivo mientras el material permanece fresco. Trabaje por secciones continuas y realice hasta tres pulidas con llana inoxidable de puntas redondas durante el fraguado para cerrar el poro.',
          '3. CURADO INICIAL ANTES DEL LLENADO (24 A 48 HORAS): Una vez terminada la aplicación, espere 24 horas antes de llenar la alberca cuando existan buenas condiciones climáticas. Si la temperatura es baja, existe poca exposición solar o alta humedad ambiental, espere 48 horas antes del llenado. No permita tránsito sobre la superficie durante este periodo.',
          '4. LLENADO CONTINUO Y CURADO CON AGUA (MÍNIMO 7 DÍAS): Realice el llenado de manera continua hasta alcanzar el nivel de operación, evitando detener el proceso para prevenir marcas o diferencias visibles. Una vez llena la alberca, jacuzzi o espejo de agua, mantenga mínimo 7 días con la alberca llena de forma continua sin vaciarla parcialmente ni provocar cambios bruscos de nivel.',
          '5. PUESTA EN OPERACIÓN Y BALANCE QUÍMICO: Concluido el curado con agua de 7 días, verifique el sistema de filtrado y ajuste gradualmente los parámetros recomendados: pH entre 7.2 y 7.6, alcalinidad total de 80 a 120 ppm, dureza de calcio de 200 a 400 ppm y cloro libre de 1 a 3 ppm. Nunca vierta ácido o cloro concentrado directamente sobre el acabado ni utilice cepillos metálicos.'
        ],
        contentEn: [
          '1. COMPATIBLE SUBSTRATES & COVERAGE: For swimming pools, jacuzzis, and water features, IKAL CHUKUM is applied over structural concrete, cement-sand mortar, or new renders that are structurally sound and fully cured. Approximate coverage on stucco and pools is 5 to 8 m² (54 to 86 sq ft) per kit, depending on substrate porosity and uniformity.',
          '2. AMBIENT CONDITIONS & BURNISHING: Apply when ambient temperatures are between 10 °C and 35 °C (50 °F–95 °F), without rain, avoiding intense direct sunlight or strong winds while the plaster is fresh. Work in continuous sections and perform up to three burnishing passes with a rounded-edge stainless steel trowel during setting to close the surface pore.',
          '3. INITIAL CURING BEFORE FILLING (24 TO 48 HOURS): Once application is complete, wait 24 hours before filling the pool under favorable weather conditions. If temperatures are low, sunlight is limited, or ambient humidity is high, wait 48 hours before filling. Do not allow foot traffic on the surface during this initial curing window.',
          '4. CONTINUOUS FILLING & WATER CURING (MINIMUM 7 DAYS): Fill the pool continuously until reaching operating level; avoid stopping the fill for long periods to prevent waterlines or visible marks. Once filled, keep the pool, jacuzzi, or water feature full for a minimum of 7 continuous days without partial draining or sudden water-level changes.',
          '5. COMMISSIONING & WATER CHEMISTRY: After the 7-day water cure, verify filtration and gradually adjust water chemistry within recommended ranges: pH 7.2–7.6, total alkalinity 80–120 ppm, calcium hardness 200–400 ppm, and free chlorine 1–3 ppm. Never pour concentrated acid or chlorine directly onto the finish, and avoid wire brushes or abrasive tools.'
        ],
        comments: []
      },
      {
        id: 'blog-caso-casa-playa',
        category: 'Proyectos',
        title: 'Arquitectura Costera: Continuidad entre estancias interiores, baños y terrazas exteriores',
        titleEn: 'Coastal Architecture: Continuity Across Interior Living Spaces, Bathrooms & Exterior Terraces',
        readTime: '4 min lectura · Caso Arquitectónico',
        readTimeEn: '4 min read · Architectural Case',
        author: 'Consejo Editorial IKAL',
        date: '2026-10-24',
        image: 'assets/photos/casa-playa-fachada.jpg',
        pdfUrl: 'assets/docs/Ikal-Chukum-Manual-Aplicacion.pdf',
        summary: 'Cómo un mismo acabado mineral en tono Natural integra muros interiores, plafones curvos, baños y terrazas frente a la costa.',
        summaryEn: 'How a single mineral finish in the Natural tone integrates interior walls, curved ceilings, bathrooms, and coastal terraces.',
        content: [
          'CONTINUIDAD INTERIOR Y EXTERIOR: En proyectos costeros como Casa Playa, el acabado IKAL CHUKUM Natural permite mantener una misma superficie continua desde la estancia interior del óculo y los baños hasta las terrazas escalonadas y el vaso de la alberca.',
          'TRABAJO POR SECCIONES COMPLETAS: Para lograr superficies monolíticas sin cortes visibles, el material se extiende con llana inoxidable de puntas redondeadas completando cada paño antes de continuar con el siguiente.',
          'PROTECCIÓN SEGÚN EL USO: Mientras que en muros interiores puede dejarse al natural o recibir una cera opcional, en fachadas expuestas al ambiente marino se recomienda aplicar barniz mate para exteriores una vez concluido el curado.'
        ],
        contentEn: [
          'INTERIOR AND EXTERIOR CONTINUITY: In coastal projects such as Casa Playa, the IKAL CHUKUM Natural finish maintains a continuous mineral reading from the interior oculus living room and bathrooms out to the stepped terraces and pool shell.',
          'WORKING IN COMPLETE SECTIONS: To achieve monolithic surfaces without visible seams, the finish is spread with a rounded-edge stainless steel trowel, completing each full wall section before moving to the next.',
          'USE-SPECIFIC PROTECTION: While interior walls may remain natural or receive an optional finishing wax, weather-exposed coastal facades should be protected with a matte exterior varnish once curing is complete.'
        ],
        comments: []
      },
      {
        id: 'blog-tips-eleccion-tono',
        category: 'Tips e Ideas',
        title: 'Guía de Especificación: Cómo elegir el tono y calcular el rendimiento según tu sustrato',
        titleEn: 'Specification Guide: Choosing Your Finish Tone & Estimating Coverage by Substrate',
        readTime: '5 min lectura · Especificación',
        readTimeEn: '5 min read · Specification Guide',
        author: 'Equipo Técnico IKAL',
        date: '2026-11-02',
        image: 'assets/photos/vasijas-9-colores.jpg',
        pdfUrl: 'assets/docs/Ficha-Tecnica-Saco-Ikal-Chukum.pdf',
        summary: 'Recomendaciones para seleccionar entre los 9 tonos del catálogo oficial y planificar el consumo de material en tablaroca, masilla o revoco.',
        summaryEn: 'Recommendations for selecting among the 9 official catalog tones and planning material consumption over drywall, skim coat, or stucco.',
        content: [
          'LOS 9 TONOS DEL CATÁLOGO OFICIAL: El sistema cuenta con 9 acabados con código SKU individual: Natural (KIT-NAT-001), Gris (KIT-GRS-002), Palo de Rosa (KIT-PDR-003), Azul Maya (KIT-AZM-004), Verde Jade (KIT-VJD-005), Amarillo Hacienda (KIT-AMH-006), Pixoy Rojo (KIT-PXR-007), Negro (KIT-NGR-008) y Tierra (KIT-TRA-009).',
          'RENDIMIENTOS APROXIMADOS POR KIT (60 KG + 20 L): En Durock / Tablaroca cada kit rinde de 11 a 15 m² (118 a 161 sq ft); en Masilla / Superficie lisa rinde de 8 a 11 m² (86 a 118 sq ft); y en Revoco / Mortero de cemento rinde de 5 a 8 m² (54 a 86 sq ft). Estas son medidas aproximadas.',
          'MUESTRA PREVIA EN OBRA: Al tratarse de un acabado mineral natural, se recomienda realizar una aplicación de prueba en obra para validar el tono bajo la iluminación real del proyecto.'
        ],
        contentEn: [
          'THE 9 OFFICIAL CATALOG FINISHES: The system offers 9 finishes with individual SKU codes: Natural (KIT-NAT-001), Grey (KIT-GRS-002), Rosewood (KIT-PDR-003), Mayan Blue (KIT-AZM-004), Jade (KIT-VJD-005), Amarillo Hacienda (KIT-AMH-006), Red / Pixoy (KIT-PXR-007), Black (KIT-NGR-008), and Terra (KIT-TRA-009).',
          'APPROXIMATE COVERAGE PER KIT (60 KG + 20 L): Over Durock / Drywall each kit covers 11 to 15 m² (118–161 sq ft); over Skim Coat / Smooth Plaster it covers 8 to 11 m² (86–118 sq ft); and over Stucco / Cement Plaster it covers 5 to 8 m² (54–86 sq ft). These are approximate measurements.',
          'ON-SITE TEST SAMPLE: Because IKAL CHUKUM is a natural mineral finish, performing an on-site test sample is recommended to evaluate the final tone under actual project lighting.'
        ],
        comments: []
      },
      {
        id: 'blog-mantenimiento-proteccion',
        category: 'Tips e Ideas',
        title: 'Protección y mantenimiento según el Manual Oficial: Interiores, exteriores y limpieza neutra',
        titleEn: 'Protection & Maintenance per the Official Manual: Interiors, Exteriors & Neutral Cleaning',
        readTime: '3 min lectura · Manual Pág. 8',
        readTimeEn: '3 min read · Manual Page 8',
        author: 'Soporte Técnico IKAL CHUKUM',
        date: '2026-11-08',
        image: 'assets/photos/bano-cafe-chukum.jpg',
        pdfUrl: 'assets/docs/Ikal-Chukum-Manual-Aplicacion.pdf',
        summary: 'Recomendaciones de la página 8 del Manual de Aplicación: cera opcional en interiores, protección en exteriores y qué productos evitar en la limpieza.',
        summaryEn: 'Recommendations from page 8 of the Application Manual: optional interior wax, exterior sealers, and products to avoid during routine cleaning.',
        content: [
          'ACABADO FINAL Y PROTECCIÓN EN INTERIORES (MANUAL PÁG. 8): Una vez seco el acabado, puede lijarse suavemente con lija de agua grano 220, retirar el polvo y pasar un paño de microfibra ligeramente humedecido con Agua de Chukum. Como acabado opcional en interiores, puede aplicarse cera de acabado para realzar el brillo natural, facilitar la limpieza e incrementar la protección superficial.',
          'PROTECCIÓN EN EXTERIORES: Para aplicaciones expuestas a la intemperie, el Manual recomienda proteger el acabado una vez finalizado el curado mediante barniz mate para exteriores o cera para pisos de alta resistencia.',
          'LIMPIEZA Y PRODUCTOS A EVITAR: Limpie únicamente con agua limpia, jabón neutro y paño de microfibra o esponja suave. Evite utilizar productos abrasivos, ácidos, solventes fuertes o cepillos metálicos.'
        ],
        contentEn: [
          'FINAL FINISH & INTERIOR PROTECTION (MANUAL PAGE 8): Once completely dry, the surface may be lightly sanded with 220-grit wet sandpaper, wiped free of dust, and gone over with a microfiber cloth lightly moistened with Chukum Water. As an optional interior step, a finishing wax can be applied to enhance natural sheen, ease cleaning, and increase surface protection.',
          'EXTERIOR PROTECTION: For weather-exposed surfaces, the Manual recommends protecting the cured finish with a matte exterior varnish or high-resistance floor wax.',
          'ROUTINE CLEANING & PRODUCTS TO AVOID: Clean only with clean water, neutral soap, and a microfiber cloth or soft sponge. Avoid abrasive cleaners, acids, harsh solvents, and wire brushes.'
        ],
        comments: []
      },
      {
        id: 'blog-videos-maestro-venancio',
        category: 'Videos',
        title: 'Audio-Guía de Aplicación: Los 7 episodios sobre preparación, mezcla y pulido',
        titleEn: 'Audio Application Guide: 7 Episodes on Substrate Prep, Mixing & Burnishing',
        readTime: 'Serie de 7 episodios · Audio & Video',
        readTimeEn: '7-episode series · Audio & Video',
        author: 'Academia IKAL CHUKUM',
        date: '2026-11-12',
        image: 'assets/products/kit-kraft-mesa.png',
        pdfUrl: 'assets/docs/Ikal-Chukum-Manual-Aplicacion.pdf',
        summary: 'Recorrido sonoro de 7 pasos para acompañar la preparación de la superficie, el puente adherente, la proporción 15 L + 5 L, las capas base y el pulido con lija 220.',
        summaryEn: 'A 7-step audio walkthrough covering substrate preparation, bonding primer, the 15 L + 5 L ratio, base coats, and 220-grit wet sanding.',
        content: [
          'EPISODIO 1 · CADA PROYECTO ES ÚNICO: Diagnóstico de la absorción, firmeza y limpieza del sustrato antes de preparar la mezcla.',
          'EPISODIO 2 · EL PUENTE ADHERENTE IKAL BOND: Aplicación uniforme sobre superficies limpias y secas para favorecer la adherencia.',
          'EPISODIO 3 · LA FÓRMULA IKAL CHUKUM: Mezcla de 5 L de Agua de Chukum por saco de 20 kg, cernido, reposo y reserva de 5 L para curado.',
          'EPISODIOS 4, 5, 6 Y 7 · BASE, SEGUNDA CAPA, LIJA DE AGUA 220 Y CUIDADO FINAL: Aplicación por secciones completas con llana de puntas redondeadas, tiempos de fraguado y pulido progresivo.'
        ],
        contentEn: [
          'EPISODE 1 · EVERY PROJECT IS UNIQUE: Evaluating substrate absorption, soundness, and cleanliness before mixing.',
          'EPISODE 2 · IKAL BOND ADHESION PROMOTER: Uniform application over clean, dry surfaces to promote mechanical and chemical bonding.',
          'EPISODE 3 · THE IKAL CHUKUM FORMULA: Mixing 5 L of Chukum Water per 20 kg bag, sieving, resting, and reserving 5 L for misting and curing.',
          'EPISODES 4, 5, 6 & 7 · BASE COAT, SECOND COAT, 220-GRIT WET SANDING & FINAL CARE: Working across complete sections with a rounded-edge trowel, respecting setting times, and progressive burnishing.'
        ],
        comments: []
      }
    ],

    discussions: [
      {
        id: 'disc-protocolo-albercas',
        kind: 'Guía de Albercas',
        role: 'Manual Oficial IKAL',
        authorName: 'Equipo Técnico IKAL CHUKUM',
        category: 'Piscinas',
        tone: 'Natural',
        title: 'Plazos oficiales de curado inicial (24–48 h) y curado con agua (7 días) en albercas',
        description: 'Tras la última pulida en albercas, espere 24 horas antes de llenar cuando existan buenas condiciones climáticas (48 horas si hay baja temperatura, poca exposición solar o alta humedad). Realice el llenado de forma continua sin pausas y mantenga mínimo 7 días con la alberca llena antes de ajustar parámetros químicos.',
        date: '2026-11-15',
        comments: []
      },
      {
        id: 'disc-preparacion-muros',
        kind: 'Guía de Interiores y Exteriores',
        role: 'Manual Oficial IKAL',
        authorName: 'Equipo Técnico IKAL CHUKUM',
        category: 'Interiores',
        tone: 'Natural',
        title: 'Verificación de fuentes de calor y cernido de la mezcla antes de aplicar',
        description: 'Antes de iniciar en muros interiores, verifique que no existan tuberías de agua caliente detrás del muro que generen diferencias de temperatura durante el secado, y cierna siempre la mezcla para asegurar una textura uniforme.',
        date: '2026-11-10',
        comments: []
      }
    ]
  };

  const STORAGE_KEY = 'ikal_chukum_public_v2026_albums_v9';
  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(INITIAL_STATE);
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.projects) || !Array.isArray(parsed.blogs)) {
        return structuredClone(INITIAL_STATE);
      }
      return {
        ...structuredClone(INITIAL_STATE),
        ...parsed
      };
    } catch (e) {
      return structuredClone(INITIAL_STATE);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function reportStatus(msg) {
    const el = byId('hub-status');
    if (el) {
      el.textContent = msg;
      el.hidden = !msg;
    }
  }

  // ==========================================================================
  // 1. ENRUTADOR MULTIPÁGINA + TRADUCTOR BILINGÜE INTEGRAL (🇲🇽 MX ⟷ 🇺🇸 USA)
  // ==========================================================================
  function navigateToPage(pageId, pushHash = true) {
    const validPages = ['home', 'galeria', 'blog', 'cotizador', 'comunidad'];
    const target = validPages.includes(pageId) ? pageId : 'home';
    currentPage = target;

    document.querySelectorAll('.page-view').forEach((view) => {
      const active = view.id === `page-${target}`;
      view.classList.toggle('is-active', active);
    });

    document.querySelectorAll('.site-nav [data-nav-page]').forEach((btn) => {
      const active = btn.dataset.navPage === target;
      btn.classList.toggle('is-current', active);
    });

    const nav = byId('site-nav');
    const menuBtn = byId('menu-toggle');
    if (nav && nav.classList.contains('open')) {
      nav.classList.remove('open');
      if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    }

    if (pushHash) {
      try {
        history.replaceState(null, '', `#${target}`);
      } catch (e) {}
    }

    trackEvent('page_view', {
      page: target,
      page_path: `/#${target}`,
      page_title: `IKAL CHUKUM · ${target}`
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function detectInitialRegion() {
    try {
      const params = new URLSearchParams(window.location.search);
      const qReg = (params.get('region') || '').toLowerCase();
      if (qReg === 'mx' || qReg === 'mexico') return 'mx';
      if (qReg === 'usa' || qReg === 'us' || qReg === 'en') return 'usa';

      const saved = localStorage.getItem('ikal_region_mode_v3');
      if (saved === 'usa' || saved === 'mx') return saved;
    } catch (e) {}
    return 'mx';
  }

  function applyHeroScaleCopy(scaleKey) {
    const key = HERO_SCALES[scaleKey] ? scaleKey : 'espacio';
    currentHeroScale = key;
    const cfg = HERO_SCALES[key];
    const isUsa = currentRegion === 'usa';
    const langCopy = isUsa ? cfg.en : cfg.es;

    const heroSection = byId('hero-section');
    if (heroSection) heroSection.setAttribute('data-active-scale', key);

    document.querySelectorAll('[data-hero-scale]').forEach((b) => {
      const active = b.dataset.heroScale === key;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', String(active));
    });

    const stageImg = byId('hero-stage-img');
    const bgVideo = byId('hero-bg-video');
    if (stageImg) {
      stageImg.src = cfg.image;
      stageImg.alt = isUsa ? cfg.altEn : cfg.altEs;
      // Si el video de fondo está activo, mantenemos el video como fondo principal
      stageImg.style.opacity = bgVideo ? '0' : '1';
    }

    setText('hero-stage-badge', langCopy.badge);
    setText('hero-stage-spec', langCopy.spec);
    setText('hero-stage-eyebrow', langCopy.eyebrow);
    setText('hero-stage-caption', langCopy.caption);
  }

  function applyLabModeCopy(modeKey) {
    const key = LAB_MODES[modeKey] ? modeKey : 'seco';
    currentLabMode = key;
    const isUsa = currentRegion === 'usa';
    const copy = isUsa ? LAB_MODES[key].en : LAB_MODES[key].es;

    setText('lab-hud-left', copy.hudLeft);
    setText('lab-hud-right', copy.hudRight);
    if (copy.leftSmall) setText('curtain-left-small', copy.leftSmall);
    if (copy.rightSmall) setText('curtain-right-small', copy.rightSmall);
    setText('curtain-left-title', copy.leftTitle);
    setText('curtain-right-title', copy.rightTitle);
    setText('lab-fact', copy.fact);
  }

  function setRegion(region) {
    currentRegion = region === 'usa' ? 'usa' : 'mx';
    const isUsa = currentRegion === 'usa';
    document.body.setAttribute('data-region', currentRegion);
    document.documentElement.setAttribute('lang', isUsa ? 'en' : 'es');

    try {
      localStorage.setItem('ikal_region_mode_v3', currentRegion);
    } catch (e) {}

    document.querySelectorAll('[data-set-region]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.setRegion === currentRegion);
    });

    // 1. NAVEGACIÓN Y HEADER
    setText('nav-btn-home', isUsa ? 'Home' : 'Inicio');
    setText('nav-btn-galeria', isUsa ? 'Gallery' : 'Galería');
    setText('nav-btn-blog', isUsa ? 'Blog & Guides' : 'Blog & Videos');
    setText('nav-btn-cotizador', isUsa ? 'Calculator' : 'Cotizador');
    setText('nav-comunidad-label', isUsa ? 'Living Archive' : 'Archivo Vivo');
    setText('header-cta-btn', isUsa ? 'Get a quote' : 'Cotizar mi proyecto');

    // 2. PORTADA ("Elaborado en Yucatán" una sola vez, en el párrafo)
    setText('geo-detect-text', isUsa ? '🇺🇸 Handcrafted mineral finish' : '🇲🇽 Acabado mineral artesanal');
    setText('hero-coords-pill', isUsa ? 'Miami, FL · Nationwide U.S. Shipping' : 'Mérida · Envíos a todo México');
    setText('hero-brand-kicker', isUsa ? 'IKAL CHUKUM® · SPIRIT OF CHUKUM' : 'IKAL CHUKUM® · EL ESPÍRITU DEL CHUKUM');
    setText('hero-region-subtitle', isUsa ? 'Mineral finish with chukum extract' : 'Acabado mineral con extracto de chukum');

    setHtml(
      'hero-main-heading',
      isUsa
        ? 'IKAL CHUKUM<br><span style="font-size:0.74em;display:inline-block;margin-top:6px">Artisanal <em>beauty.</em><br>Energetic harmony.</span>'
        : 'IKAL CHUKUM<br><span style="font-size:0.74em;display:inline-block;margin-top:6px">Belleza <em>artesanal.</em><br>Armonía energética.</span>'
    );

    setText(
      'hero-lead-copy',
      isUsa
        ? 'IKAL CHUKUM is a mineral finish with Chukum extract, crafted in Yucatán with inspiration from Maya culture and artisanal manufacturing for walls, swimming pools, and water mirrors. Hand application gives every surface a unique texture. In space, it flows continuously across walls, niches, and curves. Underwater, the Natural tone turns turquoise, like a cenote.'
        : 'IKAL CHUKUM es un acabado mineral con extracto de Chukum, elaborado en Yucatán con inspiración de la cultura Maya y fabricación artesanal para muros, albercas y espejos de agua. La aplicación a mano le da a cada superficie una textura única. En el espacio, corre continuo sobre muros, nichos y curvas. Bajo el agua, el tono Natural se vuelve turquesa, como un cenote.'
    );

    setText('hero-primary-cta', isUsa ? 'Get a quote' : 'Cotizar mi proyecto');
    setText('hero-secondary-cta', isUsa ? 'Explore finishes' : 'Ver acabados');
    setText('hero-tertiary-cta', isUsa ? 'View gallery' : 'Ver galería');
    setText('hero-stage-link', isUsa ? 'Explore finishes ↓' : 'Explorar acabados ↓');

    // Las 3 tarjetas de portada con Vista · Título · Texto
    setText('dock-1-view', isUsa ? 'Up close' : 'De cerca');
    setText('dock-1-strong', isUsa ? 'The mark of the trowel' : 'La huella de la llana');
    setText(
      'dock-1-sub',
      isUsa
        ? 'Hand application leaves subtle variations of texture and tone on the surface.'
        : 'La aplicación a mano deja variaciones sutiles de textura y tono en la superficie.'
    );

    setText('dock-2-view', isUsa ? 'In space' : 'En el espacio');
    setText('dock-2-strong', isUsa ? 'Continuity across walls, niches, and curves' : 'Continuidad en muros, nichos y curvas');
    setText(
      'dock-2-sub',
      isUsa
        ? 'The finish follows the geometry of the space and visually unifies walls, niches, and curves.'
        : 'El acabado sigue la geometría del espacio y unifica visualmente muros, nichos y curvas.'
    );

    setText('dock-3-view', isUsa ? 'Underwater' : 'Bajo el agua');
    setText('dock-3-strong', isUsa ? 'The nuances of a cenote' : 'Los matices de un cenote');
    setText(
      'dock-3-sub',
      isUsa
        ? 'In swimming pools and water features, the Natural tone can acquire turquoise nuances reminiscent of the cenotes of Yucatán.'
        : 'En albercas y espejos de agua, el tono Natural puede adquirir matices turquesa que recuerdan a los cenotes de Yucatán.'
    );

    // 3. CINTA DE 4 ESPECIFICACIONES (Sin numeración redundante ni notas de duda)
    setText('ticker-1-label', isUsa ? 'Kit Presentation' : 'Presentación por Kit');
    setText('ticker-1-val', '60 kg + 20 L');
    setText(
      'ticker-1-sub',
      isUsa
        ? 'Three 20 kg (44 lb) bags of fine powder + one 20 L (5.28 Gal) drum of Chukum Water'
        : '3 sacos de 20 kg (132 lbs) de polvo fino + 1 bidón de 20 L (5.28 Gal) de Agua de Chukum'
    );

    setText('ticker-2-label', isUsa ? 'Official Mixing Ratio' : 'Proporción Oficial');
    setText('ticker-2-val', '15 L + 5 L');
    setText(
      'ticker-2-sub',
      isUsa
        ? '5 L of Chukum Water per 20 kg bag for mixing + 5 L reserved for burnishing and curing'
        : '5 L de Agua de Chukum por saco de 20 kg en mezcla + 5 L reservados para pulido y curado'
    );

    setText('ticker-3-label', isUsa ? 'Estimated Coverage / Kit' : 'Rendimiento Estimado / Kit');
    setText('ticker-coverage-val', isUsa ? '54 – 161 sq ft' : '5 – 15 m²');
    setText(
      'ticker-coverage-sub',
      isUsa
        ? 'Durock 118–161 sq ft (11–15 m²) · Skim Coat 86–118 sq ft (8–11 m²) · Stucco 54–86 sq ft (5–8 m²)'
        : 'Durock 11–15 m² (118–161 sq ft) · Masilla 8–11 m² (86–118 sq ft) · Revoco 5–8 m² (54–86 sq ft)'
    );

    setText('ticker-region-label', isUsa ? 'Project Support' : 'Atención a Proyectos');
    setText('ticker-region-val', isUsa ? 'U.S. & Mexico' : 'México & EE.UU.');
    setText(
      'ticker-region-sub',
      isUsa
        ? 'Direct support via WhatsApp and project orders through app.ikalchukum.com'
        : 'Asesoría directa por WhatsApp y acceso a pedidos en app.ikalchukum.com'
    );
    setText('ticker-link-contact', isUsa ? 'Contact & Shipping ↓' : 'Contacto y Envíos ↓');
    setText('ticker-link-wa', isUsa ? 'WhatsApp ↗' : 'WhatsApp ↗');
    setText('ticker-link-app', isUsa ? 'Client App ↗' : 'App ↗');

    // 4. SECCIÓN VISOR INTERACTIVO Y TRÍPTICO
    setText('esencia-eyebrow', isUsa ? 'DRY AND SUBMERGED BEHAVIOR' : 'COMPORTAMIENTO EN SECO Y SUMERGIDO');
    setHtml(
      'esencia-heading',
      isUsa
        ? 'From the mark of the trowel<br>to its reflection <em>underwater.</em>'
        : 'De la huella de la llana<br>al reflejo <em>bajo el agua.</em>'
    );
    setHtml(
      'esencia-note',
      isUsa
        ? 'Drag the interactive curtain to compare the dry finish with its submerged appearance, activate the <strong>4× Loupe</strong> to inspect the mineral grain, or shift the daylight schedule.'
        : 'Desliza la cortina interactiva para comparar el acabado en seco y sumergido, activa la <strong>Lupa 4×</strong> para observar la veta mineral o cambia el horario de luz solar.'
    );
    setText('lab-brand-pill', isUsa ? '● IKAL CHUKUM® INTERACTIVE VIEWER' : '● VISOR INTERACTIVO IKAL CHUKUM®');
    setText('solar-label', isUsa ? 'DAYLIGHT:' : 'LUZ DEL DÍA:');
    setText('solar-btn-alba', isUsa ? '07:00 Dawn' : '07:00 Alba');
    setText('solar-btn-cenit', isUsa ? '13:00 Zenith' : '13:00 Cenit');
    setText('solar-btn-atardecer', isUsa ? '18:30 Sunset' : '18:30 Atardecer');
    setText('solar-btn-noche', isUsa ? '21:00 Warm Light' : '21:00 Cálida');
    setText('curtain-left-small', isUsa ? 'LEFT · UNDERWATER' : 'IZQUIERDA · BAJO EL AGUA');
    setText('curtain-right-small', isUsa ? 'RIGHT · DRY SURFACE' : 'DERECHA · EN SECO');
    setText('curtain-knob-label', isUsa ? '◄ ► DRAG' : '◄ ► DESLIZAR');
    setText('lab-btn-seco', isUsa ? 'Water ↔ Dry Curtain' : 'Cortina Agua ↔ Seco');
    setText('lab-btn-macro', isUsa ? '4× Macro Loupe' : 'Lupa Macro 4×');
    setText('lab-btn-agua', isUsa ? 'Pools & Water' : 'Albercas y Agua');
    setText('lab-btn-espacio', isUsa ? 'Interior ↔ Exterior' : 'Interior ↔ Exterior');

    setText('trip-1-idx', isUsa ? 'UP CLOSE' : 'DE CERCA');
    setText('trip-1-tag', isUsa ? '1:1 Macro Scale' : 'Escala Macro 1:1');
    setText('trip-1-title', isUsa ? 'The mark of the trowel' : 'La huella de la llana');
    setText(
      'trip-1-desc',
      isUsa
        ? 'Hand application leaves subtle variations of texture and tone on the surface.'
        : 'La aplicación a mano deja variaciones sutiles de textura y tono en la superficie.'
    );
    setHtml(
      'trip-1-spec1',
      isUsa
        ? '<strong>Natural extract:</strong> ~0.8% total solids (saponins, polyphenols, tannins, and minerals)'
        : '<strong>Extracto natural:</strong> ~0.8 % de sólidos (saponinas, polifenoles, taninos y minerales)'
    );
    setHtml(
      'trip-1-spec2',
      isUsa
        ? '<strong>Burnishing:</strong> Up to three passes with a rounded-edge stainless steel trowel'
        : '<strong>Pulido:</strong> Hasta tres pasadas con llana inoxidable de puntas redondas'
    );

    setText('trip-2-idx', isUsa ? 'IN SPACE' : 'EN EL ESPACIO');
    setText('trip-2-tag', isUsa ? 'Continuous surface' : 'Superficie continua');
    setText('trip-2-title', isUsa ? 'Continuity across walls, niches, and curves' : 'Continuidad en muros, nichos y curvas');
    setText(
      'trip-2-desc',
      isUsa
        ? 'The finish follows the geometry of the space and visually unifies walls, niches, and curves.'
        : 'El acabado sigue la geometría del espacio y unifica visualmente muros, nichos y curvas.'
    );
    setHtml(
      'trip-2-spec1',
      isUsa
        ? '<strong>Substrates:</strong> Drywall, Durock, concrete, mortar, and skim coat'
        : '<strong>Sustratos:</strong> Tablaroca, Durock, concreto, mortero y masilla'
    );
    setHtml(
      'trip-2-spec2',
      isUsa
        ? '<strong>Adhesion promoter:</strong> IKAL BOND (2.5 L)'
        : '<strong>Promotor de adherencia:</strong> IKAL BOND (2.5 L)'
    );

    setText('trip-3-idx', isUsa ? 'UNDERWATER' : 'BAJO EL AGUA');
    setText('trip-3-tag', isUsa ? 'Pools & Water Mirrors' : 'Albercas y Espejos de Agua');
    setText('trip-3-title', isUsa ? 'The nuances of a cenote' : 'Los matices de un cenote');
    setText(
      'trip-3-desc',
      isUsa
        ? 'In swimming pools and water features, the Natural tone can acquire turquoise nuances reminiscent of the cenotes of Yucatán.'
        : 'En albercas y espejos de agua, el tono Natural puede adquirir matices turquesa que recuerdan a los cenotes de Yucatán.'
    );
    setHtml(
      'trip-3-spec1',
      isUsa
        ? '<strong>Initial curing:</strong> Wait 24 h in favorable weather (48 h in low temperature or high humidity) before filling.'
        : '<strong>Curado inicial:</strong> Espera 24 h con buen clima (48 h con baja temperatura o alta humedad) antes de llenar.'
    );
    setHtml(
      'trip-3-spec2',
      isUsa
        ? '<strong>Water curing:</strong> Continuous filling and a minimum of 7 days with the pool full before operation.'
        : '<strong>Curado con agua:</strong> Llenado continuo y mínimo 7 días con la alberca llena antes de operar.'
    );

    // 5. SECCIÓN VISOR DE ACABADOS (9 tonos con SKU confirmado)
    setText('colors-eyebrow', isUsa ? 'EXPLORE FINISHES · MINERAL PALETTE' : 'EXPLORAR ACABADOS · PALETA MINERAL');
    setHtml(
      'colors-heading',
      isUsa
        ? 'The palette of the earth.<br>Your own <em style="color:var(--jade-bright)">nature.</em>'
        : 'La paleta de la tierra.<br>Tu propia <em style="color:var(--jade-bright)">naturaleza.</em>'
    );
    setText(
      'colors-region-note',
      isUsa
        ? 'Nine official mineral finishes with individual SKU codes. Because IKAL CHUKUM is a natural, hand-applied finish, tone and veining develop subtle variations with light and burnishing.'
        : 'Nueve acabados minerales de catálogo con código SKU individual. Al tratarse de un acabado natural aplicado a mano, el tono y las vetas presentan variaciones sutiles según la luz y el bruñido.'
    );
    setText('toggle-view-macro', isUsa ? 'Macro Texture' : 'Textura Macro');
    setText('toggle-view-space', isUsa ? 'In Architecture' : 'En arquitectura');
    setText('toggle-view-water', isUsa ? 'In Water' : 'En agua');
    setText('swatches-label', isUsa ? 'SELECT A CATALOG FINISH' : 'SELECCIONA UN ACABADO DEL CATÁLOGO');
    setText(
      'color-sample-footnote',
      isUsa
        ? 'Macro photography of a hand-burnished sample. An on-site test sample is recommended prior to full application, as substrate porosity, light, and technique influence the final result.'
        : 'Fotografía macro de muestra real bruñida a mano. Se recomienda realizar una muestra previa en obra, ya que la absorción del sustrato, la luz y la técnica influyen en el resultado final.'
    );
    setText('select-color-in-calc', isUsa ? 'Get a quote for this finish →' : 'Cotizar mi proyecto con este tono →');
    setText('color-pdf-btn', isUsa ? 'Technical Data Sheet (PDF)' : 'Ficha Técnica (PDF)');
    const colorPdfBtn = byId('color-pdf-btn');
    if (colorPdfBtn) {
      colorPdfBtn.href = isUsa
        ? 'assets/docs/Technical-Data-Sheet-Ikal-Chukum-EN.pdf'
        : 'assets/docs/Ficha-Tecnica-Saco-Ikal-Chukum.pdf';
    }

    // 6. SECCIÓN SISTEMA COMPLETO Y TABLA DE RENDIMIENTOS
    setText('material-eyebrow', isUsa ? 'THE COMPLETE IKAL CHUKUM® SYSTEM' : 'EL SISTEMA COMPLETO IKAL CHUKUM®');
    setHtml(
      'material-heading',
      isUsa
        ? 'Natural in its essence.<br>Extraordinary in <em>your hands.</em>'
        : 'Natural en su esencia.<br>Extraordinario en <em>tus manos.</em>'
    );
    setText(
      'material-note',
      isUsa
        ? 'The IKAL CHUKUM® Kit is engineered to work as a complete system: three 20 kg bags of fine powder and one 20 L drum of Chukum Water (5 L per bag for mixing + 5 L reserved for burnishing and curing).'
        : 'El Kit IKAL CHUKUM® está desarrollado para trabajar como un conjunto: 3 sacos de 20 kg de polvo fino y 1 bidón de 20 L de Agua de Chukum (5 L por saco en mezcla + 5 L reservados para pulido y curado).'
    );
    setText('sys-thumb-1-label', isUsa ? 'Kit + Trowel' : 'Kit + Llana');
    setText('sys-thumb-2-label', 'IKAL BOND 2.5L');
    setText('sys-thumb-3-label', isUsa ? 'Application' : 'Aplicación');
    setText('sys-thumb-4-label', isUsa ? '3+1 System' : 'Sistema 3+1');
    const activeThumb = document.querySelector('.system-thumb.active');
    if (activeThumb) {
      setText(
        'system-photo-caption',
        isUsa
          ? activeThumb.dataset.systemCaptionEn || activeThumb.dataset.systemCaptionEs
          : activeThumb.dataset.systemCaptionEs
      );
    }

    setText('material-panel-title', isUsa ? 'The 15\u00A0L + 5\u00A0L ratio & technical specs' : 'Proporción 15\u00A0L + 5\u00A0L y ficha técnica');
    setHtml(
      'material-panel-lead',
      isUsa
        ? 'Recommended coat thickness: <strong>1–2 mm per coat</strong> applied with a <strong>rounded-edge stainless steel trowel</strong>. Coverage by application (varies with substrate porosity and roughness):'
        : 'Espesor recomendado: <strong>1–2 mm por capa</strong> con <strong>llana de acero inoxidable de puntas redondas</strong>. Rendimientos por aplicación (varían según la absorción y rugosidad del sustrato):'
    );
    setText('anat-1-strong', '3 × 20 kg');
    setText('anat-1-span', isUsa ? '60 kg (132 lbs) Fine Powder' : '60 kg (132 lbs) Polvo');
    setText('anat-1-small', isUsa ? 'White cement, fine limestone powder, lime, and additives.' : 'Cemento blanco, polvo fino de piedra caliza, cal y aditivos.');
    setText('anat-2-strong', isUsa ? '15 Liters' : '15 Litros');
    setText('anat-2-span', isUsa ? 'Water for Mixing' : 'Agua para Mezcla');
    setText(
      'anat-2-small',
      isUsa
        ? 'Exactly 5 L of Chukum Water per 20 kg bag of fine powder.'
        : 'Exactamente 5 L de Agua de Chukum por cada saco de 20 kg de polvo fino.'
    );
    setText('anat-3-strong', isUsa ? '+ 5 Liters' : '+ 5 Litros');
    setText('anat-3-span', isUsa ? 'Burnishing & Curing' : 'Pulido y Curado');
    setText(
      'anat-3-small',
      isUsa
        ? 'Reserved from the 20 L drum for spray misting during burnishing and curing.'
        : 'Reservados del bidón de 20 L para el atomizador durante el bruñido y curado.'
    );

    setText('th-substrate', isUsa ? 'Application / Ref. Thickness' : 'Aplicación / Espesor ref.');
    setText('th-per-bag', isUsa ? 'Per Bag (20 kg)' : 'Por Saco (20 kg)');
    setText('th-per-kit', isUsa ? 'Per Kit (3 Bags · 60 kg)' : 'Por Kit (3 Sacos · 60 kg)');
    setHtml('td-row1-col1', isUsa ? '<strong>Durock / Drywall</strong>' : '<strong>Durock / Tablaroca</strong> (Drywall)');
    setText('td-row1-col2', isUsa ? '40 – 54 sq ft (3.7 – 5.0 m²)' : '3.7 – 5.0 m² (40 – 54 sq ft)');
    setHtml('td-row1-col3', isUsa ? '<strong>118 – 161 sq ft (11 – 15 m²)</strong>' : '<strong>11 – 15 m² (118 – 161 sq ft)</strong>');

    setHtml('td-row2-col1', isUsa ? '<strong>Skim Coat / Smooth Plaster</strong>' : '<strong>Masilla / Superficie lisa</strong>');
    setText('td-row2-col2', isUsa ? '29 – 40 sq ft (2.7 – 3.7 m²)' : '2.7 – 3.7 m² (29 – 40 sq ft)');
    setHtml('td-row2-col3', isUsa ? '<strong>86 – 118 sq ft (8 – 11 m²)</strong>' : '<strong>8 – 11 m² (86 – 118 sq ft)</strong>');

    setHtml('td-row3-col1', isUsa ? '<strong>Stucco / Cement Plaster</strong>' : '<strong>Revoco / Mortero de cemento</strong>');
    setText('td-row3-col2', isUsa ? '18 – 29 sq ft (1.7 – 2.7 m²)' : '1.7 – 2.7 m² (18 – 29 sq ft)');
    setHtml('td-row3-col3', isUsa ? '<strong>54 – 86 sq ft (5 – 8 m²)</strong>' : '<strong>5 – 8 m² (54 – 86 sq ft)</strong>');
    setText(
      'yield-approx-note',
      isUsa
        ? '* These are approximate measurements. Actual coverage may vary depending on substrate absorption, flatness, and jobsite application.'
        : '* Estas son medidas aproximadas. El rendimiento real puede variar según la absorción, nivelación y aplicación en obra.'
    );

    setText(
      'material-philosophy-sub',
      isUsa
        ? 'Download the Official Application Manual and Technical Data Sheets before starting your project:'
        : 'Descarga el Manual de Aplicación y las Fichas Técnicas oficiales antes de iniciar tu obra:'
    );

    setText('doc-1-small', isUsa ? 'Official Manual · 8 Pages (PDF · ES)' : 'Manual Oficial · 8 Páginas (PDF)');
    setText('doc-1-strong', isUsa ? 'Professional Application Manual (ES)' : 'Manual Profesional de Aplicación');
    setText('doc-2-small', isUsa ? 'Technical Data Sheet (PDF · EN)' : 'Ficha en Inglés (PDF · EN)');
    setText('doc-2-strong', isUsa ? 'Technical Data Sheet (English)' : 'Ficha Técnica en Inglés (EN)');
    setText('doc-3-small', isUsa ? 'Official Datasheet (PDF · ES)' : 'Ficha Técnica Oficial (PDF)');
    setText('doc-3-strong', isUsa ? '20 kg Bag Datasheet (ES)' : 'Saco IKAL CHUKUM 20 kg');
    setText('doc-4-small', isUsa ? 'Official Datasheet (PDF · ES)' : 'Ficha Técnica Oficial (PDF)');
    setText('doc-4-strong', isUsa ? '20 L Chukum Water Datasheet (ES)' : 'Bidón Agua de Chukum 20 L');

    // 7. PORTALES HOME
    setText('portals-eyebrow', isUsa ? 'EXPLORE THE SITE' : 'EXPLORA EL SITIO');
    setHtml('portals-heading', isUsa ? 'Choose your next <em>space.</em>' : 'Elige tu siguiente <em>espacio.</em>');
    setText(
      'portals-note',
      isUsa
        ? 'Visit our dedicated rooms for the architectural gallery, the kit calculator by substrate, and technical guides with audio walkthroughs.'
        : 'Recorre nuestras salas dedicadas a la galería de aplicaciones, la calculadora de kits por sustrato y las guías técnicas con audio-guía de instalación.'
    );
    setText('portal-1-small', isUsa ? 'APPLIED ARCHITECTURE' : 'ARQUITECTURA APLICADA');
    setText('portal-1-title', isUsa ? 'Gallery' : 'Galería');
    setText('portal-1-desc', isUsa ? 'Applications across swimming pools, interior living spaces, bathrooms, and coastal facades.' : 'Aplicaciones en albercas, estancias interiores, baños y fachadas costeras.');
    setText('portal-1-pill', isUsa ? 'View gallery →' : 'Ver galería →');

    setText('portal-2-small', isUsa ? 'KIT CALCULATOR' : 'CALCULADORA DE KITS');
    setText('portal-2-title', isUsa ? 'Calculator' : 'Cotizador');
    setText('portal-cotizador-desc', isUsa ? 'Calculate the kits required for your surface area and request a quote via WhatsApp or the App.' : 'Calcula los kits necesarios según tu superficie y cotiza por WhatsApp o en la App.');
    setText('portal-2-pill', isUsa ? 'Get a quote →' : 'Cotizar mi proyecto →');

    setText('portal-3-small', isUsa ? 'MANUALS & TUTORIALS' : 'MANUALES & TUTORIALES');
    setText('portal-3-title', isUsa ? 'Blog & Tutorials' : 'Blog y tutoriales');
    setText('portal-3-desc', isUsa ? 'Step-by-step guides, video tutorials, and pool curing timelines (24–48 h + 7 days).' : 'Guías paso a paso, videos tutoriales y protocolo de curado en albercas (24–48 h + 7 días).');
    setText('portal-3-pill', isUsa ? 'Open Blog & Tutorials →' : 'Abrir Blog y tutoriales →');

    // 8. PÁGINA GALERÍA
    setText('gal-hero-eyebrow', isUsa ? 'ARCHITECTURAL GALLERY & APPLICATIONS' : 'GALERÍA DE ARQUITECTURA & APLICACIONES');
    setHtml('gal-hero-heading', isUsa ? 'Applications on<br>walls and <em style="color:var(--jade-bright)">water.</em>' : 'Aplicaciones en<br>muros y <em style="color:var(--jade-bright)">agua.</em>');
    setText(
      'gal-hero-lead',
      isUsa
        ? 'Visual walkthrough of swimming pools, interior living rooms, bathrooms, and facades finished with the IKAL CHUKUM® system across different tones and substrates.'
        : 'Recorrido visual por albercas, estancias interiores, baños y fachadas ejecutadas con el sistema IKAL CHUKUM® en distintos tonos y sustratos.'
    );
    setText('gal-cta-share', isUsa ? 'Submit my project' : 'Enviar mi obra');
    setText('gal-cta-back', isUsa ? '← Back to Home' : '← Volver a Inicio');
    setText('gal-filter-all', isUsa ? 'All projects' : 'Todas las obras');
    setText('gal-filter-pools', isUsa ? 'Pools & Water' : 'Piscinas & Agua');
    setText('gal-filter-interiors', isUsa ? 'Interiors' : 'Interiores');
    setText('gal-filter-exteriors', isUsa ? 'Exteriors & Facades' : 'Exteriores & Fachadas');
    setText('gal-filter-baths', isUsa ? 'Bathrooms & Spas' : 'Baños & Spas');
    setText('gal-tone-label', isUsa ? 'Finish:' : 'Tono:');
    setText('gal-tone-all', isUsa ? 'All finishes' : 'Todos los tonos');

    // 9. PÁGINA BLOG
    setText('blog-hero-eyebrow', isUsa ? 'TECHNICAL BLOG & APPLICATION MANUALS' : 'BLOG TÉCNICO & MANUALES DE APLICACIÓN');
    setHtml('blog-hero-heading', isUsa ? 'Installation, pools,<br>care, and <em style="color:var(--jade-bright)">technique.</em>' : 'Instalación, albercas,<br>cuidado y <em style="color:var(--jade-bright)">técnica.</em>');
    setText(
      'blog-hero-lead',
      isUsa
        ? 'Technical guides based on the Professional Interior/Exterior Application Manual and the Official Pool, Jacuzzi & Water Feature Manual (24-to-48-hour initial wait before filling, continuous filling, and a minimum of 7 days with the pool full before operation).'
        : 'Guías basadas en el Manual Profesional de Aplicación Interiores/Exteriores y el Manual de Albercas, Jacuzzis y Espejos de Agua (curado inicial de 24 a 48 h, llenado continuo y mínimo 7 días con la alberca llena antes de operar).'
    );
    setText('blog-open-cms-btn', isUsa ? 'Submit my project' : 'Enviar mi obra');
    setText('blog-cta-back', isUsa ? '← Back to Home' : '← Volver a Inicio');
    setText('blog-filter-all', isUsa ? 'All articles' : 'Todas las publicaciones');
    setText('blog-filter-inst', isUsa ? 'Installation' : 'Instalación');
    setText('blog-filter-proj', isUsa ? 'Projects' : 'Proyectos');
    setText('blog-filter-tips', isUsa ? 'Care & Selection' : 'Cuidado y Selección');
    setText('blog-filter-vid', isUsa ? 'Videos & Audio Guide' : 'Videos y Audio-Guía');

    setText('ws-eyebrow', isUsa ? 'APPLICATION MANUAL & AUDIO WORKSHOP' : 'MANUAL DE APLICACIÓN & TALLER SONORO');
    setText(
      'ws-desc',
      isUsa
        ? 'Understanding the material is the first step toward a lasting surface. Watch the video and listen to the 7 audio episodes guiding applicators from substrate preparation to final burnishing.'
        : 'Comprender el material es el primer paso para lograr una superficie duradera. Mira el video y escucha los 7 episodios en audio que acompañan al aplicador desde la preparación del sustrato hasta el pulido final.'
    );
    setText('ws-pdf-btn', isUsa ? 'Download Application Manual (PDF · 8 pages) →' : 'Descargar Manual de Aplicación (PDF · 8 págs) →');
    setText('ws-yt-btn', isUsa ? 'Watch YouTube channel (@Ikalchukum)' : 'Ver canal de YouTube (@Ikalchukum)');
    setText('ws-audio-eyebrow', isUsa ? 'AUDIO APPLICATION GUIDE · 7 EPISODES' : 'AUDIO-GUÍA DE APLICACIÓN · 7 EPISODIOS');
    setText('audio-title-1', isUsa ? '01 · Every project is unique (Substrate evaluation)' : '01 · Cada proyecto es único (Diagnóstico de sustrato)');
    setText('audio-title-2', isUsa ? '02 · Applying the IKAL BOND adhesion promoter' : '02 · Aplicación del puente adherente IKAL BOND');
    setText('audio-title-3', isUsa ? '03 · The IKAL CHUKUM formula (5 L per bag + rest)' : '03 · La fórmula IKAL CHUKUM (5 L por saco + reposo)');
    setText('audio-title-4', isUsa ? '04 · Applying the base coat across complete sections' : '04 · Aplicar la capa base por secciones completas');
    setText('audio-title-5', isUsa ? '05 · Second coat and setting point' : '05 · La segunda capa y el punto de fraguado');
    setText('audio-title-6', isUsa ? '06 · 220-grit wet sandpaper and mist burnishing' : '06 · Lija de agua grano 220 y bruñido con atomizador');
    setText('audio-title-7', isUsa ? '07 · Optional sealer and surface care' : '07 · Protección opcional y cuidado del acabado');

    // 9B. APARTADO DE ENVÍOS MUNDIALES (MX) / A TODO EL PAÍS (USA) + VIDEOTECA ADAPTATIVA PC/CELULAR
    setText(
      'export-eyebrow',
      isUsa
        ? 'NATIONWIDE U.S. LOGISTICS · IKAL CHUKUM®'
        : 'LOGÍSTICA INTERNACIONAL · IKAL CHUKUM®'
    );
    setHtml(
      'export-heading',
      isUsa
        ? 'Exportamos a todo<br>el <em style="color:var(--jade-bright)">país.</em>'
        : 'Exportamos a todas<br>partes del <em style="color:var(--jade-bright)">mundo.</em>'
    );
    setText(
      'export-lead',
      isUsa
        ? 'We ship across the entire country from our Miami, Florida warehouse (8357 NW 68ST, Miami, FL 33166) — delivering IKAL CHUKUM® kits nationwide for residential, hospitality, and commercial projects.'
        : 'Enviamos a todas partes del mundo desde nuestra planta en Mérida, Yucatán y nuestra bodega en Miami, Florida hacia proyectos arquitectónicos en cualquier país.'
    );
    setText(
      'export-video-caption',
      isUsa
        ? 'OFFICIAL VIDEO · EXPORTAMOS A TODO EL PAÍS (U.S. NATIONWIDE)'
        : 'VIDEO OFICIAL · ENVIAMOS A TODAS PARTES DEL MUNDO'
    );
    setText(
      'export-form-eyebrow',
      isUsa ? 'NATIONWIDE SHIPPING CONTACT' : 'CONTACTO DE ENVÍO INTERNACIONAL'
    );
    setText(
      'export-form-title',
      isUsa
        ? 'Contact us for shipping anywhere in the country (or worldwide)'
        : 'Contactar para envío a cualquier parte del mundo'
    );
    setText(
      'export-form-sub',
      isUsa
        ? 'Share your destination city/state and estimated project area to coordinate parcel or pallet shipping across the country.'
        : 'Déjanos el país, ciudad de destino y volumen estimado de tu obra para coordinar el envío a cualquier parte del mundo.'
    );
    setText('lbl-ww-name', isUsa ? 'Name / Architecture Studio *' : 'Nombre / Despacho *');
    setText('lbl-ww-contact', isUsa ? 'WhatsApp or Email *' : 'WhatsApp o Correo *');
    setText('lbl-ww-country', isUsa ? 'Destination City / State (or Country) *' : 'País / Ciudad de destino *');
    setText('lbl-ww-volume', isUsa ? 'Estimated Surface Area or Kits *' : 'Superficie o Kits estimados *');
    setText('lbl-ww-tone', isUsa ? 'Finish Tone of Interest' : 'Tono de interés');
    setText('lbl-ww-app', isUsa ? 'Project Type' : 'Tipo de proyecto');
    setText('opt-ww-walls', isUsa ? 'Interior / Exterior Walls' : 'Muros interiores / exteriores');
    setText('opt-ww-pool', isUsa ? 'Swimming Pool / Water Feature' : 'Alberca / espejo de agua');
    setText('opt-ww-dev', isUsa ? 'Hospitality / Development / Distribution' : 'Desarrollo / Hotel / Distribución');
    setText('lbl-ww-notes', isUsa ? 'ZIP / Postal Code or Delivery Notes' : 'Código postal o notas de entrega');
    setText('ww-submit-btn', isUsa ? 'Request Shipping Quote via WhatsApp →' : 'Solicitar envío por WhatsApp →');
    setText('ww-email-btn', isUsa ? 'Send by Email' : 'Enviar por correo');

    setText('vlib-eyebrow', isUsa ? 'OFFICIAL VIDEO LIBRARY · IKAL CHUKUM®' : 'VIDEOTECA OFICIAL · IKAL CHUKUM®');
    setText(
      'vlib-heading',
      isUsa
        ? 'Application tutorials, architecture & nationwide shipping'
        : 'Manual de aplicación, arquitectura y envíos al mundo'
    );

    updateResponsiveVideos();

    // 10. PÁGINA COTIZADOR
    setText('calc-region-eyebrow', isUsa ? 'MATERIAL CALCULATOR · U.S. & MEXICO' : 'COTIZADOR DE MATERIAL · MÉXICO & EE.UU.');
    setHtml(
      'calc-region-heading',
      isUsa
        ? 'Calculate your kits &amp;<br><em style="color:var(--jade-bright)">get a quote.</em>'
        : 'Calcula tus kits y<br>cotiza tu <em style="color:var(--jade-bright)">proyecto.</em>'
    );
    setHtml(
      'calc-region-lead',
      isUsa
        ? 'Calculate how many IKAL CHUKUM Kits (<code>60 kg powder + 20 L Chukum Water</code>) your project requires by surface area and substrate, then request your quote via WhatsApp or in <code>app.ikalchukum.com</code>.'
        : 'Calcula cuántos Kits IKAL CHUKUM (<code>60 kg polvo + 20 L Agua de Chukum</code>) necesitas según tu superficie y tipo de sustrato, y solicita tu cotización por WhatsApp o en <code>app.ikalchukum.com</code>.'
    );

    const calcInfoUsa = byId('calc-info-usa');
    const calcInfoMx = byId('calc-info-mx');
    if (calcInfoUsa) calcInfoUsa.hidden = !isUsa;
    if (calcInfoMx) calcInfoMx.hidden = isUsa;

    setText('calc-whatsapp-direct-link', isUsa ? 'Quote via WhatsApp →' : 'Cotizar por WhatsApp →');
    setText('calc-open-app-link', isUsa ? 'Sign in to App (Clients / Orders) →' : 'Entrar a la App (Clientes / Pedidos) →');
    setText('calc-step1-title', isUsa ? '1. MATERIAL CALCULATION BY AREA & SUBSTRATE' : '1. CÁLCULO DE MATERIAL POR SUPERFICIE Y SUSTRATO');
    setText('calc-badge-mode', isUsa ? '🇺🇸 UNITED STATES · SQ FT / USD' : '🇲🇽 MÉXICO · M²');
    setText('label-area', isUsa ? 'Surface area to coat' : 'Superficie a cubrir');
    setText('opt-unit-sqft', isUsa ? 'sq ft (Square Feet)' : 'sq ft (ft²)');
    setText('opt-unit-m2', isUsa ? 'm² (Square Meters)' : 'm² (Metros²)');
    setText('label-surface', isUsa ? 'Application / Substrate' : 'Aplicación / Sustrato');
    setText(
      'opt-surf-drywall',
      isUsa
        ? 'Durock / Drywall · 118–161 sq ft / kit (11–15 m²)'
        : 'Durock / Tablaroca · 11–15 m² / kit (118–161 sq ft)'
    );
    setText(
      'opt-surf-skim',
      isUsa
        ? 'Skim Coat / Smooth Plaster · 86–118 sq ft / kit (8–11 m²)'
        : 'Masilla / Superficie lisa · 8–11 m² / kit (86–118 sq ft)'
    );
    setText(
      'opt-surf-stucco',
      isUsa
        ? 'Stucco / Cement Plaster · 54–86 sq ft / kit (5–8 m²)'
        : 'Revoco / Mortero de cemento · 5–8 m² / kit (54–86 sq ft)'
    );
    setText('label-calc-sku', isUsa ? 'IKAL CHUKUM Finish (9 official SKU tones)' : 'Acabado IKAL CHUKUM (9 tonos con SKU oficial)');
    setText('calc-submit-btn', isUsa ? 'Calculate estimate →' : 'Calcular resultado →');
    setText('lbl-calc-result-badge', isUsa ? 'ESTIMATED RESULT' : 'RESULTADO ESTIMADO');
    setText(
      'calc-approx-note',
      isUsa
        ? '* These are approximate measurements. Actual coverage may vary depending on substrate absorption, flatness, and jobsite application.'
        : '* Estas son medidas aproximadas. El rendimiento real puede variar según la absorción, nivelación del sustrato y aplicación en obra.'
    );

    const quickQuoteForm = byId('quick-quote-form');
    const mxQuotePanel = byId('mx-quote-panel');
    if (quickQuoteForm) quickQuoteForm.hidden = !isUsa;
    if (mxQuotePanel) mxQuotePanel.hidden = isUsa;

    // 11. PÁGINA ARCHIVO VIVO (Comparte tu obra — una sola sección con textos exactos)
    setText('com-hero-eyebrow', isUsa ? 'IKAL LIVING ARCHIVE · ARCHITECTURE COMMUNITY' : 'ARCHIVO VIVO IKAL · COMUNIDAD DE ARQUITECTURA');
    setHtml(
      'com-hero-heading',
      isUsa
        ? 'Works that inhabit<br>the <em style="color:var(--jade-bright)">material.</em>'
        : 'Obras que habitan<br>la <em style="color:var(--jade-bright)">materia.</em>'
    );
    setText(
      'com-hero-lead',
      isUsa
        ? 'Did you apply IKAL CHUKUM? Send us photos, location, and credits. We review every project before publishing.'
        : '¿Aplicaste IKAL CHUKUM? Envíanos fotos, ubicación y créditos. Revisamos cada obra antes de publicarla.'
    );
    setText('com-cta-back', isUsa ? '← Back to Home' : '← Volver a Inicio');
    setText('hub-tab-1', isUsa ? '01 · Submit my project' : '01 · Enviar mi obra');
    setText('hub-tab-2', isUsa ? '02 · Published Projects' : '02 · Obras publicadas');
    setText('hub-tab-3', isUsa ? '03 · Manuals Index' : '03 · Índice de manuales');
    setText('sub-form-eyebrow', isUsa ? 'PROJECT SUBMISSION' : 'REGISTRO DE OBRA');
    setText('sub-form-heading', isUsa ? 'Project details and photographs' : 'Datos y fotografías del proyecto');
    setText(
      'sub-form-lead',
      isUsa
        ? 'Provide location, surface area, applied tone, and credits for the studio, applicator, and photographer.'
        : 'Indica ubicación, superficie, tono aplicado y los créditos del despacho, aplicador y fotógrafo.'
    );
    setText('sub-submit-btn', isUsa ? 'Submit my project' : 'Enviar mi obra');
    setText('hub-gal-share-btn', isUsa ? 'Submit my project' : 'Enviar mi obra');
    setText('disc-eyebrow', isUsa ? 'FIELD TECHNICAL NOTEBOOK' : 'CUADERNO TÉCNICO DE OBRA');
    setText('disc-heading', isUsa ? 'Application recommendations' : 'Recomendaciones de aplicación');
    setText(
      'disc-lead',
      isUsa
        ? 'Summary of best practices for substrate preparation, the 15 L + 5 L mixing ratio, and pool curing taken from the official IKAL CHUKUM® manuals.'
        : 'Síntesis de buenas prácticas de preparación de superficies, proporción 15 L + 5 L y curado en albercas tomadas de los manuales oficiales de IKAL CHUKUM®.'
    );

    // 12. CIERRE, WHATSAPP FLOTANTE Y PIE DE PÁGINA ("Elaborado en Yucatán" solo en etiqueta superior y pie de página)
    setText('closing-eyebrow', isUsa ? 'IKAL CHUKUM® · UNITED STATES & MEXICO' : 'IKAL CHUKUM® · MÉXICO & ESTADOS UNIDOS');
    setHtml(
      'closing-heading',
      isUsa
        ? 'Ready to specify<br>your <em style="color:var(--jade-bright)">project?</em>'
        : '¿Listo para especificar<br>tu <em style="color:var(--jade-bright)">proyecto?</em>'
    );
    setText('closing-cta-quote', isUsa ? 'Get a quote' : 'Cotizar mi proyecto');
    setText('closing-cta-whatsapp', isUsa ? 'Quote via WhatsApp' : 'Cotizar por WhatsApp');
    setText('closing-cta-finishes', isUsa ? 'Explore finishes' : 'Ver acabados');
    setHtml(
      'closing-exact-quote',
      '“Nuestro producto es el conocimiento.<br>El Chukum es la consecuencia.”'
    );

    setText('whatsapp-float-label', isUsa ? 'Contact us' : 'Contáctanos');

    setText('foot-col1-title', isUsa ? 'Navigation' : 'Navegación');
    setText('foot-link-home', isUsa ? 'Home · Finishes' : 'Inicio · Acabados');
    setText('foot-link-galeria', isUsa ? 'Gallery' : 'Galería');
    setText('foot-link-blog', isUsa ? 'Technical Blog & Guides' : 'Blog Técnico & Videos');
    setText('foot-link-cotizador', isUsa ? 'Get a quote' : 'Cotizador');
    setText('foot-link-comunidad', isUsa ? 'Living Archive' : 'Archivo Vivo');
    setText('foot-col2-title', isUsa ? 'Official Documentation (PDF)' : 'Documentación Oficial (PDF)');
    setText('foot-doc-manual', isUsa ? 'Professional Application Manual (ES)' : 'Manual Profesional de Aplicación');
    setText('foot-doc-saco', isUsa ? '20 kg Bag Datasheet (ES)' : 'Ficha Técnica Saco 20 kg');
    setText('foot-doc-bidon', isUsa ? '20 L Chukum Water Datasheet (ES)' : 'Ficha Técnica Bidón 20 L');
    setText('foot-doc-tds', isUsa ? 'Technical Data Sheet (English)' : 'Ficha Técnica en Inglés (EN)');
    setText('foot-col3-title', isUsa ? 'Projects & Contact' : 'Proyectos & Contacto');
    setText('foot-app-link', isUsa ? 'Client / App Login (app.ikalchukum.com)' : 'Acceso Clientes / App (app.ikalchukum.com)');
    setText('foot-addr-mx', isUsa ? 'Mérida, Yucatán, Mexico' : 'Mérida, Yucatán, México');
    setText('foot-addr-us', isUsa ? 'U.S. Warehouse: 8357 NW 68ST, Miami, FL 33166' : 'Bodega EE.UU.: 8357 NW 68ST, Miami, FL 33166');
    setText('foot-privacy-btn', isUsa ? 'Privacy Notice & Terms' : 'Aviso de Privacidad y Términos');
    setHtml(
      'foot-designed-by',
      isUsa
        ? 'Web &amp; Webapp designed by <a href="https://www.innocentia.tech/" target="_blank" rel="noopener" style="color:var(--teal);border-bottom:1px solid var(--teal)">https://www.innocentia.tech/</a>'
        : 'Web y Webapp diseñados por <a href="https://www.innocentia.tech/" target="_blank" rel="noopener" style="color:var(--teal);border-bottom:1px solid var(--teal)">https://www.innocentia.tech/</a>'
    );
    setHtml(
      'foot-brand-copy',
      isUsa
        ? 'Spirit of Chukum.<br>Crafted in Yucatán · Project support across the United States and Mexico.'
        : 'El Espíritu del Chukum.<br>Elaborado en Yucatán · Atención a proyectos en México y Estados Unidos.'
    );

    const unitSelect = byId('area-unit');
    const areaInput = byId('area');
    if (unitSelect && areaInput) {
      if (isUsa && unitSelect.value !== 'sqft') {
        unitSelect.value = 'sqft';
        areaInput.value = '320';
      } else if (!isUsa && unitSelect.value !== 'm2') {
        unitSelect.value = 'm2';
        areaInput.value = '30';
      }
      areaInput.dispatchEvent(new Event('input'));
    }

    applyHeroScaleCopy(currentHeroScale);
    applyLabModeCopy(currentLabMode);
    rebuildSwatchesLabels();
    renderActiveColor();
    renderGallery();
    renderBlogs();
  }

  function initNavigationAndHero() {
    const menuBtn = byId('menu-toggle');
    const nav = byId('site-nav');
    if (menuBtn && nav) {
      menuBtn.addEventListener('click', () => {
        const open = nav.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', String(open));
      });
    }

    document.querySelectorAll('[data-nav-page]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        const targetPage = el.dataset.navPage;
        navigateToPage(targetPage);
      });
    });

    const blogOpenCmsBtn = byId('blog-open-cms-btn');
    if (blogOpenCmsBtn) {
      blogOpenCmsBtn.addEventListener('click', () => {
        navigateToPage('comunidad');
        showHubPanel('intercambio');
      });
    }

    document.querySelectorAll('[data-set-region]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setRegion(btn.dataset.setRegion);
      });
    });

    document.querySelectorAll('[data-open-privacy]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openPrivacyModal();
      });
    });

    const pathClean = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
    const hashClean = window.location.hash.replace(/^#/, '').toLowerCase();
    const initialPage = ['home', 'galeria', 'blog', 'cotizador', 'comunidad'].includes(pathClean)
      ? pathClean
      : ['home', 'galeria', 'blog', 'cotizador', 'comunidad'].includes(hashClean)
      ? hashClean
      : 'home';
    navigateToPage(initialPage, false);

    document.querySelectorAll('[data-hero-scale]').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyHeroScaleCopy(btn.dataset.heroScale);
      });
    });
  }

  // ==========================================================================
  // 2. VISOR INTERACTIVO DE MATERIA (CORTINA SECO ↔ AGUA + LUPA 4× + RELOJ SOLAR)
  // ==========================================================================
  function initImmersionLab() {
    const viewport = byId('lab-viewport');
    const img = byId('lab-img');
    const wetImg = byId('curtain-wet-img');
    const slider = byId('curtain-slider');
    const loupe = byId('macro-loupe');
    const buttons = document.querySelectorAll('[data-lab-mode]');
    const solarBtns = document.querySelectorAll('[data-solar]');

    let currentSplitPct = 52;
    let lastLoupePos = null;

    function updateLoupeAt(x, y) {
      if (!viewport || !loupe || !viewport.classList.contains('loupe-active')) return;
      const rect = viewport.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const clampedX = Math.max(0, Math.min(rect.width, x));
      const clampedY = Math.max(0, Math.min(rect.height, y));
      const pctX = (clampedX / rect.width) * 100;
      const isLeftSide = pctX <= currentSplitPct;
      const targetImg = isLeftSide ? img : wetImg;

      loupe.style.left = `${clampedX}px`;
      loupe.style.top = `${clampedY}px`;

      if (targetImg) {
        const src = targetImg.currentSrc || targetImg.getAttribute('src') || '';
        if (src) {
          loupe.style.backgroundImage = `url("${src}")`;
        }
        const zoom = 3.2;
        const natW = targetImg.naturalWidth || rect.width;
        const natH = targetImg.naturalHeight || rect.height;
        const imgRatio = natW / natH;
        const boxRatio = rect.width / rect.height;
        let renderW;
        let renderH;
        if (imgRatio > boxRatio) {
          renderH = rect.height;
          renderW = rect.height * imgRatio;
        } else {
          renderW = rect.width;
          renderH = rect.width / imgRatio;
        }
        const offsetX = (rect.width - renderW) / 2;
        const offsetY = (rect.height - renderH) / 2;
        const loupeW = loupe.offsetWidth || 240;
        const loupeH = loupe.offsetHeight || 240;
        const bgW = renderW * zoom;
        const bgH = renderH * zoom;
        const bgX = -((clampedX - offsetX) * zoom - loupeW / 2);
        const bgY = -((clampedY - offsetY) * zoom - loupeH / 2);

        loupe.style.backgroundSize = `${bgW}px ${bgH}px`;
        loupe.style.backgroundPosition = `${bgX}px ${bgY}px`;
      }

      const isUsa = currentRegion === 'usa';
      loupe.setAttribute(
        'data-label',
        isLeftSide
          ? (isUsa ? '4× LOUPE · NATURAL TEXTURE' : 'LUPA 4× · TEXTURA NATURAL')
          : (isUsa ? '4× LOUPE · MOCOCHÁ INTERIOR' : 'LUPA 4× · PROYECTO MOCOCHÁ')
      );
    }

    function setSplitPct(pct) {
      if (!viewport) return;
      const clamped = Math.max(2, Math.min(98, Number(pct)));
      currentSplitPct = clamped;
      viewport.style.setProperty('--split-pct', `${clamped}%`);
      if (slider) slider.value = String(clamped);
      if (lastLoupePos && viewport.classList.contains('loupe-active')) {
        updateLoupeAt(lastLoupePos.x, lastLoupePos.y);
      }
    }

    if (slider) {
      slider.addEventListener('input', () => {
        setSplitPct(slider.value);
      });
    }

    if (viewport && loupe) {
      viewport.addEventListener('pointermove', (e) => {
        if (!viewport.classList.contains('loupe-active')) return;
        const rect = viewport.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        lastLoupePos = { x, y };
        updateLoupeAt(x, y);
      });
    }

    // Precargar la foto nocturna para cambio instantáneo al pulsar "21:00 Cálida"
    const preloadNight = new Image();
    preloadNight.src = 'assets/photos/puerto-morelos-piscina-noche.jpg';

    const SOLAR_PRESETS = {
      alba: {
        leftFilter: 'brightness(0.94) contrast(0.96) saturate(0.82) hue-rotate(-14deg)',
        rightFilter: 'brightness(0.92) contrast(0.97) saturate(0.80) hue-rotate(-16deg)',
        tint: 'linear-gradient(125deg, rgba(102, 168, 238, 0.48) 0%, rgba(176, 212, 255, 0.26) 52%, rgba(255, 192, 170, 0.26) 100%)'
      },
      cenit: {
        leftFilter: 'brightness(1.06) contrast(1.05) saturate(1.08)',
        rightFilter: 'brightness(1.06) contrast(1.05) saturate(1.06)',
        tint: 'radial-gradient(circle at 50% 10%, rgba(255, 253, 240, 0.18), transparent 70%)'
      },
      atardecer: {
        leftFilter: 'sepia(0.40) saturate(1.52) brightness(0.90) contrast(1.09) hue-rotate(-12deg)',
        rightFilter: 'sepia(0.46) saturate(1.55) brightness(0.88) contrast(1.10) hue-rotate(-14deg)',
        tint: 'linear-gradient(110deg, rgba(255, 132, 34, 0.55) 0%, rgba(232, 92, 42, 0.36) 55%, rgba(88, 38, 66, 0.32) 100%)'
      },
      noche: {
        leftFilter: 'brightness(1.02) contrast(1.06) saturate(1.08)',
        rightFilter: 'brightness(0.64) contrast(1.18) sepia(0.42) saturate(1.26)',
        tint: 'radial-gradient(circle at 76% 34%, rgba(255, 178, 84, 0.42) 0%, rgba(14, 24, 34, 0.52) 82%)'
      }
    };

    let currentSolar = 'cenit';

    function applySolarPreset(solarKey) {
      currentSolar = SOLAR_PRESETS[solarKey] ? solarKey : 'cenit';
      const preset = SOLAR_PRESETS[currentSolar];
      if (viewport) {
        viewport.style.setProperty('--solar-filter', preset.leftFilter);
        viewport.style.setProperty('--solar-filter-right', preset.rightFilter);
        viewport.style.setProperty('--solar-tint', preset.tint);
      }
      if (currentLabMode === 'seco') {
        applySecoPhotos();
      }
    }

    function applySecoPhotos() {
      if (img) {
        if (currentSolar === 'noche') {
          img.src = 'assets/photos/puerto-morelos-piscina-noche.jpg';
          img.style.objectPosition = 'center center';
        } else {
          img.src = 'assets/photos/puerto-morelos-piscina-dia.jpg';
          img.style.objectPosition = 'center 62%';
        }
      }
      if (wetImg) {
        wetImg.src = 'assets/photos/mococha-cuarto.jpg';
        wetImg.style.objectPosition = 'center center';
      }
    }

    solarBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        solarBtns.forEach((b) => b.classList.toggle('active', b === btn));
        applySolarPreset(btn.dataset.solar || 'cenit');
      });
    });

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.labMode;
        if (!LAB_MODES[key] || !viewport) return;
        buttons.forEach((b) => b.classList.toggle('active', b === btn));

        if (key === 'seco') {
          viewport.classList.remove('loupe-active');
          applySecoPhotos();
          setSplitPct(52);
        } else if (key === 'macro') {
          viewport.classList.add('loupe-active');
          if (img) {
            img.src = 'assets/matices/natural.jpg';
            img.style.objectPosition = 'center center';
          }
          if (wetImg) {
            wetImg.src = 'assets/photos/mococha-cuarto.jpg';
            wetImg.style.objectPosition = 'center center';
          }
          setSplitPct(50);
          const initRect = viewport.getBoundingClientRect();
          lastLoupePos = { x: initRect.width * 0.68, y: initRect.height * 0.48 };
          const refreshMacroLoupe = () => updateLoupeAt(lastLoupePos.x, lastLoupePos.y);
          refreshMacroLoupe();
          if (wetImg && !wetImg.complete) {
            wetImg.addEventListener('load', refreshMacroLoupe, { once: true });
          }
        } else if (key === 'agua') {
          viewport.classList.remove('loupe-active');
          solarBtns.forEach((b) => b.classList.toggle('active', b.dataset.solar === 'cenit'));
          applySolarPreset('cenit');
          if (img) {
            img.src = 'assets/photos/puerto-morelos-piscina-dia.jpg';
            img.style.objectPosition = 'center 62%';
          }
          if (wetImg) {
            wetImg.src = 'assets/photos/puerto-morelos-piscina-noche.jpg';
            wetImg.style.objectPosition = 'center center';
          }
          setSplitPct(50);
        } else if (key === 'espacio') {
          viewport.classList.remove('loupe-active');
          if (img) {
            img.src = 'assets/photos/mococha-comedor.jpg';
            img.style.objectPosition = 'center center';
          }
          if (wetImg) {
            wetImg.src = 'assets/photos/mococha-piscina-exterior.jpg';
            wetImg.style.objectPosition = 'center 62%';
          }
          setSplitPct(50);
        }

        applyLabModeCopy(key);
      });
    });
  }

  // ==========================================================================
  // 3. VISOR DE ACABADOS (9 TONOS OFICIALES CON SKU INDIVIDUAL)
  // ==========================================================================
  let activeColorIndex = 0;
  let activeColorViewMode = 'macro';

  function rebuildSwatchesLabels() {
    const swatchesEl = byId('swatches');
    if (!swatchesEl) return;
    const isUsa = currentRegion === 'usa';
    swatchesEl.querySelectorAll('.swatch').forEach((btn, idx) => {
      const item = COLORS[idx];
      const span = btn.querySelector('span');
      if (item && span) {
        span.textContent = isUsa ? item.nameEn : item.nameEs;
      }
    });
  }

  function initColorsSection() {
    const swatchesEl = byId('swatches');
    if (!swatchesEl) return;
    swatchesEl.replaceChildren();

    COLORS.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch';
      btn.setAttribute('aria-pressed', idx === 0 ? 'true' : 'false');

      const dot = document.createElement('i');
      dot.style.backgroundColor = item.hex;
      dot.style.backgroundImage = `url('${item.texture}')`;
      dot.setAttribute('aria-hidden', 'true');

      const label = document.createElement('span');
      label.textContent = currentRegion === 'usa' ? item.nameEn : item.nameEs;

      btn.append(dot, label);
      btn.addEventListener('click', () => {
        activeColorIndex = idx;
        swatchesEl.querySelectorAll('.swatch').forEach((s, i) => {
          s.setAttribute('aria-pressed', i === idx ? 'true' : 'false');
        });
        renderActiveColor();
        trackEvent('color_select', { tone: item.nameEs, sku: item.sku });
      });
      swatchesEl.append(btn);
    });

    document.querySelectorAll('[data-color-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeColorViewMode = btn.dataset.colorView;
        document.querySelectorAll('[data-color-view]').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
        renderActiveColor();
      });
    });

    const selectInCalcBtn = byId('select-color-in-calc');
    if (selectInCalcBtn) {
      selectInCalcBtn.addEventListener('click', () => {
        const c = COLORS[activeColorIndex];
        const skuSelect = byId('calc-sku');
        if (skuSelect && c) {
          skuSelect.value = c.key;
          skuSelect.dispatchEvent(new Event('change'));
        }
        navigateToPage('cotizador');
      });
    }

    renderActiveColor();
  }

  function renderActiveColor() {
    const c = COLORS[activeColorIndex];
    if (!c) return;
    const isUsa = currentRegion === 'usa';
    const stage = byId('sample');
    const textureLayer = byId('sample-texture-layer');
    const nameEl = byId('color-name');
    const descEl = byId('color-description');
    const skuEl = byId('color-sku-pill');
    const useEl = byId('color-use');
    const stockEl = byId('color-miami-stock');
    const waterEl = byId('color-water-tone');
    const modeLabelEl = byId('sample-mode-label');

    document.documentElement.style.setProperty('--ambient-color', c.hex);

    if (stage) {
      stage.style.backgroundColor = c.hex;
      stage.classList.toggle('underwater-preview', activeColorViewMode === 'water');
    }

    if (textureLayer) {
      let bgImg = c.texture;
      if (activeColorViewMode === 'space') bgImg = c.spacePhoto;
      if (activeColorViewMode === 'water') bgImg = c.poolPhoto;
      textureLayer.style.backgroundImage = `url('${bgImg}')`;
    }

    if (nameEl) nameEl.textContent = isUsa ? c.nameEn : c.nameEs;
    if (descEl) descEl.textContent = isUsa ? c.descEn : c.descEs;

    if (skuEl) {
      skuEl.textContent = isUsa
        ? `${c.codeUsa} · SKU: ${c.sku} · $${c.priceUsd.toFixed(2)} USD / kit`
        : `${c.codeMx} · SKU: ${c.sku}`;
    }

    if (useEl) {
      useEl.textContent = isUsa ? `APPLICATIONS: ${c.useEn}` : `USOS: ${c.useEs}`;
    }

    if (stockEl) {
      stockEl.textContent = isUsa ? `CATALOG: ${c.availEn}` : `CATÁLOGO: ${c.availEs}`;
      stockEl.style.color = 'var(--jade-bright)';
    }

    if (waterEl) {
      waterEl.textContent = isUsa ? `IN WATER: ${c.waterEn}` : `EN AGUA: ${c.waterEs}`;
    }

    if (modeLabelEl) {
      const labelsEs = {
        macro: 'TEXTURA MINERAL 1:1',
        space: 'EN ARQUITECTURA',
        water: 'COMPORTAMIENTO EN AGUA'
      };
      const labelsEn = {
        macro: '1:1 MINERAL TEXTURE',
        space: 'IN ARCHITECTURE',
        water: 'APPEARANCE IN WATER'
      };
      const dict = isUsa ? labelsEn : labelsEs;
      modeLabelEl.textContent = dict[activeColorViewMode] || dict.macro;
    }
  }

  // ==========================================================================
  // 4. VISOR DEL SISTEMA IKAL (KIT + LLANA, IKAL BOND, APLICACIÓN)
  // ==========================================================================
  function initSystemShowcase() {
    const mainPhoto = byId('system-main-photo');
    const caption = byId('system-photo-caption');
    const thumbs = document.querySelectorAll('[data-system-photo]');
    thumbs.forEach((btn) => {
      btn.addEventListener('click', () => {
        thumbs.forEach((t) => t.classList.toggle('active', t === btn));
        const isUsa = currentRegion === 'usa';
        const capText = isUsa
          ? btn.dataset.systemCaptionEn || btn.dataset.systemCaptionEs
          : btn.dataset.systemCaptionEs;
        if (mainPhoto) {
          mainPhoto.src = btn.dataset.systemPhoto;
          mainPhoto.alt = capText || 'IKAL CHUKUM System';
        }
        if (caption) caption.textContent = capText || '';
      });
    });
  }

  // ==========================================================================
  // 5. COTIZADOR BILINGÜE (CÁLCULO Y TEXTO 100% COINCIDENTES + WHATSAPP DINÁMICO)
  // ==========================================================================
  function initCalculator() {
    const form = byId('calc');
    const areaInput = byId('area');
    const unitSelect = byId('area-unit');
    const surfaceSelect = byId('surface');
    const skuSelect = byId('calc-sku');
    const deliverySelect = byId('qq-delivery');
    const carrierSelect = byId('qq-carrier');
    const resultOut = byId('result');
    const sacksOut = byId('calc-sacks');
    const waterOut = byId('calc-water');
    const bondOut = byId('calc-bond');
    const priceOut = byId('calc-price-estimate');
    const parcelsOut = byId('calc-parcels-info');

    if (unitSelect && areaInput) {
      unitSelect.addEventListener('change', () => {
        const val = Number(areaInput.value) || 0;
        if (unitSelect.value === 'sqft') {
          areaInput.value = String(Math.round(val * 10.7639));
        } else {
          areaInput.value = String(Math.max(1, Math.round((val / 10.7639) * 10) / 10));
        }
        computeEstimate();
      });
    }

    function getSubstrateShortName(val, isUsa) {
      if (val === '11,15' || val === '13,15' || val === '12,15') return isUsa ? 'Durock / Drywall' : 'Durock / Tablaroca';
      if (val === '8,11' || val === '8.5,10') return isUsa ? 'Skim Coat / Smooth Plaster' : 'Masilla / Superficie lisa';
      return isUsa ? 'Stucco / Cement Plaster' : 'Revoco / Mortero de cemento';
    }

    function computeEstimate() {
      if (!areaInput || !surfaceSelect) return null;
      const rawArea = Number(areaInput.value);
      if (!Number.isFinite(rawArea) || rawArea <= 0) return null;

      const isUsa = currentRegion === 'usa';
      const isSqFt = unitSelect && unitSelect.value === 'sqft';
      const areaM2 = isSqFt ? rawArea / 10.7639 : rawArea;
      const areaSqFt = isSqFt ? rawArea : rawArea * 10.7639;

      const [low, high] = surfaceSelect.value.split(',').map(Number);

      // Cálculo exacto y transparente:
      // Con high m²/kit obtenemos minKits; con low m²/kit obtenemos maxKits.
      // El desglose (sacos, litros) indica claramente a cuántos kits corresponde (recommendedKits = maxKits).
      const minKits = Math.ceil(areaM2 / high);
      const maxKits = Math.ceil(areaM2 / low);
      const recommendedKits = maxKits;
      const totalSacks = recommendedKits * 3;
      const totalKg = totalSacks * 20;
      const totalWaterL = recommendedKits * 20;
      const mixWaterL = recommendedKits * 15;
      const cureWaterL = recommendedKits * 5;
      const bondCans = Math.max(1, Math.ceil(areaM2 / 28));

      const selectedKey = skuSelect ? skuSelect.value : 'Natural';
      const colorObj = COLORS.find((c) => c.key === selectedKey || c.sku === selectedKey) || COLORS[0];

      const unitPriceUsd = colorObj.priceUsd;
      const subtotalUsd = recommendedKits * unitPriceUsd;

      const deliveryMethod = deliverySelect ? deliverySelect.value : 'ENVIO';
      const carrierRatePerKit = carrierSelect ? Number(carrierSelect.value) : 0;
      const shippingCostUsd = deliveryMethod === 'RECOLECTA' ? 0 : recommendedKits * carrierRatePerKit;
      const totalUsd = subtotalUsd + shippingCostUsd;

      const areaDisplay = isSqFt
        ? `${Math.round(areaSqFt).toLocaleString('en-US')} sq ft (${areaM2.toFixed(1)} m²)`
        : `${areaM2.toFixed(1)} m² (${Math.round(areaSqFt).toLocaleString('en-US')} sq ft)`;

      const finishLabel = isUsa ? colorObj.nameEn : colorObj.nameEs;
      const substrateName = getSubstrateShortName(surfaceSelect.value, isUsa);
      const kitsWordEs = recommendedKits === 1 ? 'Kit recomendado' : 'Kits recomendados';
      const kitsWordEn = recommendedKits === 1 ? 'Recommended Kit' : 'Recommended Kits';

      setText('calc-tone-badge', `${finishLabel} · ${colorObj.sku}`);

      if (resultOut) {
        if (isUsa) {
          resultOut.textContent =
            minKits === maxKits
              ? `${recommendedKits} ${kitsWordEn} · ${substrateName}`
              : `${recommendedKits} ${kitsWordEn} (${minKits}–${maxKits} Kits) · ${substrateName}`;
        } else {
          resultOut.textContent =
            minKits === maxKits
              ? `${recommendedKits} ${kitsWordEs} · ${substrateName}`
              : `${recommendedKits} ${kitsWordEs} (rango: ${minKits} a ${maxKits} Kits) · ${substrateName}`;
        }
      }

      setText(
        'lbl-out-powder',
        isUsa
          ? `FINE POWDER (${recommendedKits} ${recommendedKits === 1 ? 'KIT' : 'KITS'})`
          : `POLVO FINO (${recommendedKits} ${recommendedKits === 1 ? 'KIT' : 'KITS'})`
      );
      setText(
        'lbl-out-water',
        isUsa
          ? `CHUKUM WATER (${recommendedKits} ${recommendedKits === 1 ? 'KIT' : 'KITS'})`
          : `AGUA DE CHUKUM (${recommendedKits} ${recommendedKits === 1 ? 'KIT' : 'KITS'})`
      );
      setText('lbl-out-bond', isUsa ? 'IKAL BOND PRIMER' : 'PROMOTOR IKAL BOND');

      if (sacksOut) {
        sacksOut.textContent = isUsa ? `${totalSacks} bags` : `${totalSacks} sacos`;
      }
      setText(
        'calc-sacks-sub',
        isUsa
          ? `${totalKg} kg · ${Math.round(totalKg * 2.2046)} lbs (20 kg each)`
          : `${totalKg} kg · ${Math.round(totalKg * 2.2046)} lbs (20 kg c/u)`
      );

      if (waterOut) {
        waterOut.textContent = isUsa
          ? `${recommendedKits} ${recommendedKits === 1 ? 'drum' : 'drums'} · ${totalWaterL} L`
          : `${recommendedKits} ${recommendedKits === 1 ? 'bidón' : 'bidones'} · ${totalWaterL} L`;
      }
      setText(
        'calc-water-sub',
        isUsa
          ? `${mixWaterL} L mix + ${cureWaterL} L burnish/cure`
          : `${mixWaterL} L mezcla + ${cureWaterL} L pulido/curado`
      );

      if (bondOut) {
        bondOut.textContent = isUsa
          ? `${bondCans} ${bondCans === 1 ? 'can' : 'cans'}`
          : `${bondCans} ${bondCans === 1 ? 'lata' : 'latas'}`;
      }
      const totalBondL = (bondCans * 2.5).toFixed(1);
      setText(
        'calc-bond-sub',
        isUsa
          ? `${totalBondL} L total (2.5 L each)`
          : `${totalBondL} L total (2.5 L c/u)`
      );

      if (priceOut) {
        if (isUsa) {
          const shipLabel =
            deliveryMethod === 'RECOLECTA'
              ? '· Miami Warehouse Pickup (by appointment)'
              : shippingCostUsd > 0
              ? `· + ~$${shippingCostUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD shipping ref.`
              : '· Shipping & taxes quoted upon review';
          priceOut.textContent = `Surface: ${areaDisplay} · Material ref.: $${subtotalUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD ($${unitPriceUsd.toFixed(2)} USD/kit) ${shipLabel}`;
        } else {
          priceOut.textContent = `Superficie ingresada: ${areaDisplay} · Acabado ${colorObj.nameEs} (${colorObj.sku})`;
        }
      }

      if (parcelsOut) {
        const lowSqFt = Math.round(low * 10.7639);
        const highSqFt = Math.round(high * 10.7639);
        parcelsOut.textContent = isUsa
          ? `Coverage basis for ${substrateName}: ${lowSqFt}–${highSqFt} sq ft (${low}–${high} m²) per kit.`
          : `Base de cálculo para ${substrateName}: ${low} a ${high} m² (${lowSqFt} a ${highSqFt} sq ft) por kit.`;
      }

      // Renderizar comparativa interactiva sobre los 3 tipos de superficie para la misma área
      setText(
        'lbl-calc-compare',
        isUsa
          ? `COMPARATIVE CALCULATION BY SUBSTRATE (${areaDisplay})`
          : `CÁLCULO COMPARATIVO POR TIPO DE SUPERFICIE (${areaDisplay})`
      );
      const compareGrid = byId('calc-compare-grid');
      if (compareGrid) {
        const substrates = [
          { val: '11,15', low: 11, high: 15, nameEs: 'Durock / Tablaroca', nameEn: 'Durock / Drywall' },
          { val: '8,11', low: 8, high: 11, nameEs: 'Masilla / Superficie lisa', nameEn: 'Skim Coat / Smooth Plaster' },
          { val: '5,8', low: 5, high: 8, nameEs: 'Revoco / Mortero de cemento', nameEn: 'Stucco / Cement Plaster' }
        ];
        compareGrid.innerHTML = substrates
          .map((sub) => {
            const sMin = Math.ceil(areaM2 / sub.high);
            const sMax = Math.ceil(areaM2 / sub.low);
            const sRec = sMax;
            const sSacks = sRec * 3;
            const sWater = sRec * 20;
            const sLowFt = Math.round(sub.low * 10.7639);
            const sHighFt = Math.round(sub.high * 10.7639);
            const active = surfaceSelect.value === sub.val;
            const rangeTxt = isUsa
              ? `${sLowFt}–${sHighFt} sq ft (${sub.low}–${sub.high} m²) / kit`
              : `${sub.low}–${sub.high} m² (${sLowFt}–${sHighFt} sq ft) / kit`;
            const kitsTxt =
              sMin === sMax
                ? `${sRec} ${sRec === 1 ? 'Kit' : 'Kits'}`
                : isUsa
                ? `${sMin}–${sMax} Kits`
                : `${sMin} a ${sMax} Kits`;
            const detailTxt = isUsa
              ? `Rec: ${sRec} ${sRec === 1 ? 'Kit' : 'Kits'} · ${sSacks} bags · ${sWater} L`
              : `Rec: ${sRec} ${sRec === 1 ? 'Kit' : 'Kits'} · ${sSacks} sacos · ${sWater} L`;
            return `
              <button type="button" class="calc-compare-card${active ? ' is-active' : ''}" data-pick-substrate="${sub.val}" aria-pressed="${active ? 'true' : 'false'}">
                <span class="calc-compare-head">
                  <span class="calc-compare-name">${isUsa ? sub.nameEn : sub.nameEs}</span>
                  ${active ? `<span class="calc-compare-tag">${isUsa ? 'ACTIVE' : 'ACTUAL'}</span>` : ''}
                </span>
                <span class="calc-compare-range">${rangeTxt}</span>
                <span class="calc-compare-kits">${kitsTxt}</span>
                <span class="calc-compare-detail">${detailTxt}</span>
              </button>
            `;
          })
          .join('');
        compareGrid.querySelectorAll('[data-pick-substrate]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const nextVal = btn.getAttribute('data-pick-substrate');
            if (nextVal && surfaceSelect) {
              surfaceSelect.value = nextVal;
              computeEstimate();
            }
          });
        });
      }

      const shippingRow = byId('qq-shipping-options-row');
      if (shippingRow) {
        shippingRow.hidden = deliveryMethod === 'RECOLECTA';
      }

      // Actualizar enlaces de WhatsApp con el cálculo listo para enviar
      const waMsgEs = `Hola IKAL CHUKUM, quiero cotizar mi proyecto:\n• Superficie: ${areaDisplay}\n• Aplicación: ${substrateName}\n• Acabado: ${colorObj.nameEs} (${colorObj.sku})\n• Estimación: ${recommendedKits} Kits (${totalSacks} sacos de 20 kg + ${totalWaterL} L Agua de Chukum + ${bondCans} IKAL BOND).`;
      const waMsgEn = `Hello IKAL CHUKUM, I would like to request a quote:\n• Surface area: ${areaDisplay}\n• Application: ${substrateName}\n• Finish: ${colorObj.nameEn} (${colorObj.sku})\n• Estimate: ${recommendedKits} Kits (${totalSacks} bags × 20 kg + ${totalWaterL} L Chukum Water + ${bondCans} IKAL BOND).`;
      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(isUsa ? waMsgEn : waMsgEs)}`;

      ['mx-whatsapp-calc-btn', 'calc-whatsapp-direct-link', 'qq-whatsapp-btn', 'whatsapp-floating-btn', 'closing-cta-whatsapp'].forEach((id) => {
        const el = byId(id);
        if (el) el.href = waUrl;
      });

      return {
        areaM2: Number(areaM2.toFixed(2)),
        areaSqFt: Math.round(areaSqFt),
        minKits,
        maxKits,
        recommendedKits,
        totalSacks,
        totalWaterL,
        bondCans,
        colorObj,
        unitPriceUsd,
        subtotalUsd,
        shippingCostUsd,
        totalUsd,
        deliveryMethod,
        waUrl
      };
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const est = computeEstimate();
        const outBox = byId('calc-output-box');
        if (outBox) {
          outBox.classList.remove('is-pulsing');
          void outBox.offsetWidth;
          outBox.classList.add('is-pulsing');
          outBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        if (est) {
          trackEvent('calculator_estimate', {
            tone: est.colorObj.nameEs,
            target: `${est.colorObj.nameEs} · ${est.areaM2} m² · ${est.recommendedKits} kits`
          });
        }
      });
    }
    [areaInput, surfaceSelect, skuSelect, deliverySelect, carrierSelect].forEach((el) => {
      if (el) el.addEventListener('change', computeEstimate);
      if (el) el.addEventListener('input', computeEstimate);
    });

    const quoteForm = byId('quick-quote-form');
    const quoteFeedback = byId('quick-quote-feedback');
    if (quoteForm) {
      quoteForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const est = computeEstimate();
        if (!est) return;

        const clientName = (byId('qq-name')?.value || 'US Client').trim();
        const clientCompany = (byId('qq-company')?.value || '').trim();
        const clientEmail = (byId('qq-email')?.value || '').trim();
        const clientPhone = (byId('qq-phone')?.value || '').trim();
        const clientAddress = (byId('qq-address')?.value || '').trim();
        const clientCity = (byId('qq-city')?.value || 'Miami').trim();
        const clientState = (byId('qq-state')?.value || 'FL').trim();
        const clientZip = (byId('qq-zip')?.value || '33166').trim();
        const deliveryMethod = byId('qq-delivery')?.value || 'ENVIO';

        if (!/^\d{5}(-\d{4})?$/.test(clientZip)) {
          if (quoteFeedback) {
            quoteFeedback.hidden = false;
            quoteFeedback.style.color = '#f3c969';
            quoteFeedback.textContent = 'Please enter a valid 5-digit U.S. ZIP Code (e.g., 33139, 33166, 90210).';
          }
          return;
        }

        if (quoteFeedback) {
          quoteFeedback.hidden = false;
          quoteFeedback.style.color = 'var(--jade-bright)';
          quoteFeedback.textContent = 'Connecting with app.ikalchukum.com...';
        }

        const carrierSelectEl = byId('qq-carrier');
        const selectedCarrierText =
          deliveryMethod === 'RECOLECTA'
            ? 'Miami Warehouse Pickup (8357 NW 68ST)'
            : carrierSelectEl?.options[carrierSelectEl.selectedIndex]?.text || 'Pending shipping review';

        let officialFolio = null;
        let liveSynced = false;

        try {
          const res = await fetch('/api/usa/cotizar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name: clientName,
              company: clientCompany,
              email: clientEmail,
              phone: clientPhone,
              address: clientAddress,
              city: clientCity,
              state: clientState,
              zip: clientZip,
              deliveryMethod,
              productId: est.colorObj.productId,
              sku: est.colorObj.sku,
              toneName: est.colorObj.nameEn,
              kits: est.recommendedKits,
              unitPrice: est.unitPriceUsd,
              shippingCost: est.shippingCostUsd,
              shippingCarrier: selectedCarrierText,
              notes: `U.S. Web Quote Request · Finish: ${est.colorObj.nameEn} (${est.colorObj.sku}) · ${est.areaSqFt} sq ft (${est.areaM2} m²) · Address: ${clientAddress}, ${clientCity}, ${clientState} ${clientZip}`,
              syncLiveApp: true
            })
          });
          const data = await res.json();
          if (data?.liveSynced && data?.quote?.quoteNumber) {
            officialFolio = data.quote.quoteNumber;
            liveSynced = true;
          }
        } catch (err) {}

        if (quoteFeedback) {
          quoteFeedback.hidden = false;
          if (liveSynced && officialFolio) {
            quoteFeedback.style.color = 'var(--jade-bright)';
            quoteFeedback.innerHTML = `✓ <strong>Quote Request Registered:</strong> Folio <strong>${officialFolio}</strong> was created in <code>app.ikalchukum.com</code> for <strong>${est.recommendedKits} Kits (${est.colorObj.nameEn})</strong>. Our Miami team will confirm shipping and inventory.`;
          } else {
            quoteFeedback.style.color = 'var(--jade-bright)';
            quoteFeedback.innerHTML = `✓ <strong>Estimate Ready (${est.recommendedKits} Kits · ${est.colorObj.nameEn}):</strong> To complete your U.S. quote immediately, <a href="${est.waUrl}" target="_blank" rel="noopener" class="text-link" style="color:#fff;border-color:var(--jade)">send this calculation via WhatsApp ↗</a> or <a href="https://app.ikalchukum.com" target="_blank" rel="noopener" class="text-link" style="color:#fff;border-color:var(--jade)">sign in at app.ikalchukum.com ↗</a>.`;
          }
        }
      });
    }

    computeEstimate();
  }

  // ==========================================================================
  // 6. GALERÍA DE APLICACIONES (FICHAS LIMPIAS Y VARIEDAD FOTOGRÁFICA)
  // ==========================================================================
  let activeGalleryCat = '';
  let activeGalleryTone = '';

  function initGallery() {
    document.querySelectorAll('[data-gallery-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeGalleryCat = btn.dataset.galleryCat || '';
        document.querySelectorAll('[data-gallery-cat]').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
        const hubSelect = byId('filtro');
        if (hubSelect) hubSelect.value = activeGalleryCat;
        renderGallery();
      });
    });

    const toneFilter = byId('gallery-tone-filter');
    if (toneFilter) {
      toneFilter.addEventListener('change', () => {
        activeGalleryTone = toneFilter.value;
        renderGallery();
      });
    }

    const hubSelect = byId('filtro');
    if (hubSelect) {
      hubSelect.addEventListener('change', () => {
        activeGalleryCat = hubSelect.value;
        document.querySelectorAll('[data-gallery-cat]').forEach((b) => {
          b.classList.toggle('active', (b.dataset.galleryCat || '') === activeGalleryCat);
        });
        renderGallery();
      });
    }

    renderGallery();
  }

  function renderGallery() {
    const mainGrid = byId('editorial-gallery-grid');
    const hubGrid = byId('projects');
    const isUsa = currentRegion === 'usa';

    const filtered = state.projects.filter((p) => {
      const matchCat =
        !activeGalleryCat ||
        p.category === activeGalleryCat ||
        (Array.isArray(p.categories) && p.categories.includes(activeGalleryCat));
      const matchTone = !activeGalleryTone || p.tone === activeGalleryTone;
      return matchCat && matchTone;
    });

    if (mainGrid) {
      mainGrid.replaceChildren();
      if (!filtered.length) {
        const empty = document.createElement('p');
        empty.textContent = isUsa
          ? 'No applications match this filter yet.'
          : 'No hay obras con este filtro todavía.';
        mainGrid.append(empty);
      } else {
        filtered.forEach((item, index) => {
          const card = document.createElement('article');
          card.className = 'project-card' + (item.featured ? ' featured' : '');

          const galleryItems = Array.isArray(item.gallery) && item.gallery.length ? item.gallery : null;
          const totalMedia = galleryItems ? galleryItems.length : 1;
          const videoCount = galleryItems ? galleryItems.filter((g) => g.type === 'video').length : (item.video ? 1 : 0);
          const photoCount = totalMedia - videoCount;

          const media = document.createElement('div');
          media.className = 'project-media is-clickable';
          media.setAttribute('role', 'button');
          media.setAttribute('tabindex', '0');
          media.setAttribute('aria-label', isUsa ? `Open project gallery: ${item.titleEn || item.title}` : `Abrir galería del proyecto: ${item.title}`);
          media.addEventListener('click', () => openProjectModal(item));
          media.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openProjectModal(item);
            }
          });

          const img = document.createElement('img');
          img.loading = 'lazy';
          img.src = item.photo || 'assets/photos/casa-playa-sala.jpg';
          img.alt = isUsa && item.titleEn ? item.titleEn : item.title;

          const plateNum = document.createElement('span');
          plateNum.className = 'project-plate-num';
          plateNum.textContent = String(index + 1).padStart(2, '0');

          const badges = document.createElement('div');
          badges.className = 'project-badges';
          const bCat = document.createElement('span');
          bCat.className = 'badge-cat';
          const locText = isUsa && item.locationEn ? item.locationEn : item.location || 'Yucatán';
          bCat.textContent = `${item.category} · ${locText}`;
          const bTone = document.createElement('span');
          bTone.className = 'badge-tone';
          bTone.textContent = isUsa ? `Finish: ${item.tone || 'Natural'}` : `Tono ${item.tone || 'Natural'}`;
          badges.append(bCat, bTone);
          media.append(img, plateNum, badges);

          if (totalMedia > 1) {
            const countPill = document.createElement('span');
            countPill.className = 'project-count-pill';
            if (videoCount > 0) {
              countPill.textContent = isUsa
                ? `${photoCount} photos · ${videoCount} video`
                : `${photoCount} fotos · ${videoCount} video`;
            } else {
              countPill.textContent = isUsa ? `${photoCount} photos` : `${photoCount} fotos`;
            }
            media.append(countPill);
          }

          const body = document.createElement('div');
          body.className = 'project-body';
          const h3 = document.createElement('h3');
          h3.style.cursor = 'pointer';
          h3.textContent = isUsa && item.titleEn ? item.titleEn : item.title;
          h3.addEventListener('click', () => openProjectModal(item));
          const credits = document.createElement('div');
          credits.className = 'project-credits';
          credits.textContent = isUsa && item.creditsEn ? item.creditsEn : item.credits;
          const desc = document.createElement('p');
          desc.textContent = isUsa && item.descriptionEn ? item.descriptionEn : item.description;

          const foot = document.createElement('div');
          foot.className = 'project-footer';
          const btnInspect = document.createElement('button');
          btnInspect.type = 'button';
          btnInspect.className = 'text-link';
          btnInspect.textContent =
            totalMedia > 1
              ? (isUsa ? `Open project gallery (${totalMedia}) →` : `Ver galería del proyecto (${totalMedia}) →`)
              : (isUsa ? 'Application details →' : 'Detalles de aplicación →');
          btnInspect.addEventListener('click', () => openProjectModal(item));

          const skuTag = document.createElement('small');
          skuTag.style.color = 'var(--ink-muted)';
          skuTag.textContent = item.sku || 'KIT-NAT-001';

          foot.append(btnInspect, skuTag);
          body.append(h3, credits, desc, foot);
          card.append(media, body);
          mainGrid.append(card);
        });
      }
    }

    if (hubGrid) {
      hubGrid.replaceChildren();
      if (!filtered.length) {
        const p = document.createElement('p');
        p.textContent = isUsa ? 'No projects in this category yet.' : 'Todavía no hay obras en esta categoría.';
        hubGrid.append(p);
      } else {
        filtered.forEach((item) => {
          hubGrid.append(createCommunityCard(item));
        });
      }
    }
  }

  // ==========================================================================
  // 7. BLOG TÉCNICO BILINGÜE
  // ==========================================================================
  let activeBlogCat = '';

  function initBlog() {
    document.querySelectorAll('[data-blog-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeBlogCat = btn.dataset.blogCat || '';
        document.querySelectorAll('[data-blog-cat]').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
        renderBlogs();
      });
    });
    renderBlogs();
  }

  function renderBlogs() {
    const mainBlogGrid = byId('editorial-blog-grid');
    const hubBlogGrid = byId('hub-blog-grid');
    const isUsa = currentRegion === 'usa';

    const filtered = state.blogs.filter((b) => !activeBlogCat || b.category === activeBlogCat);

    if (mainBlogGrid) {
      mainBlogGrid.replaceChildren();
      filtered.forEach((post) => {
        const card = document.createElement('article');
        card.className = 'blog-card';

        const media = document.createElement('div');
        media.className = 'blog-card-media';
        const img = document.createElement('img');
        img.loading = 'lazy';
        img.src = post.image || 'assets/photos/venancio-maestro.jpg';
        img.alt = isUsa && post.titleEn ? post.titleEn : post.title;
        media.append(img);

        const body = document.createElement('div');
        body.className = 'blog-card-body';
        const meta = document.createElement('div');
        meta.className = 'blog-meta';
        meta.textContent = `${post.category} · ${isUsa && post.readTimeEn ? post.readTimeEn : post.readTime || '4 min'}`;
        const h3 = document.createElement('h3');
        h3.textContent = isUsa && post.titleEn ? post.titleEn : post.title;
        const p = document.createElement('p');
        p.textContent = isUsa && post.summaryEn ? post.summaryEn : post.summary;

        const foot = document.createElement('div');
        foot.className = 'blog-card-foot';
        const readBtn = document.createElement('button');
        readBtn.type = 'button';
        readBtn.className = 'text-link';
        readBtn.textContent = isUsa ? 'Read technical guide →' : 'Leer guía completa →';
        readBtn.addEventListener('click', () => openBlogModal(post));

        foot.append(readBtn);
        body.append(meta, h3, p, foot);
        card.append(media, body);
        mainBlogGrid.append(card);
      });
    }

    if (hubBlogGrid) {
      hubBlogGrid.replaceChildren();
      state.blogs.forEach((post) => {
        const box = document.createElement('article');
        box.style.background = 'var(--paper-card)';
        box.style.border = '1px solid var(--line)';
        box.style.padding = '20px';
        const meta = document.createElement('small');
        meta.className = 'blog-meta';
        meta.style.display = 'block';
        meta.textContent = post.category;
        const h4 = document.createElement('h4');
        h4.style.fontSize = '24px';
        h4.style.margin = '8px 0';
        h4.textContent = isUsa && post.titleEn ? post.titleEn : post.title;
        const p = document.createElement('p');
        p.style.fontSize = '17px';
        p.textContent = isUsa && post.summaryEn ? post.summaryEn : post.summary;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'text-link';
        btn.textContent = isUsa ? 'Open full guide →' : 'Abrir guía completa →';
        btn.addEventListener('click', () => openBlogModal(post));
        box.append(meta, h4, p, btn);
        hubBlogGrid.append(box);
      });
    }
  }

  // ==========================================================================
  // 8. MODALES DE OBRA, ARTÍCULO TÉCNICO Y AVISO DE PRIVACIDAD (LFPDPPP MÉXICO / EE.UU.)
  // ==========================================================================
  let activeModalKeyHandler = null;

  function openProjectModal(project) {
    const backdrop = byId('editorial-modal');
    const body = byId('editorial-modal-body');
    if (!backdrop || !body) return;
    const isUsa = currentRegion === 'usa';
    body.replaceChildren();

    if (activeModalKeyHandler) {
      document.removeEventListener('keydown', activeModalKeyHandler);
      activeModalKeyHandler = null;
    }

    const eyebrow = document.createElement('p');
    eyebrow.className = 'eyebrow';
    eyebrow.textContent = `IKAL CHUKUM® · ${project.category} · ${project.sku || 'KIT-NAT-001'}`;

    const h2 = document.createElement('h2');
    h2.style.fontSize = 'clamp(34px, 4.2vw, 54px)';
    h2.style.marginBottom = '10px';
    h2.textContent = isUsa && project.titleEn ? project.titleEn : project.title;

    const meta = document.createElement('p');
    meta.style.color = 'var(--teal)';
    meta.style.marginBottom = '20px';
    const locLabel = isUsa && project.locationEn ? project.locationEn : project.location || 'Yucatán';
    const credLabel = isUsa && project.creditsEn ? project.creditsEn : project.credits;
    meta.textContent = `${credLabel} · ${locLabel}`;

    const slides =
      Array.isArray(project.gallery) && project.gallery.length
        ? project.gallery
        : [
            {
              type: project.video ? 'video' : 'image',
              src: project.video || project.photo || 'assets/photos/casa-playa-sala.jpg',
              poster: project.photo,
              captionEs: project.title,
              captionEn: project.titleEn || project.title
            }
          ];

    let activeSlideIdx = 0;

    const stage = document.createElement('div');
    stage.className = 'project-modal-stage';

    const mediaWrap = document.createElement('div');
    mediaWrap.className = 'project-modal-media-wrap';

    const captionBar = document.createElement('div');
    captionBar.className = 'project-modal-caption';
    const captionText = document.createElement('span');
    const counterText = document.createElement('span');
    counterText.className = 'counter';
    captionBar.append(captionText, counterText);

    stage.append(mediaWrap, captionBar);

    let thumbBtns = [];

    function renderSlide(idx) {
      activeSlideIdx = (idx + slides.length) % slides.length;
      const slide = slides[activeSlideIdx];
      mediaWrap.replaceChildren();

      if (slide.type === 'video') {
        const vid = document.createElement('video');
        vid.src = slide.src;
        if (slide.poster) vid.poster = slide.poster;
        vid.controls = true;
        vid.autoplay = true;
        vid.loop = true;
        vid.playsInline = true;
        mediaWrap.append(vid);
      } else {
        const img = document.createElement('img');
        img.src = slide.src;
        img.alt = (isUsa ? slide.captionEn : slide.captionEs) || h2.textContent;
        mediaWrap.append(img);
      }

      if (slides.length > 1) {
        const prevBtn = document.createElement('button');
        prevBtn.type = 'button';
        prevBtn.className = 'project-modal-nav prev';
        prevBtn.setAttribute('aria-label', isUsa ? 'Previous' : 'Anterior');
        prevBtn.textContent = '‹';
        prevBtn.addEventListener('click', () => renderSlide(activeSlideIdx - 1));

        const nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'project-modal-nav next';
        nextBtn.setAttribute('aria-label', isUsa ? 'Next' : 'Siguiente');
        nextBtn.textContent = '›';
        nextBtn.addEventListener('click', () => renderSlide(activeSlideIdx + 1));

        mediaWrap.append(prevBtn, nextBtn);
      }

      captionText.textContent = (isUsa ? slide.captionEn : slide.captionEs) || h2.textContent;
      counterText.textContent = `${activeSlideIdx + 1} / ${slides.length}`;

      thumbBtns.forEach((tb, i) => {
        tb.classList.toggle('is-active', i === activeSlideIdx);
      });
    }

    body.append(eyebrow, h2, meta, stage);

    if (slides.length > 1) {
      const thumbsWrap = document.createElement('div');
      thumbsWrap.className = 'project-modal-thumbs';
      thumbBtns = slides.map((slide, idx) => {
        const tb = document.createElement('button');
        tb.type = 'button';
        tb.className = 'project-modal-thumb' + (idx === 0 ? ' is-active' : '');
        tb.setAttribute('aria-label', (isUsa ? slide.captionEn : slide.captionEs) || `Slide ${idx + 1}`);
        const tImg = document.createElement('img');
        tImg.src = slide.type === 'video' ? (slide.poster || project.photo) : slide.src;
        tImg.alt = (isUsa ? slide.captionEn : slide.captionEs) || h2.textContent;
        tImg.loading = 'lazy';
        tb.append(tImg);
        if (slide.type === 'video') {
          const vTag = document.createElement('span');
          vTag.className = 'thumb-video-tag';
          vTag.textContent = '▶ VIDEO';
          tb.append(vTag);
        }
        tb.addEventListener('click', () => renderSlide(idx));
        thumbsWrap.append(tb);
        return tb;
      });
      body.append(thumbsWrap);

      activeModalKeyHandler = (e) => {
        if (backdrop.hidden) return;
        if (e.key === 'ArrowLeft') renderSlide(activeSlideIdx - 1);
        if (e.key === 'ArrowRight') renderSlide(activeSlideIdx + 1);
      };
      document.addEventListener('keydown', activeModalKeyHandler);
    }

    renderSlide(0);

    const desc = document.createElement('p');
    desc.style.fontSize = '21px';
    desc.textContent = isUsa && project.descriptionEn ? project.descriptionEn : project.description;

    const techBox = document.createElement('div');
    techBox.style.background = 'var(--paper-warm)';
    techBox.style.borderLeft = '3px solid var(--teal)';
    techBox.style.padding = '16px 20px';
    techBox.style.margin = '20px 0 28px';
    const notesText = isUsa && project.technicalNotesEn ? project.technicalNotesEn : project.technicalNotes;
    techBox.innerHTML = isUsa
      ? `<strong>Technical Specification:</strong><br>${notesText || ''}`
      : `<strong>Especificación Técnica:</strong><br>${notesText || ''}`;

    const ctaRow = document.createElement('div');
    ctaRow.style.display = 'flex';
    ctaRow.style.flexWrap = 'wrap';
    ctaRow.style.gap = '12px';

    const quoteBtn = document.createElement('button');
    quoteBtn.type = 'button';
    quoteBtn.className = 'button small jade';
    quoteBtn.textContent = isUsa ? 'Get a quote for this finish →' : 'Cotizar este acabado →';
    quoteBtn.addEventListener('click', () => {
      backdrop.hidden = true;
      const skuSelect = byId('calc-sku');
      if (skuSelect && project.tone) {
        skuSelect.value = project.tone;
        skuSelect.dispatchEvent(new Event('change'));
      }
      navigateToPage('cotizador');
    });

    ctaRow.append(quoteBtn);
    body.append(desc, techBox, ctaRow);
    backdrop.hidden = false;
    trackEvent('gallery_project_open', {
      project: project.title,
      tone: project.tone || 'Natural',
      category: project.category || 'Galería'
    });
  }

  function openBlogModal(post) {
    const backdrop = byId('editorial-modal');
    const body = byId('editorial-modal-body');
    if (!backdrop || !body) return;
    const isUsa = currentRegion === 'usa';
    body.replaceChildren();

    const eyebrow = document.createElement('p');
    eyebrow.className = 'eyebrow';
    eyebrow.textContent = `IKAL CHUKUM · ${post.category} · ${isUsa && post.readTimeEn ? post.readTimeEn : post.readTime || '5 min'}`;

    const h2 = document.createElement('h2');
    h2.style.fontSize = 'clamp(34px, 4.2vw, 54px)';
    h2.style.marginBottom = '12px';
    h2.textContent = isUsa && post.titleEn ? post.titleEn : post.title;

    const meta = document.createElement('p');
    meta.style.color = 'var(--ink-muted)';
    meta.style.marginBottom = '20px';
    meta.textContent = `${post.author || 'IKAL Technical Team'} · ${post.date || '2026'}`;

    const img = document.createElement('img');
    img.src = post.image || 'assets/photos/venancio-maestro.jpg';
    img.alt = h2.textContent;
    img.style.width = '100%';
    img.style.maxHeight = '400px';
    img.style.objectFit = 'cover';
    img.style.marginBottom = '24px';

    body.append(eyebrow, h2, meta, img);

    const paragraphs = isUsa && Array.isArray(post.contentEn) ? post.contentEn : post.content || [post.summary];
    paragraphs.forEach((paragraph) => {
      const p = document.createElement('p');
      p.style.fontSize = '20px';
      p.style.marginBottom = '16px';
      p.textContent = paragraph;
      body.append(p);
    });

    if (post.pdfUrl) {
      const dl = document.createElement('a');
      dl.href = post.pdfUrl;
      dl.target = '_blank';
      dl.rel = 'noopener';
      dl.className = 'button small';
      dl.style.margin = '12px 0 8px';
      dl.textContent = isUsa ? 'Open Official PDF Document' : 'Abrir Documento Técnico Oficial (PDF)';
      body.append(dl);
    }

    backdrop.hidden = false;
  }

  function openPrivacyModal() {
    const backdrop = byId('editorial-modal');
    const body = byId('editorial-modal-body');
    if (!backdrop || !body) return;
    const isUsa = currentRegion === 'usa';
    body.replaceChildren();

    if (isUsa) {
      body.innerHTML = `
        <p class="eyebrow">PRIVACY NOTICE &amp; TERMS · IKAL CHUKUM®</p>
        <h2 style="font-size:clamp(32px,4vw,48px);margin-bottom:14px">Privacy Notice &amp; Terms of Use</h2>
        <p style="font-size:18px;margin-bottom:14px">
          <strong>1. Data Controller:</strong> IKAL CHUKUM®, with production facilities in Mérida, Yucatán, Mexico, and U.S. distribution warehouse at 8357 NW 68ST, Miami, FL 33166 (contact email: <a href="mailto:proyectos@ikalchukum.com" style="color:var(--teal)">proyectos@ikalchukum.com</a> · WhatsApp <code>+52 1 999 275 8500</code>), is responsible for the processing and protection of the personal data you provide through this website.
        </p>
        <p style="font-size:18px;margin-bottom:14px">
          <strong>2. Information Collected:</strong> When you request a project quote, shipping calculation, or submit an architectural project to the Living Archive, we collect your name, studio or company name, email address, phone/WhatsApp number, delivery city/state/ZIP code, and project photographs and credits you voluntarily submit.
        </p>
        <p style="font-size:18px;margin-bottom:14px">
          <strong>3. Purpose of Processing:</strong> Your information is used exclusively to: (a) prepare material estimates, shipping quotes, and order follow-up through <code>app.ikalchukum.com</code> or WhatsApp; (b) provide technical support regarding substrate preparation and application; and (c) review and credit architectural projects submitted to our public gallery with the author’s consent.
        </p>
        <p style="font-size:18px;margin-bottom:14px">
          <strong>4. Your Rights (Access, Correction, Deletion):</strong> We do not sell or rent your personal data to third parties. You may request access, correction, or deletion of your personal data or published project credits at any time by writing to <a href="mailto:proyectos@ikalchukum.com" style="color:var(--teal)">proyectos@ikalchukum.com</a>.
        </p>
        <p style="font-size:18px;margin-bottom:14px">
          <strong>5. Terms of Technical Specification &amp; Application:</strong> Because IKAL CHUKUM® is a natural artisanal mineral finish applied by hand, subtle variations in tone and texture are inherent to the material. Coverage rates (11–15 m² / 118–161 sq ft on Durock/Drywall, 8–11 m² / 86–118 sq ft on Skim Coat / Smooth Plaster, and 5–8 m² / 54–86 sq ft on Stucco / Cement Plaster per 60 kg + 20 L kit) are approximate measurements subject to substrate roughness, absorption, and applicator technique. We recommend performing an on-site sample prior to full execution.
        </p>
        <p style="font-size:18px;margin-bottom:14px">
          <strong>6. Cookies &amp; Web Analytics:</strong> This website uses anonymized analytics and measurement tools (such as Microsoft Clarity, Google Analytics 4, and Meta Pixel) to understand visitor traffic, improve user experience, and measure project inquiries. You may disable cookies at any time through your browser settings.
        </p>
      `;
    } else {
      body.innerHTML = `
        <p class="eyebrow">AVISO DE PRIVACIDAD Y TÉRMINOS · IKAL CHUKUM® (LFPDPPP MÉXICO)</p>
        <h2 style="font-size:clamp(32px,4vw,48px);margin-bottom:14px">Aviso de Privacidad Integral y Términos de Uso</h2>
        <p style="font-size:18px;margin-bottom:14px">
          <strong>1. Identidad y domicilio del responsable:</strong> IKAL CHUKUM®, con domicilio en Mérida, Yucatán, México (correo de contacto: <a href="mailto:proyectos@ikalchukum.com" style="color:var(--teal)">proyectos@ikalchukum.com</a> y WhatsApp <code>+52 1 999 275 8500</code>), en cumplimiento con la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP), es responsable del uso y protección de sus datos personales.
        </p>
        <p style="font-size:18px;margin-bottom:14px">
          <strong>2. Datos personales que recabamos:</strong> Para las finalidades señaladas en el presente aviso, podemos recabar: nombre completo, nombre del despacho o empresa, correo electrónico, número telefónico / WhatsApp, país, ciudad o código postal de entrega, así como fotografías de obra, ubicación general, metraje y créditos de autoría que usted envíe voluntariamente en la sección Archivo Vivo.
        </p>
        <p style="font-size:18px;margin-bottom:14px">
          <strong>3. Finalidades del tratamiento:</strong> Los datos recabados se utilizan únicamente para: (a) elaborar cotizaciones de Kits IKAL CHUKUM, calcular costos de envío nacional o internacional y dar seguimiento a sus pedidos a través de <code>app.ikalchukum.com</code> o WhatsApp; (b) brindar asesoría técnica sobre preparación de sustratos y aplicación; y (c) publicar en nuestra galería las obras enviadas por arquitectos y aplicadores con sus respectivos créditos autorizados.
        </p>
        <p style="font-size:18px;margin-bottom:14px">
          <strong>4. Derechos ARCO (Acceso, Rectificación, Cancelación y Oposición):</strong> Usted tiene derecho a conocer qué datos personales tenemos de usted, para qué los utilizamos y las condiciones del uso que les damos, así como a solicitar su rectificación, cancelación u oposición enviando una solicitud al correo <a href="mailto:proyectos@ikalchukum.com" style="color:var(--teal)">proyectos@ikalchukum.com</a>.
        </p>
        <p style="font-size:18px;margin-bottom:14px">
          <strong>5. Términos de Especificación Técnica y Aplicación:</strong> Al tratarse de un acabado mineral artesanal de origen natural aplicado a mano, cada superficie presenta variaciones sutiles de textura y matiz. Los rendimientos publicados por Kit de 60 kg + 20 L (11 a 15 m² en Durock/Tablaroca, 8 a 11 m² en Masilla / Superficie lisa y 5 a 8 m² en Revoco / Mortero de cemento) son medidas aproximadas de referencia sujetas a la rugosidad, nivelación y absorción del sustrato, así como a la técnica del aplicador. Se recomienda realizar una muestra previa en obra y seguir el Manual Profesional de Aplicación.
        </p>
        <p style="font-size:18px;margin-bottom:14px">
          <strong>6. Cookies y analítica web:</strong> Este sitio utiliza herramientas de medición y analítica web anónima (como Microsoft Clarity, Google Analytics 4 y Meta Pixel) para conocer estadísticas de tráfico, mapas de calor y mejorar la experiencia de navegación. Usted puede deshabilitar las cookies en cualquier momento desde la configuración de su navegador.
        </p>
      `;
    }

    backdrop.hidden = false;
  }

  // ==========================================================================
  // 9. ARCHIVO VIVO PÚBLICO (SIN SIMULADOR ADMIN)
  // ==========================================================================
  function createCommunityCard(item) {
    const box = document.createElement('article');
    box.style.background = 'var(--paper-card)';
    box.style.border = '1px solid var(--line)';
    box.style.padding = '20px';
    box.style.display = 'flex';
    box.style.flexDirection = 'column';
    box.style.gap = '10px';

    if (item.photo) {
      const img = document.createElement('img');
      img.src = item.photo;
      img.alt = item.title;
      img.style.width = '100%';
      img.style.height = '210px';
      img.style.objectFit = 'cover';
      box.append(img);
    }

    const meta = document.createElement('small');
    meta.style.fontFamily = 'var(--font-sans)';
    meta.style.fontSize = '11px';
    meta.style.letterSpacing = '0.14em';
    meta.style.textTransform = 'uppercase';
    meta.style.color = 'var(--teal)';
    meta.textContent = [item.authorName || item.role, item.category, item.tone ? `Tono ${item.tone}` : ''].filter(Boolean).join(' · ');

    const h4 = document.createElement('h4');
    h4.style.fontSize = '25px';
    h4.style.margin = '0';
    h4.textContent = item.title;

    const desc = document.createElement('p');
    desc.style.margin = '0';
    desc.style.fontSize = '17px';
    desc.style.color = 'var(--ink-soft)';
    desc.textContent = item.description;

    box.append(meta, h4, desc);

    if (item.credits) {
      const cred = document.createElement('small');
      cred.style.color = 'var(--ink-muted)';
      cred.textContent = item.credits;
      box.append(cred);
    }

    return box;
  }

  function showHubPanel(panelId) {
    document.querySelectorAll('.hub-panel').forEach((panel) => {
      panel.hidden = panel.id !== panelId;
    });
    document.querySelectorAll('.hub-tabs button[data-panel]').forEach((button) => {
      const active = button.dataset.panel === panelId;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  function renderDiscussions() {
    const feed = byId('discussions');
    if (!feed) return;
    feed.replaceChildren();
    state.discussions.forEach((item) => {
      feed.append(createCommunityCard(item));
    });
  }

  function initHubAndSubmissions() {
    document.querySelectorAll('[data-panel]').forEach((button) => {
      button.addEventListener('click', () => {
        showHubPanel(button.dataset.panel);
      });
    });

    const subForm = byId('submission');
    const photoInput = byId('photo');
    const photoPreview = byId('photo-preview');

    if (photoInput && photoPreview) {
      photoInput.addEventListener('change', () => {
        const file = photoInput.files[0];
        if (file && ['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
          photoPreview.src = URL.createObjectURL(file);
          photoPreview.hidden = false;
        } else {
          photoPreview.hidden = true;
        }
      });
    }

    if (subForm) {
      subForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const title = byId('title')?.value.trim();
        const description = byId('description')?.value.trim();

        if (!title || !description) {
          reportStatus('Completa el nombre del proyecto y la memoria descriptiva.');
          return;
        }

        subForm.reset();
        if (photoPreview) photoPreview.hidden = true;
        reportStatus(
          currentRegion === 'usa'
            ? '✓ Thank you. Your project details and credits have been received for editorial review.'
            : '✓ Gracias. Hemos recibido los datos y créditos de tu proyecto para su revisión editorial.'
        );
      });
    }

    const modalBackdrop = byId('editorial-modal');
    const modalClose = byId('editorial-modal-close');
    if (modalClose && modalBackdrop) {
      modalClose.addEventListener('click', () => {
        modalBackdrop.hidden = true;
      });
      modalBackdrop.addEventListener('click', (e) => {
        if (e.target === modalBackdrop) modalBackdrop.hidden = true;
      });
    }

    renderDiscussions();
  }

  // ==========================================================================
  // 10. VIDEOS BILINGÜES ADAPTATIVOS (PC HORIZONTAL / CELULAR VERTICAL) + FORMULARIO DE ENVÍO MUNDIAL
  // ==========================================================================
  function isMobileViewport() {
    return window.matchMedia && window.matchMedia('(max-width: 768px)').matches;
  }

  function setVideoSourceIfChanged(videoId, sourceId, newSrc) {
    const videoEl = byId(videoId);
    const sourceEl = byId(sourceId);
    if (!videoEl || !sourceEl) return;
    if (sourceEl.getAttribute('src') !== newSrc) {
      const wasPlaying = !videoEl.paused && !videoEl.ended;
      sourceEl.setAttribute('src', newSrc);
      videoEl.load();
      if (wasPlaying) {
        videoEl.play().catch(() => {});
      }
    }
  }

  function updateResponsiveVideos() {
    const isUsa = currentRegion === 'usa';
    const isMobile = isMobileViewport();

    // 1. Video principal del apartado de Envíos (Exportamos a todas partes del mundo / Exportamos a todo el país)
    const exportSrc = isUsa
      ? isMobile
        ? 'assets/media/coming-to-miami-cel.mp4'
        : 'assets/media/coming-to-miami-pc.mp4'
      : isMobile
        ? 'assets/media/exportamos-cel.mp4'
        : 'assets/media/exportamos-pc.mp4';

    setVideoSourceIfChanged('export-main-video', 'export-main-video-src', exportSrc);

    setText(
      'export-video-format-badge',
      isUsa
        ? isMobile
          ? '🇺🇸 English · Mobile Vertical (9:16)'
          : '🇺🇸 English · Desktop Widescreen (16:9)'
        : isMobile
          ? '🇲🇽 Español · Formato Celular (9:16)'
          : '🇲🇽 Español · Formato PC Horizontal (16:9)'
    );

    // 2. Video principal del Manual de Aplicación en Taller / Blog
    const workshopSrc = isUsa
      ? 'assets/media/tutorial-aplicacion-en.mp4'
      : 'assets/media/instructivo-aplicacion-es.mp4';
    setVideoSourceIfChanged('ws-main-video', 'ws-main-video-src', workshopSrc);

    setText(
      'vlib-device-note',
      isUsa
        ? isMobile
          ? '🇺🇸 English Edition · Optimized for Mobile (Vertical)'
          : '🇺🇸 English Edition · Optimized for Desktop (Widescreen)'
        : isMobile
          ? '🇲🇽 Edición Español · Optimizado para Celular (Vertical)'
          : '🇲🇽 Edición Español · Optimizado para PC (Horizontal)'
    );

    // 3. Videoteca completa con todos los videos en su idioma y formato (PC / Celular)
    const grid = byId('video-library-grid');
    if (!grid) return;

    const videosCatalog = isUsa
      ? [
          {
            badge: 'APPLICATION MANUAL · ENGLISH (16:9)',
            title: 'Pool & Surface Application Tutorial (English)',
            desc: 'Step-by-step substrate inspection, IKAL BOND application, mixing ratio, and trowel burnishing.',
            src: 'assets/media/tutorial-aplicacion-en.mp4',
            poster: 'assets/photos/venancio-maestro.jpg',
            vertical: false
          },
          {
            badge: isMobile ? 'NATIONWIDE U.S. · MOBILE (9:16)' : 'NATIONWIDE U.S. · DESKTOP (16:9)',
            title: 'Exportamos a todo el país · Miami & Nationwide Shipping',
            desc: 'Direct distribution from our Miami warehouse to architectural projects across the United States.',
            src: isMobile ? 'assets/media/coming-to-miami-cel.mp4' : 'assets/media/coming-to-miami-pc.mp4',
            poster: 'assets/photos/casa-playa-aerea.jpg',
            vertical: isMobile
          },
          {
            badge: isMobile ? 'DESIGNERS & ARCHITECTS · MOBILE (9:16)' : 'DESIGNERS & ARCHITECTS · DESKTOP (16:9)',
            title: 'IKAL CHUKUM® for Designers & Natural Architecture',
            desc: 'Organic mineral finishes for walls, curved ceilings, bathrooms, and turquoise water features.',
            src: isMobile ? 'assets/media/promo-miami-disenadores-cel.mp4' : 'assets/media/promo-miami-disenadores-pc.mp4',
            poster: 'assets/photos/piscina-casa-mococha.jpg',
            vertical: isMobile
          }
        ]
      : [
          {
            badge: 'MANUAL DE APLICACIÓN · ESPAÑOL (16:9)',
            title: 'Instructivo Oficial de Aplicación IKAL CHUKUM®',
            desc: 'Guía paso a paso: aplicación de puente adherente IKAL BOND, mezcla, capa base, segunda capa y pulido.',
            src: 'assets/media/instructivo-aplicacion-es.mp4',
            poster: 'assets/photos/venancio-maestro.jpg',
            vertical: false
          },
          {
            badge: isMobile ? 'EXPORTACIÓN MUNDIAL · CELULAR (9:16)' : 'EXPORTACIÓN MUNDIAL · PC (16:9)',
            title: 'Enviamos a todas partes del mundo',
            desc: 'Logística internacional desde Mérida y Miami hacia obras residenciales y hoteleras en cualquier país.',
            src: isMobile ? 'assets/media/exportamos-cel.mp4' : 'assets/media/exportamos-pc.mp4',
            poster: 'assets/photos/casa-playa-aerea.jpg',
            vertical: isMobile
          },
          {
            badge: isMobile ? 'HISTORIA & ORIGEN · CELULAR (9:16)' : 'ARQUITECTURA & DISEÑO · PC (16:9)',
            title: isMobile ? 'Historia y Esencia Ecológica de IKAL CHUKUM®' : 'IKAL CHUKUM® · Arquitectura Natural y Diseñadores',
            desc: isMobile
              ? 'El origen artesanal y ecológico del acabado mineral con extracto de chukum hecho en Yucatán.'
              : 'Recorrido por proyectos arquitectónicos, albercas con matices de cenote e interiores continuos.',
            src: isMobile ? 'assets/media/promo-historia-es-cel.mp4' : 'assets/media/promo-miami-disenadores-pc.mp4',
            poster: 'assets/photos/piscina-casa-mococha.jpg',
            vertical: isMobile
          }
        ];

    grid.replaceChildren();
    videosCatalog.forEach((v) => {
      const card = document.createElement('article');
      card.style.background = 'rgba(245,241,230,0.05)';
      card.style.border = '1px solid rgba(164,189,145,0.26)';
      card.style.borderRadius = '22px';
      card.style.overflow = 'hidden';
      card.style.display = 'flex';
      card.style.flexDirection = 'column';

      const vid = document.createElement('video');
      vid.controls = true;
      vid.playsInline = true;
      vid.preload = 'metadata';
      vid.poster = v.poster;
      vid.src = v.src;
      vid.style.width = '100%';
      vid.style.height = v.vertical ? '380px' : '220px';
      vid.style.objectFit = v.vertical ? 'contain' : 'cover';
      vid.style.background = '#05110f';

      const body = document.createElement('div');
      body.style.padding = '18px 20px';
      body.style.display = 'flex';
      body.style.flexDirection = 'column';
      body.style.gap = '6px';

      const badge = document.createElement('small');
      badge.style.fontFamily = 'var(--font-mono)';
      badge.style.fontSize = '10.5px';
      badge.style.letterSpacing = '0.12em';
      badge.style.color = 'var(--jade-bright)';
      badge.textContent = v.badge;

      const h4 = document.createElement('h4');
      h4.style.color = '#fff';
      h4.style.fontSize = '24px';
      h4.style.margin = '0';
      h4.textContent = v.title;

      const p = document.createElement('p');
      p.style.color = 'rgba(245,241,230,0.82)';
      p.style.fontSize = '15.5px';
      p.style.margin = '0';
      p.textContent = v.desc;

      body.append(badge, h4, p);
      card.append(vid, body);
      grid.append(card);
    });
  }

  function initWorldwideShippingForm() {
    const form = byId('worldwide-shipping-form');
    const feedback = byId('ww-feedback');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const isUsa = currentRegion === 'usa';
      const name = byId('ww-name')?.value.trim() || '';
      const contact = byId('ww-contact')?.value.trim() || '';
      const country = byId('ww-country')?.value.trim() || '';
      const volume = byId('ww-volume')?.value.trim() || '';
      const tone = byId('ww-tone')?.value || 'Natural';
      const appType = byId('ww-application')?.value || '';
      const notes = byId('ww-notes')?.value.trim() || '';

      const msg = isUsa
        ? `Hello IKAL CHUKUM, I would like a nationwide/international shipping quote:\n• Name/Studio: ${name}\n• Contact: ${contact}\n• Destination: ${country}\n• Estimated Area/Kits: ${volume}\n• Tone: ${tone}\n• Project Type: ${appType}\n• Notes/ZIP: ${notes || 'N/A'}`
        : `Hola IKAL CHUKUM, me gustaría cotizar un envío internacional / nacional:\n• Nombre/Despacho: ${name}\n• Contacto: ${contact}\n• Destino (País/Ciudad): ${country}\n• Superficie o Kits: ${volume}\n• Tono: ${tone}\n• Tipo de proyecto: ${appType}\n• Código postal / Notas: ${notes || 'N/A'}`;

      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
      if (feedback) {
        feedback.hidden = false;
        feedback.textContent = isUsa
          ? '✓ Opening WhatsApp with your shipping request details...'
          : '✓ Abriendo WhatsApp con los datos de tu solicitud de envío...';
      }
      trackEvent('form_submit', { form: 'envios_mundiales', tone, destination: country });
      window.open(waUrl, '_blank', 'noopener');
    });

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        updateResponsiveVideos();
      }, 250);
    });
  }

  function initAnalyticsListeners() {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href]');
      if (!link) return;
      const href = link.getAttribute('href') || '';
      if (href.includes('wa.me')) {
        trackEvent('whatsapp_click', { source_id: link.id || 'whatsapp_link' });
      } else if (href.includes('app.ikalchukum.com')) {
        trackEvent('app_click', { source_id: link.id || 'app_link' });
      }
    });

    document.querySelectorAll('[data-set-region]').forEach((btn) => {
      btn.addEventListener('click', () => {
        trackEvent('region_switch', { region: btn.dataset.setRegion || 'mx' });
      });
    });

    // Rastrear uso real del cotizador cuando el visitante ajusta área, sustrato o tono
    let calcTrackTimer = null;
    ['area', 'surface', 'calc-sku'].forEach((id) => {
      const el = byId(id);
      if (!el) return;
      el.addEventListener('change', () => {
        clearTimeout(calcTrackTimer);
        calcTrackTimer = setTimeout(() => {
          const areaVal = byId('area')?.value || '';
          const unitVal = byId('area-unit')?.value || 'm2';
          const subVal = byId('surface')?.value || '';
          const toneVal = byId('calc-sku')?.value || 'Natural';
          trackEvent('calculator_estimate', {
            tone: toneVal,
            target: `${toneVal} · ${areaVal || '?'} ${unitVal} · ${subVal || 'sustrato'}`
          });
        }, 700);
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initNavigationAndHero();
    initImmersionLab();
    initColorsSection();
    initSystemShowcase();
    initCalculator();
    initGallery();
    initBlog();
    initHubAndSubmissions();
    initWorldwideShippingForm();
    initAnalyticsListeners();
    setRegion(detectInitialRegion());
  });
})();
