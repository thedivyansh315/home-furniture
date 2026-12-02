/**
 * HD HOME FURNITURE CONTRACTOR - Main JavaScript
 * Handles smooth animations, scroll triggers, mobile menu, projects gallery & interactive states
 */

// --- PROJECTS GALLERY DATA (Add or paste new photo file paths inside each category array) ---
const projects = {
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
      const msg = `Hello, I want a quote for ${category}`;
      panelWhatsappBtn.href = `https://wa.me/917627824315?text=${encodeURIComponent(msg)}`;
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

  if (projectsGrid) {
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
  }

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
});
