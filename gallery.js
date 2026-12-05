/**
 * HD HOME FURNITURE CONTRACTOR - Dedicated Work Photo Gallery Page
 * Displays large, clear photos for the chosen project category only.
 */

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const requested = (params.get('work') || '').trim();

  const titleEl = document.getElementById('galleryCategoryTitle');
  const countEl = document.getElementById('galleryPhotoCount');
  const ctaTextEl = document.getElementById('galleryCtaText');
  const headerWaBtn = document.getElementById('galleryHeaderWaBtn');
  const bottomWaBtn = document.getElementById('galleryBottomWaBtn');
  const gridEl = document.getElementById('fullGalleryGrid');

  // Lightbox elements & controls
  const lightbox = document.getElementById('galleryLightbox');
  const lightboxImg = document.getElementById('galleryLightboxImg');
  const lightboxCounter = document.getElementById('galleryLightboxCounter');
  const lightboxClose = document.getElementById('galleryLightboxClose');
  const lightboxPrev = document.getElementById('galleryLightboxPrev');
  const lightboxNext = document.getElementById('galleryLightboxNext');
  const lightboxStage = document.getElementById('galleryLightboxStage');

  let photos = [];
  let activeIndex = 0;
  const preloadedUrls = new Set();
  const preloadImage = (url) => {
    if (!url || preloadedUrls.has(url)) return;
    preloadedUrls.add(url);
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
  };

  const renderLightbox = (index) => {
    if (!photos.length || !lightboxImg) return;
    activeIndex = (index + photos.length) % photos.length;
    const item = photos[activeIndex];
    lightboxImg.decoding = 'async';
    lightboxImg.alt = item.title;
    if (lightboxImg.getAttribute('src') !== item.src || !lightboxImg.complete) {
      lightboxImg.classList.add('is-loading');
      const done = () => lightboxImg.classList.remove('is-loading');
      lightboxImg.onload = done;
      lightboxImg.onerror = done;
      lightboxImg.src = item.src;
      if (lightboxImg.complete) done();
    }
    if (lightboxCounter) {
      lightboxCounter.textContent = `${activeIndex + 1} / ${photos.length}`;
    }
    if (photos.length > 1) {
      preloadImage(photos[(activeIndex + 1) % photos.length]?.src);
      preloadImage(photos[(activeIndex - 1 + photos.length) % photos.length]?.src);
    }
  };

  const openLightbox = (index) => {
    if (!lightbox) return;
    renderLightbox(index);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  const renderGalleryPage = () => {
    const data = window.FULL_GALLERY_DATA || {};
    const categoryNames = Object.keys(data);
    if (!categoryNames.length) return;

    const matchedCategory =
      categoryNames.find((name) => name.toLowerCase() === requested.toLowerCase()) ||
      categoryNames[0];

    const rawItems = data[matchedCategory] || [];
    photos = rawItems
      .map((item, idx) => {
        if (typeof item === 'string') {
          return { src: item, title: `${matchedCategory} — Photo ${idx + 1}` };
        }
        if (item && item.src) {
          return {
            src: item.src,
            title: item.title || `${matchedCategory} — Photo ${idx + 1}`
          };
        }
        return null;
      })
      .filter(Boolean);

    document.title = `${matchedCategory} Gallery | HD Home Furniture Contractor`;
    if (titleEl) titleEl.textContent = matchedCategory;
    if (countEl) {
      countEl.textContent = `${photos.length} ${photos.length === 1 ? 'Photo' : 'Photos'}`;
    }
    if (ctaTextEl) {
      ctaTextEl.textContent = `Interested in ${matchedCategory} work? Send us a message on WhatsApp for pricing & designs.`;
    }

    const intlPhone = window.HD_SITE_DATA?.phoneIntl || '918627824315';
    const waUrl = `https://wa.me/${intlPhone}?text=${encodeURIComponent(
      `Hello, I saw your ${matchedCategory} gallery and want a quote.`
    )}`;
    if (headerWaBtn) headerWaBtn.href = waUrl;
    if (bottomWaBtn) bottomWaBtn.href = waUrl;

    if (gridEl) {
      gridEl.innerHTML = '';
      photos.forEach((photo, idx) => {
        const card = document.createElement('figure');
        card.className = 'full-gallery-card';
        card.setAttribute('tabindex', '0');
        card.setAttribute('role', 'button');
        card.setAttribute('aria-label', `Open ${photo.title} in full screen`);

        const mediaWrap = document.createElement('div');
        mediaWrap.className = 'full-gallery-media';

        const img = document.createElement('img');
        img.src = photo.src;
        img.alt = photo.title;
        img.loading = idx < 4 ? 'eager' : 'lazy';
        img.decoding = 'async';
        img.className = 'full-gallery-img';

        const numBadge = document.createElement('span');
        numBadge.className = 'full-gallery-badge';
        numBadge.textContent = `${idx + 1} / ${photos.length}`;

        const zoomHint = document.createElement('span');
        zoomHint.className = 'full-gallery-zoom-hint';
        zoomHint.textContent = 'Tap to zoom full screen';

        mediaWrap.appendChild(img);
        mediaWrap.appendChild(numBadge);
        mediaWrap.appendChild(zoomHint);

        const caption = document.createElement('figcaption');
        caption.className = 'full-gallery-caption';
        caption.textContent = photo.title;

        card.appendChild(mediaWrap);
        card.appendChild(caption);

        card.addEventListener('click', () => openLightbox(idx));
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openLightbox(idx);
          }
        });

        gridEl.appendChild(card);
      });
    }

    const showArrows = photos.length > 1;
    if (lightboxPrev) lightboxPrev.style.display = showArrows ? '' : 'none';
    if (lightboxNext) lightboxNext.style.display = showArrows ? '' : 'none';
  };

  renderGalleryPage();
  window.addEventListener('hd:site-data-ready', renderGalleryPage);

  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxPrev?.addEventListener('click', (e) => {
    e.stopPropagation();
    renderLightbox(activeIndex - 1);
  });
  lightboxNext?.addEventListener('click', (e) => {
    e.stopPropagation();
    renderLightbox(activeIndex + 1);
  });
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target === lightboxStage) {
      closeLightbox();
    }
  });

  // Touch swipe inside full-screen lightbox
  if (lightboxStage) {
    let startX = 0;
    let startY = 0;
    lightboxStage.addEventListener('touchstart', (e) => {
      startX = e.changedTouches[0].clientX;
      startY = e.changedTouches[0].clientY;
    }, { passive: true });
    lightboxStage.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) renderLightbox(activeIndex + 1);
        else renderLightbox(activeIndex - 1);
      }
    }, { passive: true });
  }

  document.addEventListener('keydown', (e) => {
    if (!lightbox?.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowLeft') renderLightbox(activeIndex - 1);
    else if (e.key === 'ArrowRight') renderLightbox(activeIndex + 1);
  });
});
