/**
 * HD HOME FURNITURE CONTRACTOR - Main JavaScript
 * Handles smooth animations, scroll triggers, mobile menu, projects gallery & interactive states
 */

// --- PROJECTS GALLERY DATA (Synced dynamically with HD_SITE_DATA when available) ---
const defaultProjects = {
  "Modern Kitchen": [
    "modern-kitchen-1.jpg",
    "modern-kitchen-2.jpg"
  ],
  "Wardrobe & Almari": [
    "wardrobe-almari-1.jpg"
  ],
  "Bed & Sofa": [
    "bed-sofa-1.jpg"
  ],
  "Door & Window Work": [
    "door-window-1.jpg"
  ],
  "TV Unit & Showcase": [
    "tv-unit-1.jpg",
    "tv-unit-2.svg",
    "tv-unit-4.svg"
  ],
  "Polish & Repair": [
    "polish-repair-1.jpg"
  ],
  "Hotel & Resort Interiors": [
    "hotel-resort-1.jpg"
  ],
  "Full Home Interior": [
    "full-home-1.jpg"
  ]
};

const getProjectsMap = () => {
  const liveGallery = window.HD_SITE_DATA?.gallery;
  if (!liveGallery || typeof liveGallery !== 'object') return defaultProjects;
  const map = {};
  Object.entries(liveGallery).forEach(([cat, items]) => {
    if (!Array.isArray(items) || !items.length) return;
    const urls = items
      .map((item) => (typeof item === 'string' ? item : item?.src))
      .filter(Boolean);
    if (urls.length) map[cat] = urls;
  });
  return Object.keys(map).length ? map : defaultProjects;
};

document.addEventListener('DOMContentLoaded', () => {
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const isSaveData = Boolean(connection?.saveData);
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDesktopViewport = () => window.matchMedia('(min-width: 992px)').matches;

  // Shared image preloader cache for instant photo switching
  const preloadedUrls = new Set();
  const preloadImage = (url) => {
    if (!url || preloadedUrls.has(url)) return;
    preloadedUrls.add(url);
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
  };
  const preloadImageList = (urls) => {
    if (Array.isArray(urls)) urls.forEach(preloadImage);
  };

  // --- 00. OPENING INTRO SPLASH PRELOADER (Snappy + Once per session) ---
  const introPreloader = document.getElementById('introPreloader');
  if (introPreloader) {
    let introClosed = false;
    const alreadySeen = (() => {
      try {
        return sessionStorage.getItem('hd_intro_seen') === '1';
      } catch {
        return false;
      }
    })();

    const hideIntro = (instant = false) => {
      if (introClosed) return;
      introClosed = true;
      try {
        sessionStorage.setItem('hd_intro_seen', '1');
      } catch {
        // Ignore storage restrictions
      }
      document.body.classList.remove('intro-active');
      if (instant) {
        introPreloader.remove();
        return;
      }
      introPreloader.classList.add('is-hidden');
      setTimeout(() => {
        introPreloader.remove();
      }, 380);
    };

    if (alreadySeen || prefersReducedMotion) {
      hideIntro(true);
    } else {
      const autoCloseTimer = setTimeout(() => hideIntro(false), 980);

      // Allow clicking/tapping or pressing Escape to skip intro immediately
      introPreloader.addEventListener('click', () => {
        clearTimeout(autoCloseTimer);
        hideIntro(false);
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !introClosed) {
          clearTimeout(autoCloseTimer);
          hideIntro(false);
        }
      }, { once: true });
    }
  } else {
    document.body.classList.remove('intro-active');
  }

  // --- 0. HERO VIDEO 4-SECOND AUTOMATIC SHOWROOM ROTATION (VIEWPORT-AWARE) ---
  const heroSection = document.getElementById('hero');
  const videoA = document.getElementById('heroVideoA');
  const videoB = document.getElementById('heroVideoB');
  const viewButtons = document.querySelectorAll('.showroom-view-switcher .view-btn');

  const showroomScenes = [
    { name: 'Living & Woodwork', src: 'furniture-showroom.mp4' },
    { name: 'Premium Sofas', src: 'luxury-sofa-room-3110.mp4' },
    { name: 'Boutique Suite', src: 'luxury-suite-4196-1080.mp4' }
  ];

  let currentSceneIndex = 0;
  let activeVideo = videoA;
  let inactiveVideo = videoB;
  let autoTimer = null;
  let preloadNextTimer = null;
  let isHeroVisible = true;
  const ROTATION_INTERVAL = 4000; // 4 seconds

  const ensureMutedAutoplay = (videoEl) => {
    if (!videoEl) return;
    videoEl.muted = true;
    videoEl.defaultMuted = true;
    const playPromise = videoEl.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        const unlock = () => {
          if (isHeroVisible || videoEl !== activeVideo) {
            videoEl.play().catch(() => {});
          }
          window.removeEventListener('touchstart', unlock);
          window.removeEventListener('click', unlock);
          window.removeEventListener('scroll', unlock);
        };
        window.addEventListener('touchstart', unlock, { once: true, passive: true });
        window.addEventListener('click', unlock, { once: true, passive: true });
        window.addEventListener('scroll', unlock, { once: true, passive: true });
      });
    }
  };

  const restartProgressAnimation = (index) => {
    viewButtons.forEach((btn, i) => {
      btn.classList.toggle('active', i === index);
      const progress = btn.querySelector('.view-progress');
      if (progress) {
        progress.style.animation = 'none';
        if (i === index) {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              progress.style.animation = '';
            });
          });
        }
      }
    });
  };

  const stageNextHeroVideo = (nextIndex) => {
    if (!inactiveVideo || isSaveData) return;
    const nextSrc = showroomScenes[nextIndex]?.src;
    if (!nextSrc || inactiveVideo.getAttribute('data-loaded-src') === nextSrc) return;
    inactiveVideo.setAttribute('data-loaded-src', nextSrc);
    inactiveVideo.preload = 'auto';
    inactiveVideo.src = nextSrc;
    inactiveVideo.muted = true;
    inactiveVideo.defaultMuted = true;
    inactiveVideo.load();
  };

  const switchToScene = (index) => {
    if (index === currentSceneIndex && activeVideo?.classList.contains('active')) {
      return;
    }
    currentSceneIndex = index;
    const targetScene = showroomScenes[index];
    restartProgressAnimation(index);

    if (inactiveVideo && activeVideo) {
      if (inactiveVideo.getAttribute('data-loaded-src') !== targetScene.src) {
        inactiveVideo.setAttribute('data-loaded-src', targetScene.src);
        inactiveVideo.src = targetScene.src;
        inactiveVideo.muted = true;
        inactiveVideo.defaultMuted = true;
        inactiveVideo.load();
      }
      inactiveVideo.currentTime = 0;

      const playPromise = inactiveVideo.play();
      const doCrossfade = () => {
        const previousActive = activeVideo;
        inactiveVideo.classList.add('active');
        previousActive.classList.remove('active');
        setTimeout(() => {
          if (!previousActive.classList.contains('active')) {
            previousActive.pause();
          }
        }, 650);
        // Swap active and inactive pointers
        activeVideo = inactiveVideo;
        inactiveVideo = previousActive;
      };

      if (playPromise !== undefined) {
        playPromise.then(doCrossfade).catch(() => {
          doCrossfade();
        });
      } else {
        doCrossfade();
      }
    }
  };

  const stopAutoRotation = () => {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
    if (preloadNextTimer) {
      clearTimeout(preloadNextTimer);
      preloadNextTimer = null;
    }
  };

  const scheduleNextPreload = () => {
    if (preloadNextTimer) clearTimeout(preloadNextTimer);
    if (isSaveData) return;
    // Gently stage the next clip before swap instead of at initial page load
    preloadNextTimer = setTimeout(() => {
      if (isHeroVisible && !document.hidden) {
        const nextIndex = (currentSceneIndex + 1) % showroomScenes.length;
        stageNextHeroVideo(nextIndex);
      }
    }, Math.max(500, ROTATION_INTERVAL - 2500));
  };

  const startAutoRotation = () => {
    stopAutoRotation();
    if (isSaveData || prefersReducedMotion || !isHeroVisible || document.hidden) return;
    scheduleNextPreload();
    autoTimer = setInterval(() => {
      if (!isHeroVisible || document.hidden) return;
      const nextIndex = (currentSceneIndex + 1) % showroomScenes.length;
      switchToScene(nextIndex);
      scheduleNextPreload();
    }, ROTATION_INTERVAL);
  };

  // Ensure initial hero video playback (do NOT eagerly preload videoB on load)
  if (videoA) {
    videoA.setAttribute('data-loaded-src', showroomScenes[0].src);
    ensureMutedAutoplay(videoA);
  }

  startAutoRotation();

  // Pause hero video & rotation when scrolled off-screen to keep mobile/laptop scrolling silky smooth
  if (heroSection && 'IntersectionObserver' in window) {
    const heroVisibilityObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        isHeroVisible = entry.isIntersecting;
        if (isHeroVisible && !document.hidden) {
          activeVideo?.play().catch(() => {});
          startAutoRotation();
        } else {
          activeVideo?.pause();
          inactiveVideo?.pause();
          stopAutoRotation();
        }
      });
    }, { threshold: 0.08 });
    heroVisibilityObserver.observe(heroSection);
  }

  // Manual clicking switches immediately and resets 4-second auto timer
  viewButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      switchToScene(idx);
      startAutoRotation();
    });
  });

  // --- 1. SCROLL REVEAL OBSERVER ---
  // Elements with .reveal fade-in and slide-up smoothly when entering viewport
  const revealElements = document.querySelectorAll('.reveal');

  const revealObserverOptions = {
    root: null,
    rootMargin: '0px 0px -40px 0px',
    threshold: 0.12
  };

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        // Once visible, stop observing to avoid repetitive animation
        observer.unobserve(entry.target);
      }
    });
  }, revealObserverOptions);

  revealElements.forEach(el => revealObserver.observe(el));

  // --- 1.5. STATS NUMBER COUNTER ANIMATION ---
  const statsTrigger = document.querySelector('.stats-grid-merged') || document.querySelector('.about-stats-card') || document.querySelector('.stats-grid') || document.querySelector('.about-section');
  const statCounters = document.querySelectorAll('.stat-counter');
  let hasAnimatedStats = false;

  const animateCounters = () => {
    if (hasAnimatedStats) return;
    hasAnimatedStats = true;

    statCounters.forEach(counter => {
      const target = parseInt(counter.getAttribute('data-target'), 10);
      counter.textContent = '0';
      const duration = 1800; // 1.8s smooth duration
      const startTime = performance.now();

      const easeOutQuad = (t) => t * (2 - t);

      const updateCount = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easedProgress = easeOutQuad(progress);
        const currentVal = Math.floor(easedProgress * target);

        counter.textContent = currentVal;

        if (progress < 1) {
          requestAnimationFrame(updateCount);
        } else {
          counter.textContent = target;
        }
      };

      requestAnimationFrame(updateCount);
    });
  };

  if (statsTrigger) {
    const statsObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounters();
          statsObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });

    statsObserver.observe(statsTrigger);
  }

  // --- 2. STICKY HEADER SCROLL STATE (rAF-throttled) ---
  const header = document.querySelector('.site-header');
  let lastScrolled = null;
  let scrollTicking = false;
  const updateHeaderScroll = () => {
    scrollTicking = false;
    const scrolled = window.scrollY > 30;
    if (scrolled !== lastScrolled) {
      lastScrolled = scrolled;
      header?.classList.toggle('is-scrolled', scrolled);
    }
  };
  const handleHeaderScroll = () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateHeaderScroll);
    }
  };

  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  updateHeaderScroll();

  // --- 3. MOBILE MENU TOGGLE ---
  const mobileToggle = document.querySelector('.mobile-nav-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');
  const mobileMenuClose = document.getElementById('mobileMenuClose');
  const mobileBackdrop = document.querySelector('.mobile-menu-backdrop');
  const mobileLinks = document.querySelectorAll('.mobile-nav-links a');

  const syncBodyScrollLock = () => {
    const panelOpen = document.getElementById('projectPanel')?.classList.contains('is-open');
    const lightboxOpen = document.getElementById('projectLightbox')?.classList.contains('is-open');
    const mobileOpen = mobileMenu?.classList.contains('open');
    document.body.style.overflow = (panelOpen || lightboxOpen || mobileOpen) ? 'hidden' : '';
  };

  const toggleMobileMenu = (open) => {
    const shouldOpen = open !== undefined ? open : !mobileMenu?.classList.contains('open');
    mobileToggle?.classList.toggle('open', shouldOpen);
    mobileMenu?.classList.toggle('open', shouldOpen);
    mobileBackdrop?.classList.toggle('open', shouldOpen);
    syncBodyScrollLock();
    mobileToggle?.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');
  };

  if (mobileToggle) {
    mobileToggle.addEventListener('click', () => toggleMobileMenu());
  }

  if (mobileMenuClose) {
    mobileMenuClose.addEventListener('click', () => toggleMobileMenu(false));
  }

  if (mobileBackdrop) {
    mobileBackdrop.addEventListener('click', () => toggleMobileMenu(false));
  }

  mobileLinks.forEach(link => {
    link.addEventListener('click', () => toggleMobileMenu(false));
  });

  // Close mobile menu on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu?.classList.contains('open')) {
      toggleMobileMenu(false);
    }
  });

  // --- 4. SMOOTH ANCHOR SCROLLING WITH NAVBAR OFFSET ---
  const anchorLinks = document.querySelectorAll('a[href^="#"]:not([href="#"])');
  anchorLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        const headerOffset = (header?.offsetHeight || 68) + 8;
        const elementPosition = targetEl.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

  // --- 5. INTERACTIVE SERVICES SHOWCASE TABS (VIDEO + BACKGROUND VIDEO + DESCRIPTION SWITCHING) ---
  const serviceCatalog = {
    'modular-kitchen': {
      title: 'Modular Kitchen',
      video: 'modular-kitchen.mp4',
      alt: 'Modular Kitchen design by HD Home Furniture Contractor',
      p1: 'A modular kitchen brings together modern design, smart storage, and practical functionality for comfortable everyday living. Our customized kitchen solutions are designed according to your space, preferences, and requirements, featuring durable cabinets, spacious drawers, quality fittings, stylish countertops, and efficient layouts that make cooking easier while enhancing the overall beauty of your home.',
      p2: 'At HD Home Furniture Contractor, we provide professional modular kitchen design and carpentry services across Shimla and all of Himachal Pradesh. From planning and measurements to installation and finishing, our skilled team focuses on quality materials, precise workmanship, and durable construction to create customized kitchens built to last.'
    },
    'furniture-work': {
      title: 'Furniture Work',
      video: 'luxury-sofa-room-3110.mp4',
      alt: 'Custom Living Room & Sofa Furniture Work by HD Home Furniture Contractor',
      p1: 'Thoughtfully crafted furniture defines the comfort and elegance of every living room, lounge, and villa. We manufacture and contract bespoke sofa sets, center tables, dining tables, TV consoles, and accent seating tailored to your interior theme, fabric choices, and exact room dimensions.',
      p2: 'Using seasoned teak, solid hardwood, and premium upholstery, HD Home Furniture Contractor delivers complete residential and hospitality furniture contracting across Shimla, Manali, Dharamshala, Solan, and every district of Himachal Pradesh.'
    },
    'bed-wardrobe': {
      title: 'Bed & Wardrobe',
      video: 'luxury-suite-4196-1080.mp4',
      alt: 'Custom Bed and Sliding Wardrobe interior by HD Home Furniture Contractor',
      p1: 'Transform your bedrooms into calm, organized retreats with custom king/queen beds, upholstered headboards, hydraulic storage beds, and floor-to-ceiling modular wardrobes. Every unit is engineered for maximum storage capacity, smooth soft-close hardware, and seamless finishes.',
      p2: 'Whether furnishing a family home, mountain cottage, or multi-room hotel property in Himachal Pradesh, our craftsmen build bedroom suites and wardrobes customized to your layout and budget.'
    },
    'door-window': {
      title: 'Door & Window Work',
      video: 'furniture-showroom.mp4',
      alt: 'Carved Solid Wood Door & Frame Work by HD Home Furniture Contractor',
      p1: 'Strong, weather-ready wooden doors and window frames are essential for mountain homes and luxury villas. We craft carved main entrance doors, flush interior doors, paneled frames, and precision wooden windows designed for durability, insulation, and timeless architectural appeal.',
      p2: 'Our team handles accurate site measurements, premium timber selection, hardware fitting, and clean installation across Shimla, Kullu, Kangra, Mandi, and surrounding hill towns.'
    },
    'repair-polishing': {
      title: 'Repair & Polishing',
      video: 'repair-polishing.mp4',
      alt: 'Furniture Repair and Wood Polishing service by HD Home Furniture Contractor',
      p1: 'Restore the original warmth and shine of your cherished wooden furniture with our expert repair, re-upholstery, and wood polishing services. From fixing loose joints, hinges, and drawer channels to full PU, melamine, and natural matte wood finishes, we bring worn pieces back to life.',
      p2: 'Our experienced carpenters provide dependable on-site maintenance and refurbishment for homes, heritage properties, resorts, and commercial spaces across Himachal Pradesh.'
    },
    'custom-woodwork': {
      title: 'Custom Wood Work',
      video: 'custom-woodwork.mp4',
      alt: 'Architectural Custom Wood Work for Mountain Villas and Resorts',
      p1: 'Every mountain home and boutique resort deserves distinctive woodwork tailored to its architecture. We execute custom wooden wall paneling, ceiling beams, staircases, reception counters, bar units, and bespoke interior woodwork crafted to exact designer and homeowner specifications.',
      p2: 'With 30+ years of experience and dedicated on-site teams, HD Home Furniture Contractor turns unique architectural concepts into lasting, finely finished wooden spaces all over Himachal Pradesh.'
    }
  };

  const servicesSection = document.getElementById('services');
  const serviceTabBtns = document.querySelectorAll('.service-tab-btn');
  const serviceVideoEl = document.getElementById('serviceShowcaseVideo');
  const serviceBgVideoEl = document.getElementById('servicesBgVideo');
  const serviceCopyBox = document.getElementById('serviceDetailCopy');
  const serviceTitleEl = document.getElementById('serviceDetailTitle');
  const serviceP1El = document.getElementById('serviceDetailP1');
  const serviceP2El = document.getElementById('serviceDetailP2');

  let isServicesVisible = false;

  const loadAndPlayServiceVideo = (videoEl, src) => {
    if (!videoEl) return;
    const targetSrc = src || videoEl.getAttribute('data-src');
    if (!targetSrc) return;
    if (videoEl.getAttribute('data-loaded-src') !== targetSrc) {
      videoEl.setAttribute('data-loaded-src', targetSrc);
      videoEl.src = targetSrc;
      videoEl.muted = true;
      videoEl.defaultMuted = true;
      videoEl.load();
    }
    ensureMutedAutoplay(videoEl);
  };

  const syncServicesVideosPlayback = () => {
    if (isServicesVisible && !document.hidden) {
      loadAndPlayServiceVideo(serviceVideoEl);
      if (isDesktopViewport() && !isSaveData) {
        loadAndPlayServiceVideo(serviceBgVideoEl);
      } else {
        serviceBgVideoEl?.pause();
      }
    } else {
      serviceVideoEl?.pause();
      serviceBgVideoEl?.pause();
    }
  };

  const switchServiceVideo = (videoEl, src, ariaLabel) => {
    if (!videoEl || !src) return;
    if (ariaLabel) {
      videoEl.setAttribute('aria-label', ariaLabel);
    }
    videoEl.setAttribute('data-src', src);

    // On mobile/tablet or save-data, skip decoding secondary background video
    if (videoEl === serviceBgVideoEl && (!isDesktopViewport() || isSaveData)) {
      return;
    }

    videoEl.classList.add('is-switching');

    let settled = false;
    const finishSwitch = () => {
      if (settled) return;
      settled = true;
      videoEl.classList.remove('is-switching');
    };

    videoEl.addEventListener('loadeddata', finishSwitch, { once: true });
    setTimeout(finishSwitch, 320);

    videoEl.setAttribute('data-loaded-src', src);
    videoEl.src = src;
    videoEl.muted = true;
    videoEl.defaultMuted = true;
    videoEl.currentTime = 0;
    videoEl.load();
    videoEl.play().catch(() => {});
  };

  // Lazy-load and play Services videos ONLY when scrolled near/into view
  if (servicesSection && 'IntersectionObserver' in window) {
    const servicesObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        isServicesVisible = entry.isIntersecting;
        syncServicesVideosPlayback();
      });
    }, { rootMargin: '220px 0px', threshold: 0.01 });
    servicesObserver.observe(servicesSection);
  } else {
    isServicesVisible = true;
    syncServicesVideosPlayback();
  }

  // Pause all videos when browser tab is inactive
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      activeVideo?.pause();
      inactiveVideo?.pause();
      serviceVideoEl?.pause();
      serviceBgVideoEl?.pause();
      stopAutoRotation();
    } else {
      if (isHeroVisible) {
        activeVideo?.play().catch(() => {});
        startAutoRotation();
      }
      syncServicesVideosPlayback();
    }
  });

  if (serviceTabBtns.length && serviceVideoEl && serviceTitleEl && serviceP1El && serviceP2El) {
    serviceTabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.classList.contains('active')) return;
        const key = btn.getAttribute('data-service');
        const item = serviceCatalog[key];
        if (!item) return;

        serviceTabBtns.forEach(b => {
          const isCurrent = b === btn;
          b.classList.toggle('active', isCurrent);
          b.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
        });

        serviceCopyBox?.classList.add('is-switching');
        switchServiceVideo(serviceVideoEl, item.video, item.alt);
        switchServiceVideo(serviceBgVideoEl, item.video);

        setTimeout(() => {
          serviceTitleEl.textContent = item.title;
          serviceP1El.textContent = item.p1;
          serviceP2El.textContent = item.p2;
          serviceCopyBox?.classList.remove('is-switching');
        }, 140);
      });
    });
  }

  // --- 6. COMPLETED PROJECTS SHOWCASE, GALLERY PANEL & LIGHTBOX ---
  const projectsGrid = document.getElementById('projectsGrid');
  const panelBackdrop = document.getElementById('projectPanelBackdrop');
  const projectPanel = document.getElementById('projectPanel');
  const panelTitle = document.getElementById('projectPanelTitle');
  const panelCloseBtn = document.getElementById('projectPanelClose');
  const panelSlider = document.getElementById('panelSlider');
  const panelSliderStage = document.getElementById('panelSliderStage');
  const panelMainImg = document.getElementById('panelMainImg');
  const panelPrevBtn = document.getElementById('panelPrevBtn');
  const panelNextBtn = document.getElementById('panelNextBtn');
  const panelCounter = document.getElementById('panelCounter');
  const panelThumbs = document.getElementById('panelThumbs');
  const panelGalleryBtn = document.getElementById('panelGalleryBtn');
  const panelWhatsappBtn = document.getElementById('panelWhatsappBtn');

  const lightbox = document.getElementById('projectLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxCloseBtn = document.getElementById('lightboxClose');
  const lightboxPrevBtn = document.getElementById('lightboxPrevBtn');
  const lightboxNextBtn = document.getElementById('lightboxNextBtn');
  const lightboxStage = document.getElementById('lightboxStage');

  let activeCategory = '';
  let activePhotos = [];
  let activeIndex = 0;

  const updateBodyScrollLock = syncBodyScrollLock;

  const setImgWithLoadingState = (imgEl, src, altText) => {
    if (!imgEl) return;
    imgEl.decoding = 'async';
    imgEl.alt = altText;
    if (imgEl.getAttribute('src') === src && imgEl.complete) {
      imgEl.classList.remove('is-loading');
      return;
    }
    imgEl.classList.add('is-loading');
    const done = () => imgEl.classList.remove('is-loading');
    imgEl.onload = done;
    imgEl.onerror = done;
    imgEl.src = src;
    if (imgEl.complete) done();
  };

  const renderSlide = (index) => {
    if (!activePhotos.length) return;
    activeIndex = (index + activePhotos.length) % activePhotos.length;
    const src = activePhotos[activeIndex];
    const counterText = `${activeIndex + 1} / ${activePhotos.length}`;
    const altText = `${activeCategory} project photo ${activeIndex + 1}`;

    setImgWithLoadingState(panelMainImg, src, altText);
    if (panelCounter) panelCounter.textContent = counterText;
    setImgWithLoadingState(lightboxImg, src, altText);
    if (lightboxCounter) lightboxCounter.textContent = counterText;

    // Preload adjacent slides for instant next/prev navigation
    if (activePhotos.length > 1) {
      preloadImage(activePhotos[(activeIndex + 1) % activePhotos.length]);
      preloadImage(activePhotos[(activeIndex - 1 + activePhotos.length) % activePhotos.length]);
    }

    const thumbButtons = panelThumbs?.querySelectorAll('.project-thumb-btn') || [];
    thumbButtons.forEach((btn, i) => {
      const isCurrent = i === activeIndex;
      btn.classList.toggle('is-active', isCurrent);
      btn.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
      if (isCurrent) {
        btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    });
  };

  const openPanel = (category) => {
    const projects = getProjectsMap();
    const photos = projects[category];
    if (!photos || !photos.length || !projectPanel) return;

    preloadImageList(photos);
    activeCategory = category;
    activePhotos = photos;
    activeIndex = 0;

    if (panelTitle) panelTitle.textContent = category;
    if (panelGalleryBtn) {
      panelGalleryBtn.href = `gallery.html?work=${encodeURIComponent(category)}`;
    }
    if (panelWhatsappBtn) {
      const intlPhone = window.HD_SITE_DATA?.phoneIntl || '918627824315';
      const msg = `Hello, I want a quote for ${category}`;
      panelWhatsappBtn.href = `https://wa.me/${intlPhone}?text=${encodeURIComponent(msg)}`;
    }

    if (panelThumbs) {
      panelThumbs.innerHTML = '';
      photos.forEach((photoSrc, i) => {
        const thumbBtn = document.createElement('button');
        thumbBtn.type = 'button';
        thumbBtn.className = `project-thumb-btn${i === 0 ? ' is-active' : ''}`;
        thumbBtn.setAttribute('role', 'option');
        thumbBtn.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
        thumbBtn.setAttribute('aria-label', `View photo ${i + 1} of ${category}`);

        const thumbImg = document.createElement('img');
        thumbImg.src = photoSrc;
        thumbImg.alt = `${category} thumbnail ${i + 1}`;
        thumbImg.loading = 'lazy';
        thumbImg.decoding = 'async';

        thumbBtn.appendChild(thumbImg);
        thumbBtn.addEventListener('click', () => renderSlide(i));
        panelThumbs.appendChild(thumbBtn);
      });
    }

    const showArrows = photos.length > 1;
    if (panelPrevBtn) panelPrevBtn.style.display = showArrows ? '' : 'none';
    if (panelNextBtn) panelNextBtn.style.display = showArrows ? '' : 'none';
    if (lightboxPrevBtn) lightboxPrevBtn.style.display = showArrows ? '' : 'none';
    if (lightboxNextBtn) lightboxNextBtn.style.display = showArrows ? '' : 'none';

    renderSlide(0);

    panelBackdrop?.classList.add('is-open');
    panelBackdrop?.setAttribute('aria-hidden', 'false');
    projectPanel.classList.add('is-open');
    projectPanel.setAttribute('aria-hidden', 'false');
    updateBodyScrollLock();
  };

  const closePanel = () => {
    panelBackdrop?.classList.remove('is-open');
    panelBackdrop?.setAttribute('aria-hidden', 'true');
    projectPanel?.classList.remove('is-open');
    projectPanel?.setAttribute('aria-hidden', 'true');
    updateBodyScrollLock();
  };

  const openLightbox = () => {
    if (!lightbox || !activePhotos.length) return;
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    updateBodyScrollLock();
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    updateBodyScrollLock();
  };

  const renderProjectsGrid = () => {
    if (!projectsGrid) return;
    projectsGrid.innerHTML = '';
    const projects = getProjectsMap();
    Object.entries(projects).forEach(([category, photos], idx) => {
      if (!photos || !photos.length) return;
      const card = document.createElement('article');
      card.className = 'project-card reveal';
      card.style.setProperty('--card-delay', `${idx * 0.09}s`);
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `View ${category} (${photos.length} photos)`);

      const img = document.createElement('img');
      img.src = photos[0];
      img.alt = `${category} project by HD Home Furniture Contractor`;
      img.loading = idx < 3 ? 'eager' : 'lazy';
      img.decoding = 'async';
      img.className = 'project-card-img';

      const overlay = document.createElement('div');
      overlay.className = 'project-card-overlay';

      const badge = document.createElement('span');
      badge.className = 'project-count-badge';
      badge.textContent = `${photos.length} ${photos.length === 1 ? 'Photo' : 'Photos'}`;

      const content = document.createElement('div');
      content.className = 'project-card-content';

      const title = document.createElement('h3');
      title.className = 'project-card-title';
      title.textContent = category;

      const cta = document.createElement('span');
      cta.className = 'project-hover-cta';
      cta.innerHTML = 'View All Photos &rarr;';

      content.appendChild(title);
      content.appendChild(cta);
      card.appendChild(img);
      card.appendChild(overlay);
      card.appendChild(badge);
      card.appendChild(content);

      // Warm category photos on hover/touch intent so opening the panel is instant
      const warmCategory = () => preloadImageList(photos);
      card.addEventListener('pointerenter', warmCategory, { once: true, passive: true });
      card.addEventListener('touchstart', warmCategory, { once: true, passive: true });
      card.addEventListener('click', () => openPanel(category));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openPanel(category);
        }
      });

      projectsGrid.appendChild(card);
      revealObserver.observe(card);
    });
  };

  renderProjectsGrid();
  window.addEventListener('hd:site-data-ready', renderProjectsGrid);

  panelCloseBtn?.addEventListener('click', closePanel);
  panelBackdrop?.addEventListener('click', closePanel);
  panelPrevBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    renderSlide(activeIndex - 1);
  });
  panelNextBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    renderSlide(activeIndex + 1);
  });
  panelSliderStage?.addEventListener('click', openLightbox);

  lightboxCloseBtn?.addEventListener('click', closeLightbox);
  lightboxPrevBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    renderSlide(activeIndex - 1);
  });
  lightboxNextBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    renderSlide(activeIndex + 1);
  });
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target === lightboxStage) {
      closeLightbox();
    }
  });

  // Touch swipe support for panel slider & lightbox
  const attachSwipe = (el) => {
    if (!el) return;
    let touchStartX = 0;
    let touchStartY = 0;
    el.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
      touchStartY = e.changedTouches[0].clientY;
    }, { passive: true });
    el.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) renderSlide(activeIndex + 1);
        else renderSlide(activeIndex - 1);
      }
    }, { passive: true });
  };
  attachSwipe(panelSlider);
  attachSwipe(lightboxStage);

  // Keyboard navigation for gallery panel and lightbox
  document.addEventListener('keydown', (e) => {
    const lightboxOpen = lightbox?.classList.contains('is-open');
    const panelOpen = projectPanel?.classList.contains('is-open');
    if (!lightboxOpen && !panelOpen) return;

    if (e.key === 'Escape') {
      if (lightboxOpen) closeLightbox();
      else closePanel();
    } else if (e.key === 'ArrowLeft') {
      renderSlide(activeIndex - 1);
    } else if (e.key === 'ArrowRight') {
      renderSlide(activeIndex + 1);
    }
  });

  // --- 7. INTERACTIVE BUDGET & ESTIMATE CALCULATOR ---
  const calcWorkType = document.getElementById('calcWorkType');
  const calcSizeRange = document.getElementById('calcSizeRange');
  const calcSizeLabel = document.getElementById('calcSizeLabel');
  const calcSizeDisplay = document.getElementById('calcSizeDisplay');
  const calcMinLabel = document.getElementById('calcMinLabel');
  const calcMaxLabel = document.getElementById('calcMaxLabel');
  const calcModeGroup = document.getElementById('calcModeGroup');
  const calcGradeGroup = document.getElementById('calcGradeGroup');
  const calcPriceOutput = document.getElementById('calcPriceOutput');
  const calcSummaryMeta = document.getElementById('calcSummaryMeta');
  const calcTimeline = document.getElementById('calcTimeline');
  const calcWhatsappBtn = document.getElementById('calcWhatsappBtn');

  if (calcWorkType && calcSizeRange && calcPriceOutput) {
    const CALC_CONFIG = {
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
    };

    let selectedMode = 'material';
    let selectedGrade = 'premium';

    const getCalcConfig = () => window.HD_SITE_DATA?.calculatorRates || CALC_CONFIG;
    const formatInr = (num) => `₹${Math.round(num).toLocaleString('en-IN')}`;

    const applyWorkBounds = () => {
      const map = getCalcConfig();
      const cfg = map[calcWorkType.value] || map.kitchen;
      calcSizeRange.min = cfg.min;
      calcSizeRange.max = cfg.max;
      calcSizeRange.step = cfg.step;
      calcSizeRange.value = cfg.def;
      if (calcSizeLabel) calcSizeLabel.textContent = cfg.prompt;
      if (calcMinLabel) calcMinLabel.textContent = `${cfg.min} ${cfg.unit}`;
      if (calcMaxLabel) calcMaxLabel.textContent = `${cfg.max} ${cfg.unit}`;
    };

    const updateCalculator = () => {
      const map = getCalcConfig();
      const cfg = map[calcWorkType.value] || map.kitchen;
      const qty = Number(calcSizeRange.value) || cfg.def;
      const [lowRate, highRate] = cfg[selectedMode][selectedGrade];
      const minTotal = qty * lowRate;
      const maxTotal = qty * highRate;
      const modeText = selectedMode === 'material' ? 'With Material' : 'Labour Only';
      const gradeText = `${selectedGrade.charAt(0).toUpperCase()}${selectedGrade.slice(1)} Finish`;

      if (calcSizeDisplay) calcSizeDisplay.textContent = `${qty} ${cfg.unit}`;
      calcPriceOutput.textContent = `${formatInr(minTotal)} – ${formatInr(maxTotal)}`;
      if (calcSummaryMeta) {
        calcSummaryMeta.textContent = `${cfg.label} • ${qty} ${cfg.unit} • ${modeText} • ${gradeText}`;
      }
      if (calcTimeline) calcTimeline.textContent = cfg.timeline;

      if (calcWhatsappBtn) {
        const intlPhone = window.HD_SITE_DATA?.phoneIntl || '918627824315';
        const msg = `Hello HD Home Furniture Contractor, I checked your website calculator:\n• Work: ${cfg.label}\n• Size/Qty: ${qty} ${cfg.unit}\n• Contract: ${modeText}\n• Grade: ${gradeText}\n• Estimated Range: ${formatInr(minTotal)} - ${formatInr(maxTotal)}\nPlease share an exact quote & site visit availability.`;
        calcWhatsappBtn.href = `https://wa.me/${intlPhone}?text=${encodeURIComponent(msg)}`;
      }
    };

    calcWorkType.addEventListener('change', () => {
      applyWorkBounds();
      updateCalculator();
    });

    calcSizeRange.addEventListener('input', updateCalculator);

    calcModeGroup?.addEventListener('click', (e) => {
      const btn = e.target.closest('.calc-toggle-btn');
      if (!btn) return;
      selectedMode = btn.getAttribute('data-mode') || 'material';
      calcModeGroup.querySelectorAll('.calc-toggle-btn').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      updateCalculator();
    });

    calcGradeGroup?.addEventListener('click', (e) => {
      const btn = e.target.closest('.calc-toggle-btn');
      if (!btn) return;
      selectedGrade = btn.getAttribute('data-grade') || 'premium';
      calcGradeGroup.querySelectorAll('.calc-toggle-btn').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      updateCalculator();
    });

    applyWorkBounds();
    updateCalculator();
    window.addEventListener('hd:site-data-ready', updateCalculator);
  }

  // --- 8. BEFORE & AFTER RESTORATION SLIDER ---
  const baSlider = document.getElementById('baSlider');
  const baBeforeLayer = document.getElementById('baBeforeLayer');
  const baDivider = document.getElementById('baDivider');

  if (baSlider && baBeforeLayer && baDivider) {
    const syncBeforeAfter = () => {
      const pct = Math.min(90, Math.max(10, Number(baSlider.value) || 50));
      baBeforeLayer.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
      baDivider.style.left = `${pct}%`;
    };
    baSlider.addEventListener('input', syncBeforeAfter);
    syncBeforeAfter();
  }

  // --- 9. FAQ ACCORDION ---
  const faqList = document.getElementById('faqList');
  if (faqList) {
    const renderFaqs = () => {
      const faqs = window.HD_SITE_DATA?.faqs;
      if (!Array.isArray(faqs) || !faqs.length) return;
      faqList.innerHTML = '';
      faqs.forEach((item, idx) => {
        const article = document.createElement('article');
        article.className = `faq-item${idx === 0 ? ' is-open' : ''}`;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'faq-question';
        btn.setAttribute('aria-expanded', idx === 0 ? 'true' : 'false');

        const qSpan = document.createElement('span');
        qSpan.textContent = item.q;
        const iconSpan = document.createElement('span');
        iconSpan.className = 'faq-icon';
        iconSpan.setAttribute('aria-hidden', 'true');
        iconSpan.textContent = '+';

        btn.appendChild(qSpan);
        btn.appendChild(iconSpan);

        const ansDiv = document.createElement('div');
        ansDiv.className = 'faq-answer';
        const p = document.createElement('p');
        p.textContent = item.a;
        ansDiv.appendChild(p);

        article.appendChild(btn);
        article.appendChild(ansDiv);
        faqList.appendChild(article);
      });
    };

    renderFaqs();
    window.addEventListener('hd:site-data-ready', renderFaqs);

    faqList.addEventListener('click', (e) => {
      const btn = e.target.closest('.faq-question');
      if (!btn) return;
      const item = btn.closest('.faq-item');
      if (!item) return;
      const willOpen = !item.classList.contains('is-open');

      faqList.querySelectorAll('.faq-item').forEach((other) => {
        other.classList.remove('is-open');
        other.querySelector('.faq-question')?.setAttribute('aria-expanded', 'false');
      });

      if (willOpen) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  }
});
