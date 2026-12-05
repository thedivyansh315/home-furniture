/**
 * HD HOME FURNITURE CONTRACTOR - Client Feedback, Rating & Photo Sync
 * Handles:
 *  1. Submission form on feedback.html (with client-side photo compression)
 *  2. Live rating summary & review cards rendering on index.html#reviews
 *  3. Optional Google Apps Script Web App cloud sync (multi-device public reviews)
 */

(function () {
  const STORAGE_KEY = 'hd_client_reviews_v1';
  const RATING_LABELS = {
    1: '1 / 5 (Needs Improvement)',
    2: '2 / 5 (Fair)',
    3: '3 / 5 (Good)',
    4: '4 / 5 (Very Good)',
    5: '5 / 5 (Excellent)'
  };

  const getConfig = () => window.HD_FEEDBACK_CONFIG || {
    apiUrl: '',
    showEmail: true,
    whatsappNumber: '918627824315',
    maxPhotoPx: 360,
    jpegQuality: 0.78
  };

  const readLocalReviews = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const writeLocalReviews = (items) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, 40)));
    } catch {
      // Ignore quota errors
    }
  };

  const compressImageFile = (file, maxPx, quality) =>
    new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith('image/')) {
        reject(new Error('Please select a valid image file.'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read the selected photo.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Invalid image file.'));
        img.onload = () => {
          const scale = Math.min(1, maxPx / Math.max(img.width, img.height));
          const width = Math.max(1, Math.round(img.width * scale));
          const height = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });

  const formatDate = (iso) => {
    try {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return '';
      return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
      return '';
    }
  };

  const getInitials = (name) => {
    const parts = String(name || 'HD').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'HD';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  };

  const getSupabase = () => window.HD_SITE_SYNC?.getCloudConfig?.() || { isConfigured: false };
  const getSbAnonHeaders = (key) =>
    window.HD_SITE_SYNC?.getAnonHeaders?.(key) || { apikey: key };

  const fetchCloudReviews = async (apiUrl) => {
    const sb = getSupabase();
    if (sb.isConfigured) {
      const res = await fetch(`${sb.url}/rest/v1/reviews?approved=eq.true&order=created_at.desc&select=*`, {
        method: 'GET',
        headers: getSbAnonHeaders(sb.key)
      });
      if (!res.ok) throw new Error('Failed to load Supabase reviews');
      const rows = await res.json();
      return (Array.isArray(rows) ? rows : []).filter((r) => r && r.name && r.message);
    }

    if (!apiUrl) return [];
    const res = await fetch(`${apiUrl}${apiUrl.includes('?') ? '&' : '?'}t=${Date.now()}`, {
      method: 'GET'
    });
    if (!res.ok) throw new Error('Failed to load cloud reviews');
    const data = await res.json();
    const list = Array.isArray(data) ? data : (Array.isArray(data?.reviews) ? data.reviews : []);
    return list.filter((r) => r && r.name && r.message);
  };

  const postCloudReview = async (apiUrl, review) => {
    const sb = getSupabase();
    if (sb.isConfigured) {
      const res = await fetch(`${sb.url}/rest/v1/reviews`, {
        method: 'POST',
        headers: {
          ...getSbAnonHeaders(sb.key),
          'Content-Type': 'application/json',
          Prefer: 'return=minimal'
        },
        body: JSON.stringify({
          id: review.id,
          name: review.name,
          email: review.email,
          city: review.city,
          work: review.work,
          rating: review.rating,
          message: review.message,
          photo: review.photo || '',
          approved: true,
          created_at: review.createdAt
        })
      });
      if (!res.ok) throw new Error('Failed to save review to cloud');
      return true;
    }

    if (!apiUrl) return false;
    // text/plain avoids CORS preflight on Google Apps Script Web Apps
    await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(review)
    });
    return true;
  };

  const mergeReviews = (cloudList, localList) => {
    const seen = new Set();
    const merged = [];
    const cloudKeys = new Set();
    cloudList.forEach((item) => {
      if (!item || !item.name || !item.message) return;
      const key = item.id || `${String(item.email || '').toLowerCase()}::${String(item.message).slice(0, 40)}`;
      cloudKeys.add(key);
    });

    [...cloudList, ...localList].forEach((item) => {
      if (!item || !item.name || !item.message) return;
      const key = item.id || `${String(item.email || '').toLowerCase()}::${String(item.message).slice(0, 40)}`;
      if (seen.has(key)) return;
      seen.add(key);
      merged.push({
        id: item.id || key,
        isLocal: !cloudKeys.has(key),
        name: String(item.name).trim(),
        email: String(item.email || '').trim(),
        city: String(item.city || 'Himachal Pradesh').trim() || 'Himachal Pradesh',
        work: String(item.work || 'Custom Woodwork').trim() || 'Custom Woodwork',
        rating: Math.min(5, Math.max(1, Number(item.rating) || 5)),
        message: String(item.message).trim(),
        photo: typeof item.photo === 'string' && item.photo.startsWith('data:image/') ? item.photo : (typeof item.photo === 'string' && item.photo.startsWith('http') ? item.photo : ''),
        createdAt: item.createdAt || item.created_at || new Date().toISOString()
      });
    });
    merged.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return merged;
  };

  // --- PART A: FEEDBACK SUBMISSION PAGE (feedback.html) ---
  const initFeedbackForm = () => {
    const form = document.getElementById('clientFeedbackForm');
    if (!form) return;

    const cfg = getConfig();
    const nameInput = document.getElementById('fbName');
    const emailInput = document.getElementById('fbEmail');
    const cityInput = document.getElementById('fbCity');
    const workInput = document.getElementById('fbWork');
    const ratingInput = document.getElementById('fbRatingValue');
    const ratingLabel = document.getElementById('fbRatingLabel');
    const starsPicker = document.getElementById('fbStarsPicker');
    const photoInput = document.getElementById('fbPhotoInput');
    const photoPreview = document.getElementById('fbPhotoPreview');
    const photoClearBtn = document.getElementById('fbPhotoClearBtn');
    const messageInput = document.getElementById('fbMessage');
    const statusMsg = document.getElementById('fbStatusMsg');
    const submitBtn = document.getElementById('fbSubmitBtn');

    let compressedPhotoData = '';

    const setStars = (value) => {
      const rating = Math.min(5, Math.max(1, Number(value) || 5));
      if (ratingInput) ratingInput.value = String(rating);
      if (ratingLabel) ratingLabel.textContent = RATING_LABELS[rating] || `${rating} / 5`;
      starsPicker?.querySelectorAll('.fb-star-btn').forEach((btn) => {
        const starVal = Number(btn.getAttribute('data-rating'));
        btn.classList.toggle('is-active', starVal <= rating);
      });
    };

    starsPicker?.addEventListener('click', (e) => {
      const btn = e.target.closest('.fb-star-btn');
      if (!btn) return;
      setStars(btn.getAttribute('data-rating'));
    });

    const resetPhoto = () => {
      compressedPhotoData = '';
      if (photoInput) photoInput.value = '';
      if (photoPreview) photoPreview.innerHTML = '<span>No Photo</span>';
      if (photoClearBtn) photoClearBtn.hidden = true;
    };

    photoInput?.addEventListener('change', async () => {
      const file = photoInput.files?.[0];
      if (!file) return;
      try {
        compressedPhotoData = await compressImageFile(file, cfg.maxPhotoPx || 360, cfg.jpegQuality || 0.78);
        if (photoPreview) {
          photoPreview.innerHTML = '';
          const img = document.createElement('img');
          img.src = compressedPhotoData;
          img.alt = 'Uploaded preview';
          photoPreview.appendChild(img);
        }
        if (photoClearBtn) photoClearBtn.hidden = false;
      } catch (err) {
        resetPhoto();
        if (statusMsg) {
          statusMsg.hidden = false;
          statusMsg.className = 'fb-status is-error';
          statusMsg.textContent = err.message || 'Could not process image.';
        }
      }
    });

    photoClearBtn?.addEventListener('click', resetPhoto);

    const showStatus = (type, text, extraLink = null) => {
      if (!statusMsg) return;
      statusMsg.hidden = false;
      statusMsg.className = `fb-status is-${type}`;
      statusMsg.innerHTML = '';
      const p = document.createElement('p');
      p.textContent = text;
      statusMsg.appendChild(p);
      if (extraLink) {
        const a = document.createElement('a');
        a.href = extraLink.href;
        a.target = '_blank';
        a.rel = 'noopener';
        a.className = 'btn btn-primary btn-sm fb-wa-backup';
        a.textContent = extraLink.label;
        statusMsg.appendChild(a);
      }
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = nameInput?.value.trim() || '';
      const email = emailInput?.value.trim() || '';
      const city = cityInput?.value.trim() || 'Himachal Pradesh';
      const work = workInput?.value || 'Custom Woodwork';
      const rating = Math.min(5, Math.max(1, Number(ratingInput?.value) || 5));
      const message = messageInput?.value.trim() || '';

      if (name.length < 2) {
        showStatus('error', 'Please enter your full name.');
        nameInput?.focus();
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showStatus('error', 'Please enter a valid Email ID.');
        emailInput?.focus();
        return;
      }
      if (message.length < 6) {
        showStatus('error', 'Please write a short review about your experience.');
        messageInput?.focus();
        return;
      }

      const review = {
        id: `rev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        name,
        email,
        city,
        work,
        rating,
        message,
        photo: compressedPhotoData,
        createdAt: new Date().toISOString()
      };

      if (submitBtn) submitBtn.disabled = true;

      // Always store locally for instant visibility on this device
      const currentLocal = readLocalReviews();
      writeLocalReviews([review, ...currentLocal]);

      const waSummary = `New Client Feedback for HD Home Furniture Contractor:\n• Name: ${name}\n• Email: ${email}\n• City: ${city}\n• Work: ${work}\n• Rating: ${rating}/5 Stars\n• Review: ${message}`;
      const waLink = `https://wa.me/${cfg.whatsappNumber || '918627824315'}?text=${encodeURIComponent(waSummary)}`;

      try {
        if (getSupabase().isConfigured || cfg.apiUrl) {
          await postCloudReview(cfg.apiUrl, review);
          showStatus('success', 'Thank you! Your rating, photo, and review are now live on our website.');
        } else {
          showStatus(
            'success',
            'Thank you! Your rating & photo are saved on this device. You can also send a copy directly on WhatsApp:',
            { href: waLink, label: 'Send Copy on WhatsApp' }
          );
        }
        form.reset();
        setStars(5);
        resetPhoto();
      } catch {
        showStatus(
          'success',
          'Your review was saved locally, but cloud upload could not connect. Please tap below to share on WhatsApp:',
          { href: waLink, label: 'Send Review on WhatsApp' }
        );
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  };

  // --- PART B: LIVE REVIEWS DISPLAY SECTION (index.html#reviews) ---
  const initReviewsSection = async () => {
    const gridEl = document.getElementById('clientReviewsGrid');
    const avgEl = document.getElementById('reviewsAvgScore');
    const starsEl = document.getElementById('reviewsAvgStars');
    const countEl = document.getElementById('reviewsTotalCount');
    const copyBtn = document.getElementById('copyFeedbackLinkBtn');
    const shareWaBtn = document.getElementById('shareFeedbackWaBtn');

    if (!gridEl) return;

    const cfg = getConfig();
    const feedbackPageUrl = new URL('feedback.html', window.location.href).href;

    if (shareWaBtn) {
      const inviteText = `Namaste! HD Home Furniture Contractor par apna kaam aur experience rate karne ke liye is link par click karein:\n${feedbackPageUrl}`;
      shareWaBtn.href = `https://wa.me/?text=${encodeURIComponent(inviteText)}`;
    }

    copyBtn?.addEventListener('click', async () => {
      const originalText = copyBtn.querySelector('span')?.textContent || 'Copy Feedback Link';
      try {
        await navigator.clipboard.writeText(feedbackPageUrl);
        if (copyBtn.querySelector('span')) copyBtn.querySelector('span').textContent = 'Link Copied!';
      } catch {
        window.prompt('Copy this feedback link to send to clients:', feedbackPageUrl);
      }
      setTimeout(() => {
        if (copyBtn.querySelector('span')) copyBtn.querySelector('span').textContent = originalText;
      }, 2200);
    });

    const renderReviews = (reviews) => {
      gridEl.innerHTML = '';

      if (!reviews.length) {
        if (avgEl) avgEl.textContent = '5.0';
        if (starsEl) starsEl.textContent = '★★★★★';
        if (countEl) countEl.textContent = 'Ready for your first client review';

        const emptyCard = document.createElement('div');
        emptyCard.className = 'reviews-empty-card';
        emptyCard.innerHTML = `
          <h3>Client Ratings &amp; Photos Will Appear Here</h3>
          <p>Click <strong>"Give Feedback &amp; Rating"</strong> or send the feedback link to your clients so their star rating, email ID, photo, and review appear right here.</p>
          <a href="feedback.html" class="btn btn-primary btn-sm"><span>Be the First to Rate</span></a>
        `;
        gridEl.appendChild(emptyCard);
        return;
      }

      const avg = reviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) / reviews.length;
      if (avgEl) avgEl.textContent = avg.toFixed(1);
      if (starsEl) {
        const rounded = Math.round(avg);
        starsEl.textContent = `${'★'.repeat(rounded)}${'☆'.repeat(5 - rounded)}`;
      }
      if (countEl) {
        countEl.textContent = `Based on ${reviews.length} client ${reviews.length === 1 ? 'review' : 'reviews'}`;
      }

      reviews.forEach((rev) => {
        const card = document.createElement('article');
        card.className = 'client-review-card';

        const top = document.createElement('div');
        top.className = 'cr-header';

        const avatar = document.createElement('div');
        avatar.className = 'cr-avatar';
        if (rev.photo) {
          const img = document.createElement('img');
          img.src = rev.photo;
          img.alt = `${rev.name} feedback photo`;
          img.loading = 'lazy';
          img.decoding = 'async';
          avatar.appendChild(img);
        } else {
          const initials = document.createElement('span');
          initials.textContent = getInitials(rev.name);
          avatar.appendChild(initials);
        }

        const meta = document.createElement('div');
        meta.className = 'cr-meta';

        const nameEl = document.createElement('h3');
        nameEl.className = 'cr-name';
        nameEl.textContent = rev.name;

        meta.appendChild(nameEl);

        if (cfg.showEmail !== false && rev.email) {
          const emailEl = document.createElement('div');
          emailEl.className = 'cr-email';
          emailEl.textContent = rev.email;
          meta.appendChild(emailEl);
        }

        const locEl = document.createElement('div');
        locEl.className = 'cr-location';
        locEl.textContent = `${rev.city} • ${rev.work}`;
        meta.appendChild(locEl);

        top.appendChild(avatar);
        top.appendChild(meta);

        const ratingRow = document.createElement('div');
        ratingRow.className = 'cr-rating-row';
        const stars = document.createElement('span');
        stars.className = 'cr-stars';
        stars.setAttribute('aria-label', `${rev.rating} out of 5 stars`);
        stars.textContent = `${'★'.repeat(rev.rating)}${'☆'.repeat(5 - rev.rating)}`;

        const dateEl = document.createElement('span');
        dateEl.className = 'cr-date';
        dateEl.textContent = formatDate(rev.createdAt);

        ratingRow.appendChild(stars);
        ratingRow.appendChild(dateEl);

        const msgEl = document.createElement('p');
        msgEl.className = 'cr-message';
        msgEl.textContent = rev.message;

        card.appendChild(top);
        card.appendChild(ratingRow);
        card.appendChild(msgEl);

        if (rev.photo) {
          const photoWrap = document.createElement('div');
          photoWrap.className = 'cr-photo-thumb';
          const photoImg = document.createElement('img');
          photoImg.src = rev.photo;
          photoImg.alt = `${rev.work} photo by ${rev.name}`;
          photoImg.loading = 'lazy';
          photoImg.decoding = 'async';
          photoWrap.appendChild(photoImg);
          card.appendChild(photoWrap);
        }

        if (rev.isLocal) {
          const removeBtn = document.createElement('button');
          removeBtn.type = 'button';
          removeBtn.className = 'cr-remove-btn';
          removeBtn.setAttribute('aria-label', `Remove review by ${rev.name}`);
          removeBtn.title = 'Remove this saved review';
          removeBtn.textContent = 'Remove';
          removeBtn.addEventListener('click', () => {
            const remaining = readLocalReviews().filter((item) => {
              const itemKey = item.id || `${String(item.email || '').toLowerCase()}::${String(item.message).slice(0, 40)}`;
              return itemKey !== rev.id;
            });
            writeLocalReviews(remaining);
            renderReviews(mergeReviews(latestCloudReviews, remaining));
          });
          card.appendChild(removeBtn);
        }

        gridEl.appendChild(card);
      });
    };

    const params = new URLSearchParams(window.location.search);
    if (params.get('clear_reviews') === '1') {
      writeLocalReviews([]);
    }

    let latestCloudReviews = [];
    const localReviews = readLocalReviews();
    renderReviews(mergeReviews([], localReviews));

    if (getSupabase().isConfigured || cfg.apiUrl) {
      try {
        latestCloudReviews = await fetchCloudReviews(cfg.apiUrl);
        renderReviews(mergeReviews(latestCloudReviews, localReviews));
      } catch {
        // Keep local reviews rendered if cloud fetch fails
      }
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    initFeedbackForm();
    initReviewsSection();
  });
})();
