/**
 * HD HOME FURNITURE AI ASSISTANT
 * Built-in bilingual (Hinglish & English) smart furniture & interior assistant.
 * No external API key required — runs 100% client-side with WhatsApp quote handoff.
 */

(function () {
  const getPhoneDisplay = () => window.HD_SITE_DATA?.phoneDisplay || '8627824315';
  const getPhoneIntl = () => window.HD_SITE_DATA?.phoneIntl || '918627824315';
  const PHONE_DISPLAY = getPhoneDisplay();
  const PHONE_INTL = getPhoneIntl();

  const SERVICE_KNOWLEDGE = {
    kitchen: {
      serviceKey: 'modular-kitchen',
      galleryCategory: 'Modern Kitchen',
      en: 'We craft custom Modular Kitchens (L-shape, U-shape, parallel & island) with marine ply / HDHMR, soft-close channels, granite/quartz counters, and sleek laminates tailored to your kitchen dimensions.',
      hi: 'Hum aapke kitchen ke size ke hisaab se custom Modular Kitchen (L-shape, U-shape, parallel) banate hain — marine ply / HDHMR, soft-close channels, stylish sunmica/laminates aur durable fittings ke saath.'
    },
    wardrobe: {
      serviceKey: 'bed-wardrobe',
      galleryCategory: 'Wardrobe & Almari',
      en: 'We build floor-to-ceiling Sliding & Hinged Wardrobes (Almari), loft storage, and custom Hydraulic / Solid Wood Beds with upholstered headboards and smooth soft-close hardware.',
      hi: 'Hum sliding aur hinged Wardrobes (Almari), loft cabinets, aur mazboot Hydraulic / Solid Wood Beds banate hain — cushioned headboard aur soft-close fittings ke saath.'
    },
    sofa: {
      serviceKey: 'furniture-work',
      galleryCategory: 'Bed & Sofa',
      en: 'Our Sofa & Living Room contracting includes custom L-shape & 5/7-seater sofas in seasoned teak/hardwood, luxury upholstery, center tables, and dining sets built to match your room.',
      hi: 'Living room ke liye hum custom L-shape aur 5/7-seater Sofa sets (seasoned teak/hardwood), center tables aur dining tables aapke room aur fabric choice ke mutabik banate hain.'
    },
    tv: {
      serviceKey: 'furniture-work',
      galleryCategory: 'TV Unit & Showcase',
      en: 'We design modern wall-mounted TV Units, wooden fluted panels, backlit showcases, and storage consoles customized for living rooms, bedrooms, and hotel suites.',
      hi: 'Hum modern wall-mounted TV Units, wooden paneling, backlit showcases aur storage consoles banate hain — ghar, villa aur hotel suites dono ke liye.'
    },
    door: {
      serviceKey: 'door-window',
      galleryCategory: 'Door & Window Work',
      en: 'We craft weather-ready solid Teak, Pine & Deodar Main Entrance Doors, carved panels, flush interior doors, chaukhats, and wooden windows ideal for Himachal homes.',
      hi: 'Hum Himachal ke mausam ke hisaab se mazboot Teak, Pine aur Deodar ke carved Main Doors, flush doors, chaukhat aur wooden windows banate aur fit karte hain.'
    },
    polish: {
      serviceKey: 'repair-polishing',
      galleryCategory: 'Polish & Repair',
      en: 'Our Repair & Polishing team restores old wooden furniture with PU, melamine, and natural matte finishes, fixes loose joints, hinges, drawer channels, and refreshes sofa upholstery.',
      hi: 'Purane furniture ki marammat aur PU / melamine / matte wood polishing ke liye humari team ghar/hotel par aakar joints, hinges, drawer channels aur polish sab naya jaisa kar deti hai.'
    },
    hotel: {
      serviceKey: 'custom-woodwork',
      galleryCategory: 'Hotel & Resort Interiors',
      en: 'With 30+ years experience and 670+ completed projects, we handle turnkey Hotel, Resort, Homestay & Villa woodwork — beds, wardrobes, wall paneling, reception counters & lounges across Himachal.',
      hi: '30+ saal ke experience aur 670+ projects ke saath hum Hotels, Resorts, Homestays aur Villas ka poora turnkey woodwork (beds, wardrobes, wooden paneling, reception counters) karte hain.'
    },
    fullhome: {
      serviceKey: 'custom-woodwork',
      galleryCategory: 'Full Home Interior',
      en: 'We provide end-to-end Full Home Interior & Furniture contracting under one roof: Modular Kitchen, Wardrobes, Beds, Sofas, Doors, TV Units & custom ceiling/wall woodwork.',
      hi: 'Hum ek hi chhat ke niche poora Full Home Interior aur Furniture kaam karte hain — Modular Kitchen, Wardrobes, Beds, Sofas, Doors, TV Units aur custom woodwork.'
    }
  };

  const QUICK_CHIPS = {
    hi: [
      { label: 'Modular Kitchen', query: 'Modular kitchen ke baare me batao' },
      { label: 'Wardrobe & Bed', query: 'Wardrobe aur bed ka kaam karwana hai' },
      { label: 'Sofa & TV Unit', query: 'Sofa aur TV unit design dikhao' },
      { label: 'Door & Window', query: 'Wooden door aur window work' },
      { label: 'Polish & Repair', query: 'Furniture repair aur polish karwana hai' },
      { label: 'Price / Quote', query: 'Rate aur quote kaise milega?' },
      { label: 'Site Visit Book', query: 'Site visit book karni hai' }
    ],
    en: [
      { label: 'Modular Kitchen', query: 'Tell me about Modular Kitchen' },
      { label: 'Wardrobe & Bed', query: 'I need Wardrobe and Bed work' },
      { label: 'Sofa & TV Unit', query: 'Show Sofa and TV Unit options' },
      { label: 'Door & Window', query: 'Wooden Door and Window work' },
      { label: 'Polish & Repair', query: 'Furniture Repair and Polishing' },
      { label: 'Get Quote / Price', query: 'How can I get a price estimate?' },
      { label: 'Book Site Visit', query: 'I want to book a site visit' }
    ]
  };

  const QUOTE_WORK_OPTIONS = [
    'Modular Kitchen',
    'Wardrobe & Bed',
    'Sofa & Living Room',
    'Door & Window',
    'TV Unit',
    'Polish & Repair',
    'Hotel / Full Home'
  ];

  const QUOTE_CITY_OPTIONS = [
    'Shimla',
    'Manali / Kullu',
    'Dharamshala / Kangra',
    'Mandi',
    'Solan',
    'Other HP City'
  ];

  const detectHinglish = (text) => {
    if (/[\u0900-\u097F]/.test(text)) return true;
    return /\b(kya|hai|hain|kaise|kitna|kitne|kaam|karwana|banwana|chahiye|dikhao|batao|rate|kharcha|paisa|ghar|kamra|darwaza|khidki|almari|purana|sasta|accha|bhai|sir|ji|namaste|mein|me|ka|ki|ke|ko|aur|se|par|bhi|nhi|nahi|haan|ha)\b/i.test(text);
  };

  const buildWaUrl = (msg) =>
    `https://wa.me/${PHONE_INTL}?text=${encodeURIComponent(msg)}`;

  const openSectionOrService = (serviceKey) => {
    const isHome = Boolean(document.getElementById('services'));
    if (!isHome) {
      window.location.href = `index.html#services`;
      return;
    }
    const tabBtn = document.querySelector(`.service-tab-btn[data-service="${serviceKey}"]`);
    if (tabBtn) tabBtn.click();
    document.getElementById('services')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openGalleryCategory = (category) => {
    window.location.href = `gallery.html?work=${encodeURIComponent(category)}`;
  };

  document.addEventListener('DOMContentLoaded', () => {
    // Ensure floating container exists on both index.html and gallery.html
    let floatingActions = document.querySelector('.floating-actions');
    if (!floatingActions) {
      floatingActions = document.createElement('div');
      floatingActions.className = 'floating-actions';
      floatingActions.setAttribute('aria-label', 'Quick contact actions');
      document.body.appendChild(floatingActions);
    }

    // Create AI Assistant trigger button right ABOVE the WhatsApp icon
    const aiTriggerBtn = document.createElement('button');
    aiTriggerBtn.type = 'button';
    aiTriggerBtn.id = 'hdAiTrigger';
    aiTriggerBtn.className = 'floating-btn floating-btn-ai';
    aiTriggerBtn.setAttribute('aria-label', 'Open HD Home Furniture AI Assistant');
    aiTriggerBtn.setAttribute('aria-expanded', 'false');
    aiTriggerBtn.setAttribute('aria-controls', 'hdAiWidget');
    aiTriggerBtn.innerHTML = `
      <span class="ai-btn-pulse" aria-hidden="true"></span>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 3a2 2 0 0 1 2 2v1h2.5A3.5 3.5 0 0 1 20 9.5v5A3.5 3.5 0 0 1 16.5 18H9l-4 3v-3.3A3.5 3.5 0 0 1 4 14.5v-5A3.5 3.5 0 0 1 7.5 6H10V5a2 2 0 0 1 2-2z"/>
        <circle cx="9.5" cy="11.8" r="1" fill="currentColor" stroke="none"/>
        <circle cx="14.5" cy="11.8" r="1" fill="currentColor" stroke="none"/>
      </svg>
      <span class="ai-btn-tag" aria-hidden="true">AI</span>
      <span class="ai-btn-tooltip">HD AI Assistant</span>
    `;

    const existingWaBtn = floatingActions.querySelector('.floating-btn-whatsapp');
    if (existingWaBtn) {
      floatingActions.insertBefore(aiTriggerBtn, existingWaBtn);
    } else {
      floatingActions.appendChild(aiTriggerBtn);
    }

    // Build Chat Drawer Widget
    const widget = document.createElement('section');
    widget.id = 'hdAiWidget';
    widget.className = 'hd-ai-widget';
    widget.setAttribute('role', 'dialog');
    widget.setAttribute('aria-label', 'HD Home Furniture AI Assistant');
    widget.setAttribute('aria-hidden', 'true');

    widget.innerHTML = `
      <header class="hd-ai-header">
        <div class="hd-ai-brand">
          <div class="hd-ai-avatar" aria-hidden="true">
            <img src="logo.png" alt="" onerror="this.style.display='none'">
            <span class="hd-ai-online-dot"></span>
          </div>
          <div class="hd-ai-title-wrap">
            <h2 class="hd-ai-title">HD Home Furniture AI Assistant</h2>
            <p class="hd-ai-subtitle">Online • Hindi/Hinglish &amp; English</p>
          </div>
        </div>
        <div class="hd-ai-header-actions">
          <button type="button" id="hdAiLangToggle" class="hd-ai-pill-btn" title="Switch language">हिं / EN</button>
          <button type="button" id="hdAiResetBtn" class="hd-ai-icon-btn" aria-label="Restart chat" title="Restart chat">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>
          </button>
          <button type="button" id="hdAiCloseBtn" class="hd-ai-icon-btn" aria-label="Close AI Assistant" title="Close">&times;</button>
        </div>
      </header>

      <div class="hd-ai-messages" id="hdAiMessages" aria-live="polite"></div>

      <div class="hd-ai-chips" id="hdAiChips" aria-label="Quick topics"></div>

      <form class="hd-ai-input-bar" id="hdAiForm">
        <input
          type="text"
          id="hdAiInput"
          class="hd-ai-input"
          placeholder="Apna sawal likhein (Kitchen, Bed, Rate...)"
          autocomplete="off"
          maxlength="300"
        >
        <button type="submit" class="hd-ai-send-btn" aria-label="Send message">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>
        </button>
      </form>
    `;

    document.body.appendChild(widget);

    const messagesEl = document.getElementById('hdAiMessages');
    const chipsEl = document.getElementById('hdAiChips');
    const formEl = document.getElementById('hdAiForm');
    const inputEl = document.getElementById('hdAiInput');
    const closeBtn = document.getElementById('hdAiCloseBtn');
    const resetBtn = document.getElementById('hdAiResetBtn');
    const langToggleBtn = document.getElementById('hdAiLangToggle');

    let lang = 'hi'; // Default bilingual Hinglish-friendly mode
    let quoteFlow = null; // { step: 'work' | 'city' | 'detail', data: {} }

    const scrollToBottom = () => {
      messagesEl.scrollTop = messagesEl.scrollHeight;
    };

    const appendMessage = (sender, text, actions = []) => {
      const wrap = document.createElement('div');
      wrap.className = `hd-ai-msg hd-ai-msg-${sender}`;

      const bubble = document.createElement('div');
      bubble.className = 'hd-ai-bubble';
      bubble.textContent = text;
      wrap.appendChild(bubble);

      if (actions.length) {
        const actionsRow = document.createElement('div');
        actionsRow.className = 'hd-ai-msg-actions';

        actions.forEach((act) => {
          if (act.href) {
            const link = document.createElement('a');
            link.className = `hd-ai-action-btn ${act.variant || ''}`.trim();
            link.href = act.href;
            if (act.external) {
              link.target = '_blank';
              link.rel = 'noopener';
            }
            link.textContent = act.label;
            actionsRow.appendChild(link);
          } else if (typeof act.onClick === 'function') {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `hd-ai-action-btn ${act.variant || ''}`.trim();
            btn.textContent = act.label;
            btn.addEventListener('click', act.onClick);
            actionsRow.appendChild(btn);
          }
        });

        wrap.appendChild(actionsRow);
      }

      messagesEl.appendChild(wrap);
      scrollToBottom();
    };

    const showTypingAndReply = (buildReply) => {
      const typing = document.createElement('div');
      typing.className = 'hd-ai-msg hd-ai-msg-bot hd-ai-typing';
      typing.innerHTML = `<div class="hd-ai-bubble"><span></span><span></span><span></span></div>`;
      messagesEl.appendChild(typing);
      scrollToBottom();

      setTimeout(() => {
        typing.remove();
        buildReply();
      }, 260);
    };

    const renderChips = () => {
      chipsEl.innerHTML = '';
      (QUICK_CHIPS[lang] || QUICK_CHIPS.hi).forEach((chip) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'hd-ai-chip';
        btn.textContent = chip.label;
        btn.addEventListener('click', () => handleUserQuery(chip.query));
        chipsEl.appendChild(btn);
      });
    };

    const syncLanguageUi = () => {
      langToggleBtn.textContent = lang === 'hi' ? 'EN Mode' : 'हिं / Hinglish';
      inputEl.placeholder =
        lang === 'hi'
          ? 'Apna sawal likhein (Kitchen, Bed, Rate...)'
          : 'Ask about Kitchen, Wardrobe, Price...';
      renderChips();
    };

    const startQuoteFlow = (prefillWork = '') => {
      if (prefillWork) {
        quoteFlow = { step: 'city', data: { work: prefillWork } };
        const msg =
          lang === 'hi'
            ? `Badhiya! "${prefillWork}" ke free estimate & site visit ke liye batayein, Himachal Pradesh me aapki location/city kya hai?`
            : `Great! For a free "${prefillWork}" quote & site visit, which city/town in Himachal Pradesh are you located in?`;
        appendMessage(
          'bot',
          msg,
          QUOTE_CITY_OPTIONS.map((city) => ({
            label: city,
            onClick: () => handleUserQuery(city)
          }))
        );
        return;
      }

      quoteFlow = { step: 'work', data: {} };
      const msg =
        lang === 'hi'
          ? 'Zaroor! Free quote & site visit ke liye batayein, aapko kaunsa furniture / interior kaam karwana hai?'
          : 'Sure! To prepare your free estimate & site visit, which furniture or interior work do you need?';
      appendMessage(
        'bot',
        msg,
        QUOTE_WORK_OPTIONS.map((work) => ({
          label: work,
          onClick: () => handleUserQuery(work)
        }))
      );
    };

    const processQuoteStep = (text) => {
      if (/cancel|band|stop|reset/i.test(text)) {
        quoteFlow = null;
        appendMessage(
          'bot',
          lang === 'hi'
            ? 'Theek hai, quote form cancel kar diya gaya. Aap koi bhi aur sawal pooch sakte hain.'
            : 'Okay, quote form cancelled. Feel free to ask any other question.'
        );
        return true;
      }

      if (quoteFlow.step === 'work') {
        quoteFlow.data.work = text;
        quoteFlow.step = 'city';
        appendMessage(
          'bot',
          lang === 'hi'
            ? `Noted: ${text}. Ab batayein aap Himachal me kis shehar / area se hain?`
            : `Noted: ${text}. Which city or area in Himachal Pradesh is the site in?`,
          QUOTE_CITY_OPTIONS.map((city) => ({
            label: city,
            onClick: () => handleUserQuery(city)
          }))
        );
        return true;
      }

      if (quoteFlow.step === 'city') {
        quoteFlow.data.city = text;
        quoteFlow.step = 'detail';
        appendMessage(
          'bot',
          lang === 'hi'
            ? 'Almost done! Thodi detail likhein (jaise room size, kitne kamre, ya wood/design preference):'
            : 'Almost done! Please share brief details (e.g. room size, number of rooms, or preferred finish):',
          [
            {
              label: lang === 'hi' ? 'Skip & WhatsApp Bhejein' : 'Skip & Send on WhatsApp',
              onClick: () => handleUserQuery('Standard requirement')
            }
          ]
        );
        return true;
      }

      if (quoteFlow.step === 'detail') {
        quoteFlow.data.detail = text;
        const summary = `Hello HD Home Furniture Contractor, I want a quote.\n• Work: ${quoteFlow.data.work}\n• Location: ${quoteFlow.data.city}\n• Details: ${quoteFlow.data.detail}`;
        const replyText =
          lang === 'hi'
            ? `Aapki quote request ready hai!\nKaam: ${quoteFlow.data.work}\nLocation: ${quoteFlow.data.city}\nDetails: ${quoteFlow.data.detail}\n\nNiche WhatsApp button dabayein, yeh detail seedha humari team (${PHONE_DISPLAY}) ko chali jayegi:`
            : `Your quote request is ready!\nWork: ${quoteFlow.data.work}\nLocation: ${quoteFlow.data.city}\nDetails: ${quoteFlow.data.detail}\n\nTap below to send directly on WhatsApp (${PHONE_DISPLAY}):`;

        quoteFlow = null;
        appendMessage('bot', replyText, [
          {
            label: 'Send on WhatsApp',
            href: buildWaUrl(summary),
            external: true,
            variant: 'is-whatsapp'
          },
          {
            label: `Call ${PHONE_DISPLAY}`,
            href: `tel:+${PHONE_INTL}`,
            variant: 'is-gold'
          }
        ]);
        return true;
      }

      return false;
    };

    const buildServiceResponse = (key) => {
      const info = SERVICE_KNOWLEDGE[key];
      const text = info[lang] || info.hi;
      const waMsg = `Hello HD Home Furniture Contractor, I want details and a quote for ${info.galleryCategory}.`;

      return {
        text,
        actions: [
          {
            label: lang === 'hi' ? 'Photos Dekhein' : 'View Photos',
            onClick: () => openGalleryCategory(info.galleryCategory)
          },
          {
            label: lang === 'hi' ? 'Service Details' : 'Service Details',
            onClick: () => openSectionOrService(info.serviceKey)
          },
          {
            label: lang === 'hi' ? 'Quote Le' : 'Get Quote',
            variant: 'is-gold',
            onClick: () => startQuoteFlow(info.galleryCategory)
          },
          {
            label: 'WhatsApp',
            href: buildWaUrl(waMsg),
            external: true,
            variant: 'is-whatsapp'
          }
        ]
      };
    };

    const generateResponse = (rawText) => {
      const lower = rawText.toLowerCase();

      // Match language automatically when user types naturally
      if (detectHinglish(rawText)) {
        lang = 'hi';
        syncLanguageUi();
      } else if (/^[a-z0-9\s.,?!'"-]+$/i.test(rawText) && rawText.split(/\s+/).length >= 3) {
        lang = 'en';
        syncLanguageUi();
      }

      if (quoteFlow) {
        processQuoteStep(rawText);
        return;
      }

      // 1. Site visit / Quote flow
      if (/quote|estimate|visit|book|appointment|measure|naap|rate|price|cost|kitna|kharcha|budget|sqft|sq\.?\s*ft/i.test(lower)) {
        const preMsg =
          lang === 'hi'
            ? 'Humare rates kaam ke size, wood/plywood grade (Teak, Pine, Marine Ply, HDHMR) aur finishing par depend karte hain. Aap website ka Budget Calculator check kar sakte hain, aur hum pure Himachal Pradesh me FREE site visit dete hain!'
            : 'Pricing depends on dimensions, wood/plywood grade (Teak, Pine, Marine Ply, HDHMR) and finish. You can check our Budget Calculator on the page, and we offer FREE site visits across Himachal Pradesh!';
        appendMessage('bot', preMsg, [
          {
            label: lang === 'hi' ? 'Budget Calculator Dekhein' : 'Open Budget Calculator',
            onClick: () => {
              const calcEl = document.getElementById('calculator');
              if (calcEl) {
                closeWidget();
                calcEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
              } else {
                window.location.href = 'index.html#calculator';
              }
            }
          }
        ]);
        startQuoteFlow();
        return;
      }

      // 2. Service Categories
      if (/kitchen|modular|rasoi|chimney|counter/i.test(lower)) {
        const res = buildServiceResponse('kitchen');
        appendMessage('bot', res.text, res.actions);
        return;
      }
      if (/wardrobe|almari|almirah|cupboard|closet|bed|palang|hydraulic|bedroom/i.test(lower)) {
        const res = buildServiceResponse('wardrobe');
        appendMessage('bot', res.text, res.actions);
        return;
      }
      if (/tv|showcase|panel|unit|led/i.test(lower)) {
        const res = buildServiceResponse('tv');
        appendMessage('bot', res.text, res.actions);
        return;
      }
      if (/sofa|couch|living|dining|table|chair/i.test(lower)) {
        const res = buildServiceResponse('sofa');
        appendMessage('bot', res.text, res.actions);
        return;
      }
      if (/door|darwaza|window|khidki|chaukhat|frame/i.test(lower)) {
        const res = buildServiceResponse('door');
        appendMessage('bot', res.text, res.actions);
        return;
      }
      if (/polish|repair|pu\b|melamine|fix|hinge|channel|marammat|purana/i.test(lower)) {
        const res = buildServiceResponse('polish');
        appendMessage('bot', res.text, res.actions);
        return;
      }
      if (/hotel|resort|homestay|villa|cottage|commercial|office|turnkey/i.test(lower)) {
        const res = buildServiceResponse('hotel');
        appendMessage('bot', res.text, res.actions);
        return;
      }
      if (/full\s*home|interior|complete|poora|ghar/i.test(lower)) {
        const res = buildServiceResponse('fullhome');
        appendMessage('bot', res.text, res.actions);
        return;
      }

      // 3. Service Areas / Location
      if (/area|where|kahan|location|himachal|shimla|manali|kullu|dharamshala|kangra|mandi|solan|bilaspur|una|hamirpur|chamba|sirmaur|kinnaur/i.test(lower)) {
        appendMessage(
          'bot',
          lang === 'hi'
            ? 'Hum poore Himachal Pradesh me kaam karte hain — Shimla, Manali, Kullu, Dharamshala, Kangra, Mandi, Solan, Bilaspur aur sabhi districts me site contracting available hai!'
            : 'We serve all over Himachal Pradesh — including Shimla, Manali, Kullu, Dharamshala, Kangra, Mandi, Solan, Bilaspur and every district across the state!',
          [
            {
              label: lang === 'hi' ? 'Site Visit Book Karein' : 'Book Site Visit',
              variant: 'is-gold',
              onClick: () => startQuoteFlow()
            },
            {
              label: `Call ${PHONE_DISPLAY}`,
              href: `tel:+${PHONE_INTL}`
            }
          ]
        );
        return;
      }

      // 4. Wood / Material / Quality / Experience
      if (/wood|lakdi|teak|sagwan|pine|deodar|ply|plywood|marine|hdhmr|sunmica|laminate|material|quality|experience|team/i.test(lower)) {
        appendMessage(
          'bot',
          lang === 'hi'
            ? 'Hum seasoned Teak, Pine, Deodar, Waterproof Marine Ply, HDHMR boards, branded laminates aur soft-close fittings use karte hain. Humare paas 30+ saal ka experience aur 35+ skilled karigar hain (670+ projects completed).'
            : 'We use seasoned Teak, Pine, Deodar, waterproof Marine Plywood, HDHMR boards, branded laminates, and soft-close hardware — backed by 30+ years experience, 35+ craftsmen, and 670+ completed projects.',
          [
            {
              label: lang === 'hi' ? 'Quote Poochein' : 'Request Quote',
              variant: 'is-gold',
              onClick: () => startQuoteFlow()
            }
          ]
        );
        return;
      }

      // 5. Photos / Gallery
      if (/photo|photos|pic|image|gallery|design|dikhao|project|work/i.test(lower)) {
        appendMessage(
          'bot',
          lang === 'hi'
            ? 'Aap humare completed work ki photos categories ke hisaab se dekh sakte hain:'
            : 'You can browse our completed project photos by category:',
          [
            { label: 'Modern Kitchen', onClick: () => openGalleryCategory('Modern Kitchen') },
            { label: 'Wardrobe & Almari', onClick: () => openGalleryCategory('Wardrobe & Almari') },
            { label: 'Bed & Sofa', onClick: () => openGalleryCategory('Bed & Sofa') },
            { label: 'TV Unit', onClick: () => openGalleryCategory('TV Unit & Showcase') },
            { label: 'Hotel & Resort', onClick: () => openGalleryCategory('Hotel & Resort Interiors') }
          ]
        );
        return;
      }

      // 6. Contact / Phone / WhatsApp
      if (/contact|number|phone|call|whatsapp|baat|talk|owner|contractor/i.test(lower)) {
        appendMessage(
          'bot',
          lang === 'hi'
            ? `Aap seedha ${PHONE_DISPLAY} par Call ya WhatsApp karke HD Home Furniture Contractor se baat kar sakte hain.`
            : `You can reach HD Home Furniture Contractor directly via Call or WhatsApp at ${PHONE_DISPLAY}.`,
          [
            { label: `Call ${PHONE_DISPLAY}`, href: `tel:+${PHONE_INTL}`, variant: 'is-gold' },
            {
              label: 'Chat on WhatsApp',
              href: buildWaUrl('Hello HD Home Furniture Contractor, I want to discuss a furniture project.'),
              external: true,
              variant: 'is-whatsapp'
            }
          ]
        );
        return;
      }

      // 7. Greetings & Thanks
      if (/^(hi|hello|hey|namaste|namaskar|hlo|hola|good\s*(morning|afternoon|evening))\b/i.test(lower)) {
        appendMessage(
          'bot',
          lang === 'hi'
            ? 'Namaste! Main HD Home Furniture AI Assistant hoon. Aapko Modular Kitchen, Wardrobe, Bed, Sofa, Door/Window ya Repair/Polish kis kaam ke liye jankari chahiye?'
            : 'Hello! Welcome to HD Home Furniture AI Assistant. How can I help you today — Modular Kitchen, Wardrobe & Bed, Sofa, Doors, or a custom quote?'
        );
        return;
      }
      if (/thank|thanks|shukriya|dhanyavad|ok|okay|theek/i.test(lower)) {
        appendMessage(
          'bot',
          lang === 'hi'
            ? `Aapka swagat hai! Jab bhi site visit ya furniture quote chahiye ho, bas ${PHONE_DISPLAY} par WhatsApp ya Call kar sakte hain.`
            : `You're welcome! Anytime you need a free site visit or quote, just reach out on WhatsApp or Call at ${PHONE_DISPLAY}.`
        );
        return;
      }

      // Fallback helpful response
      appendMessage(
        'bot',
        lang === 'hi'
          ? 'Main aapki Modular Kitchen, Wardrobe & Bed, Sofa & TV Unit, Door/Window, Polish/Repair, Himachal service areas aur free quote me madad kar sakta hoon. Niche diye options me se chunein ya seedha WhatsApp karein:'
          : 'I can help with Modular Kitchens, Wardrobes & Beds, Sofas & TV Units, Doors/Windows, Polishing, Himachal service areas, and free quotes. Pick a quick option below or message us directly:',
        [
          { label: lang === 'hi' ? 'Free Quote / Site Visit' : 'Free Quote / Site Visit', variant: 'is-gold', onClick: () => startQuoteFlow() },
          {
            label: 'WhatsApp Now',
            href: buildWaUrl(`Hello HD Home Furniture Contractor, my query: ${rawText}`),
            external: true,
            variant: 'is-whatsapp'
          }
        ]
      );
    };

    const handleUserQuery = (rawText) => {
      const text = rawText.trim();
      if (!text) return;
      appendMessage('user', text);
      showTypingAndReply(() => generateResponse(text));
    };

    const showWelcomeMessage = () => {
      messagesEl.innerHTML = '';
      quoteFlow = null;
      const customHi = window.HD_SITE_DATA?.aiWelcomeHi;
      const customEn = window.HD_SITE_DATA?.aiWelcomeEn;
      const welcome =
        lang === 'hi'
          ? (customHi || 'Namaste! Main HD Home Furniture AI Assistant hoon. Main aapki custom furniture, modular kitchen, wardrobe, doors, polishing aur Himachal Pradesh me site visit quote me madad kar sakta hoon.')
          : (customEn || 'Hello! I am HD Home Furniture AI Assistant. Ask me about modular kitchens, wardrobes, beds, sofas, doors, polishing, or book a free site visit across Himachal Pradesh.');

      appendMessage('bot', welcome, [
        {
          label: lang === 'hi' ? 'Free Quote Chahiye' : 'Get Free Quote',
          variant: 'is-gold',
          onClick: () => startQuoteFlow()
        },
        {
          label: `Call ${getPhoneDisplay()}`,
          href: `tel:+${getPhoneIntl()}`
        }
      ]);
    };

    const openWidget = () => {
      widget.classList.add('is-open');
      widget.setAttribute('aria-hidden', 'false');
      aiTriggerBtn.classList.add('is-open');
      aiTriggerBtn.setAttribute('aria-expanded', 'true');
      setTimeout(() => inputEl.focus(), 180);
    };

    const closeWidget = () => {
      widget.classList.remove('is-open');
      widget.setAttribute('aria-hidden', 'true');
      aiTriggerBtn.classList.remove('is-open');
      aiTriggerBtn.setAttribute('aria-expanded', 'false');
    };

    aiTriggerBtn.addEventListener('click', () => {
      if (widget.classList.contains('is-open')) closeWidget();
      else openWidget();
    });

    closeBtn.addEventListener('click', closeWidget);
    resetBtn.addEventListener('click', showWelcomeMessage);

    langToggleBtn.addEventListener('click', () => {
      lang = lang === 'hi' ? 'en' : 'hi';
      syncLanguageUi();
      appendMessage(
        'bot',
        lang === 'hi'
          ? 'Language Hinglish/Hindi par set ho gayi hai. Ab aap apna sawal pooch sakte hain!'
          : 'Switched to English mode. How can I help with your furniture project?'
      );
    });

    formEl.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = inputEl.value;
      inputEl.value = '';
      handleUserQuery(val);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && widget.classList.contains('is-open')) {
        closeWidget();
      }
    });

    syncLanguageUi();
    showWelcomeMessage();
  });
})();
