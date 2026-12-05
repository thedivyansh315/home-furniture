/**
 * HD HOME FURNITURE CONTRACTOR - Live Site Data & Cloud Sync
 * Fetches live site settings (gallery, calculator rates, stats, FAQs, contact, AI note)
 * from Supabase when configured, with instant static fallback + local preview cache.
 */
(function () {
  const CACHE_KEY = 'hd_site_data_cache_v1';

  const clone = (obj) => JSON.parse(JSON.stringify(obj));

  const DEFAULT_SITE_DATA = {
    announcement: '📍 Serving All Over Himachal Pradesh (Shimla, Manali, Dharamshala, Mandi & beyond)',
    phoneDisplay: '8627824315',
    phoneIntl: '918627824315',
    stats: {
      projects: 670,
      team: 35,
      years: 30,
      running: 16
    },
    aiWelcomeHi: 'Namaste! Main HD Home Furniture AI Assistant hoon. Main aapki custom furniture, modular kitchen, wardrobe, doors, polishing aur Himachal Pradesh me site visit quote me madad kar sakta hoon.',
    aiWelcomeEn: 'Hello! I am HD Home Furniture AI Assistant. Ask me about modular kitchens, wardrobes, beds, sofas, doors, polishing, or book a free site visit across Himachal Pradesh.',
    gallery: {
      'Modern Kitchen': [
        { src: 'modern-kitchen-1.jpg', title: 'Modular L-Shape Kitchen' },
        { src: 'modern-kitchen-2.jpg', title: 'Premium Finish Kitchen Cabinets' },
        { src: 'demo-photo-3.svg', title: 'Demo Photo 3 (Replace with original)' },
        { src: 'demo-photo-4.svg', title: 'Demo Photo 4 (Replace with original)' }
      ],
      'Wardrobe & Almari': [
        { src: 'wardrobe-almari-1.jpg', title: 'Custom Wooden Wardrobe & Almari' },
        { src: 'demo-photo-2.svg', title: 'Demo Photo 2 (Replace with original)' },
        { src: 'demo-photo-3.svg', title: 'Demo Photo 3 (Replace with original)' },
        { src: 'demo-photo-4.svg', title: 'Demo Photo 4 (Replace with original)' }
      ],
      'Bed & Sofa': [
        { src: 'bed-sofa-1.jpg', title: 'Custom Solid Wood Bed & Sofa' },
        { src: 'demo-photo-2.svg', title: 'Demo Photo 2 (Replace with original)' },
        { src: 'demo-photo-3.svg', title: 'Demo Photo 3 (Replace with original)' },
        { src: 'demo-photo-4.svg', title: 'Demo Photo 4 (Replace with original)' }
      ],
      'Door & Window Work': [
        { src: 'door-window-1.jpg', title: 'Handcrafted Timber Door & Frame' },
        { src: 'demo-photo-2.svg', title: 'Demo Photo 2 (Replace with original)' },
        { src: 'demo-photo-3.svg', title: 'Demo Photo 3 (Replace with original)' },
        { src: 'demo-photo-4.svg', title: 'Demo Photo 4 (Replace with original)' }
      ],
      'TV Unit & Showcase': [
        { src: 'tv-unit-1.jpg', title: 'Modern Marble & Wood TV Unit' },
        { src: 'tv-unit-2.svg', title: 'Custom Wall-Mounted TV Showcase' },
        { src: 'tv-unit-4.svg', title: 'White & Teak Finish TV Unit' },
        { src: 'demo-photo-4.svg', title: 'Demo Photo 4 (Replace with original)' }
      ],
      'Polish & Repair': [
        { src: 'polish-repair-1.jpg', title: 'PU Polish & Wood Restoration' },
        { src: 'demo-photo-2.svg', title: 'Demo Photo 2 (Replace with original)' },
        { src: 'demo-photo-3.svg', title: 'Demo Photo 3 (Replace with original)' },
        { src: 'demo-photo-4.svg', title: 'Demo Photo 4 (Replace with original)' }
      ],
      'Hotel & Resort Interiors': [
        { src: 'hotel-resort-1.jpg', title: 'Luxury Hotel Suite Woodwork' },
        { src: 'demo-photo-2.svg', title: 'Demo Photo 2 (Replace with original)' },
        { src: 'demo-photo-3.svg', title: 'Demo Photo 3 (Replace with original)' },
        { src: 'demo-photo-4.svg', title: 'Demo Photo 4 (Replace with original)' }
      ],
      'Full Home Interior': [
        { src: 'full-home-1.jpg', title: 'Complete Home Custom Furnishing' },
        { src: 'demo-photo-2.svg', title: 'Demo Photo 2 (Replace with original)' },
        { src: 'demo-photo-3.svg', title: 'Demo Photo 3 (Replace with original)' },
        { src: 'demo-photo-4.svg', title: 'Demo Photo 4 (Replace with original)' }
      ]
    },
    calculatorRates: {
      kitchen: {
        label: 'Modular Kitchen',
        unit: 'sq.ft',
        prompt: '2. Approximate Area (sq.ft)',
        min: 30, max: 250, step: 5, def: 80,
        timeline: '12 – 18 Days',
        material: { standard: [1100, 1350], premium: [1400, 1800], luxury: [1900, 2500] },
        labour: { standard: [320, 420], premium: [430, 550], luxury: [580, 750] }
      },
      wardrobe: {
        label: 'Wardrobe & Almari',
        unit: 'sq.ft',
        prompt: '2. Wardrobe Front Area (sq.ft)',
        min: 25, max: 300, step: 5, def: 75,
        timeline: '7 – 12 Days',
        material: { standard: [950, 1200], premium: [1250, 1600], luxury: [1700, 2250] },
        labour: { standard: [280, 360], premium: [380, 480], luxury: [500, 650] }
      },
      tvunit: {
        label: 'TV Unit & Showcase',
        unit: 'sq.ft',
        prompt: '2. Wall Unit Area (sq.ft)',
        min: 15, max: 150, step: 5, def: 45,
        timeline: '5 – 9 Days',
        material: { standard: [850, 1100], premium: [1150, 1500], luxury: [1600, 2100] },
        labour: { standard: [260, 340], premium: [350, 450], luxury: [470, 600] }
      },
      bed: {
        label: 'Custom Bed',
        unit: 'Beds',
        prompt: '2. Number of Beds',
        min: 1, max: 20, step: 1, def: 2,
        timeline: '6 – 10 Days',
        material: { standard: [24000, 32000], premium: [34000, 46000], luxury: [50000, 72000] },
        labour: { standard: [7500, 10000], premium: [10500, 14000], luxury: [15000, 21000] }
      },
      sofa: {
        label: 'Custom Sofa Set',
        unit: 'Seats',
        prompt: '2. Total Seating Capacity',
        min: 3, max: 20, step: 1, def: 5,
        timeline: '7 – 12 Days',
        material: { standard: [5500, 7200], premium: [7500, 10500], luxury: [11500, 16500] },
        labour: { standard: [2200, 3000], premium: [3200, 4200], luxury: [4500, 6000] }
      },
      door: {
        label: 'Wooden Door & Frame',
        unit: 'Doors',
        prompt: '2. Number of Doors',
        min: 1, max: 30, step: 1, def: 4,
        timeline: '8 – 15 Days',
        material: { standard: [14000, 19000], premium: [21000, 30000], luxury: [34000, 52000] },
        labour: { standard: [4000, 5500], premium: [5800, 8000], luxury: [8500, 12500] }
      },
      fullhome: {
        label: 'Full Home Woodwork',
        unit: 'sq.ft',
        prompt: '2. Total Carpet Area (sq.ft)',
        min: 300, max: 3500, step: 50, def: 900,
        timeline: '30 – 60 Days',
        material: { standard: [650, 850], premium: [900, 1250], luxury: [1350, 1850] },
        labour: { standard: [210, 280], premium: [290, 380], luxury: [400, 540] }
      }
    },
    faqs: [
      {
        q: 'Do you offer free site visits and measurements across Himachal Pradesh?',
        a: 'Yes. We visit homes, villas, hotels, and commercial sites across Shimla, Manali, Kullu, Dharamshala, Kangra, Mandi, Solan, Bilaspur, and nearby areas for accurate measurements and design discussion.'
      },
      {
        q: "Which wood and plywood are best for Himachal's cold and rainy weather?",
        a: 'For kitchens and damp-prone walls, we recommend BWP (Boiling Water Proof) Marine Plywood or HDHMR boards. For doors, beds, and frames, seasoned Teak (Sagwan), Deodar, or Pine perform best long-term.'
      },
      {
        q: 'Can we hire you on a Labour-Only basis if we purchase our own material?',
        a: 'Yes, we offer both Labour-Only contracts (you supply wood/ply/hardware and our carpenters build & fit everything) and With-Material Turnkey contracts where we handle supply and execution end-to-end.'
      },
      {
        q: 'How many days does a typical Modular Kitchen or Wardrobe project take?',
        a: 'A standard wardrobe usually takes 7–12 days, a modular kitchen takes 12–18 days, and a full home or multi-room hotel interior takes 25–60 days depending on scope and polish curing time.'
      },
      {
        q: 'Do you undertake bulk woodwork for Hotels, Resorts, and Homestays?',
        a: 'Yes. With 35+ team members and 30+ years of experience, we execute complete multi-room hotel suites, cottages, wooden paneling, wardrobes, beds, and reception furniture on schedule.'
      },
      {
        q: 'How can I get an exact price quote for my project?',
        a: 'Use the Budget Calculator above or tap WhatsApp / Call on 8627824315 with rough room dimensions or reference photos. After a site measurement, we share a clear written quote.'
      }
    ]
  };

  const getCloudConfig = () => {
    const cfg = window.HD_CLOUD_CONFIG || {};
    const url = String(cfg.supabaseUrl || '').trim().replace(/\/+$/, '');
    const key = String(cfg.supabaseAnonKey || '').trim();
    const bucket = String(cfg.storageBucket || 'furniture-media').trim();
    return {
      url,
      key,
      bucket,
      isConfigured: Boolean(url && key)
    };
  };

  const mergeSiteData = (incoming) => {
    const base = clone(DEFAULT_SITE_DATA);
    if (!incoming || typeof incoming !== 'object') return base;
    if (typeof incoming.announcement === 'string' && incoming.announcement.trim()) {
      base.announcement = incoming.announcement.trim();
    }
    if (typeof incoming.phoneDisplay === 'string' && incoming.phoneDisplay.trim()) {
      base.phoneDisplay = incoming.phoneDisplay.trim();
    }
    if (typeof incoming.phoneIntl === 'string' && incoming.phoneIntl.trim()) {
      base.phoneIntl = incoming.phoneIntl.trim();
    }
    if (incoming.stats && typeof incoming.stats === 'object') {
      base.stats = { ...base.stats, ...incoming.stats };
    }
    if (typeof incoming.aiWelcomeHi === 'string' && incoming.aiWelcomeHi.trim()) {
      base.aiWelcomeHi = incoming.aiWelcomeHi.trim();
    }
    if (typeof incoming.aiWelcomeEn === 'string' && incoming.aiWelcomeEn.trim()) {
      base.aiWelcomeEn = incoming.aiWelcomeEn.trim();
    }
    if (incoming.gallery && typeof incoming.gallery === 'object') {
      Object.keys(base.gallery).forEach((cat) => {
        if (Array.isArray(incoming.gallery[cat]) && incoming.gallery[cat].length) {
          base.gallery[cat] = incoming.gallery[cat];
        }
      });
      // Also allow new categories if added from admin
      Object.keys(incoming.gallery).forEach((cat) => {
        if (!base.gallery[cat] && Array.isArray(incoming.gallery[cat]) && incoming.gallery[cat].length) {
          base.gallery[cat] = incoming.gallery[cat];
        }
      });
    }
    if (incoming.calculatorRates && typeof incoming.calculatorRates === 'object') {
      Object.keys(base.calculatorRates).forEach((k) => {
        if (incoming.calculatorRates[k]) {
          base.calculatorRates[k] = {
            ...base.calculatorRates[k],
            ...incoming.calculatorRates[k],
            material: {
              ...base.calculatorRates[k].material,
              ...(incoming.calculatorRates[k].material || {})
            },
            labour: {
              ...base.calculatorRates[k].labour,
              ...(incoming.calculatorRates[k].labour || {})
            }
          };
        }
      });
    }
    if (Array.isArray(incoming.faqs) && incoming.faqs.length) {
      base.faqs = incoming.faqs.filter((f) => f && f.q && f.a);
    }
    return base;
  };

  const readCachedData = () => {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      return raw ? mergeSiteData(JSON.parse(raw)) : clone(DEFAULT_SITE_DATA);
    } catch {
      return clone(DEFAULT_SITE_DATA);
    }
  };

  const writeCachedData = (data) => {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage restrictions
    }
  };

  const syncGalleryGlobals = (siteData) => {
    window.HD_SITE_DATA = siteData;
    window.FULL_GALLERY_DATA = clone(siteData.gallery);
  };

  const initialData = readCachedData();
  syncGalleryGlobals(initialData);

  const applyDomQuickFields = (siteData) => {
    const annEl = document.querySelector('.top-bar-left span');
    if (annEl && siteData.announcement) annEl.textContent = siteData.announcement;

    const phoneDigits = String(siteData.phoneDisplay || '8627824315').replace(/\D/g, '') || '8627824315';
    const intlDigits = String(siteData.phoneIntl || `91${phoneDigits}`).replace(/\D/g, '') || `91${phoneDigits}`;

    document.querySelectorAll('a[href^="tel:"]').forEach((a) => {
      a.href = `tel:+${intlDigits}`;
      if (/^\d{10}$/.test(a.textContent.trim())) {
        a.textContent = phoneDigits;
      }
      if (/^Call\s+\d{10}$/i.test(a.textContent.trim())) {
        a.textContent = `Call ${phoneDigits}`;
      }
    });

    document.querySelectorAll('a[href*="wa.me/"]').forEach((a) => {
      a.href = a.href.replace(/wa\.me\/\d+/, `wa.me/${intlDigits}`);
    });

    const statMap = [
      ['projects', siteData.stats?.projects],
      ['team', siteData.stats?.team],
      ['years', siteData.stats?.years],
      ['running', siteData.stats?.running]
    ];
    const counters = document.querySelectorAll('.stat-counter');
    counters.forEach((el, idx) => {
      const val = Number(statMap[idx]?.[1]);
      if (val > 0) {
        el.setAttribute('data-target', String(val));
        el.textContent = String(val);
      }
    });
  };

  const getAnonHeaders = (key) => {
    const headers = { apikey: key };
    if (String(key).startsWith('eyJ')) {
      headers.Authorization = `Bearer ${key}`;
    }
    return headers;
  };

  const fetchLiveSiteData = async () => {
    const cloud = getCloudConfig();
    if (!cloud.isConfigured) return null;

    const endpoint = `${cloud.url}/rest/v1/site_settings?id=eq.main&select=data`;
    const res = await fetch(endpoint, {
      method: 'GET',
      headers: getAnonHeaders(cloud.key)
    });
    if (!res.ok) return null;
    const rows = await res.json();
    const rowData = Array.isArray(rows) ? rows[0]?.data : null;
    if (!rowData) return null;
    const merged = mergeSiteData(rowData);
    writeCachedData(merged);
    syncGalleryGlobals(merged);
    return merged;
  };

  window.HD_SITE_SYNC = {
    DEFAULT_SITE_DATA,
    getCloudConfig,
    getAnonHeaders,
    mergeSiteData,
    writeCachedData,
    syncGalleryGlobals,
    fetchLiveSiteData,
    applyDomQuickFields
  };

  document.addEventListener('DOMContentLoaded', async () => {
    applyDomQuickFields(window.HD_SITE_DATA);
    try {
      const fresh = await fetchLiveSiteData();
      if (fresh) {
        applyDomQuickFields(fresh);
        window.dispatchEvent(new CustomEvent('hd:site-data-ready', { detail: fresh }));
      }
    } catch {
      // Keep cached/default data silently
    }
  });
})();
