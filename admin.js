/**
 * HD HOME FURNITURE CONTRACTOR - Live Cloud Admin Dashboard
 * Authenticated owner panel powered by Supabase Auth, PostgREST & Storage.
 * Includes safe local preview mode when cloud-config.js is not yet filled.
 */

(function () {
  const SESSION_KEY = 'hd_admin_session_v1';
  const LOCAL_REVIEWS_KEY = 'hd_client_reviews_v1';

  const getSync = () => window.HD_SITE_SYNC;
  const getCloud = () => getSync()?.getCloudConfig() || { isConfigured: false };

  const readSession = () => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  const writeSession = (session) => {
    try {
      if (!session) localStorage.removeItem(SESSION_KEY);
      else localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage errors
    }
  };

  const readLocalReviews = () => {
    try {
      const raw = localStorage.getItem(LOCAL_REVIEWS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const writeLocalReviews = (items) => {
    try {
      localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  };

  const compressPhotoForGallery = (file, targetW = 1200, targetH = 750, quality = 0.86) =>
    new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith('image/')) {
        reject(new Error('Please choose a valid image file (JPG, PNG, WEBP).'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read image file.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Invalid image file.'));
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');

          // Normalize every uploaded image to an equal 1200x750 (16:10) frame
          ctx.fillStyle = '#0B0B0C';
          ctx.fillRect(0, 0, targetW, targetH);

          const imgRatio = img.width / Math.max(1, img.height);
          if (imgRatio >= 1.2) {
            // Landscape photos: clean center-crop (cover) to fill the uniform frame
            const scale = Math.max(targetW / img.width, targetH / img.height);
            const dw = img.width * scale;
            const dh = img.height * scale;
            const dx = (targetW - dw) / 2;
            const dy = (targetH - dh) / 2;
            ctx.drawImage(img, dx, dy, dw, dh);
          } else {
            // Portrait/square photos: blurred dark backdrop + full centered photo so nothing is cut off
            const bgScale = Math.max(targetW / img.width, targetH / img.height);
            const bgW = img.width * bgScale;
            const bgH = img.height * bgScale;
            ctx.save();
            if ('filter' in ctx) {
              ctx.filter = 'blur(20px) brightness(0.42)';
            }
            ctx.drawImage(img, (targetW - bgW) / 2, (targetH - bgH) / 2, bgW, bgH);
            ctx.restore();

            ctx.fillStyle = 'rgba(11, 11, 12, 0.35)';
            ctx.fillRect(0, 0, targetW, targetH);

            const fgScale = Math.min(targetW / img.width, targetH / img.height);
            const fw = img.width * fgScale;
            const fh = img.height * fgScale;
            ctx.drawImage(img, (targetW - fw) / 2, (targetH - fh) / 2, fw, fh);
          }

          canvas.toBlob(
            (blob) => {
              if (!blob) {
                reject(new Error('Failed to process image.'));
                return;
              }
              resolve({ blob, dataUrl: canvas.toDataURL('image/jpeg', quality) });
            },
            'image/jpeg',
            quality
          );
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });

  document.addEventListener('DOMContentLoaded', async () => {
    const cloudBadge = document.getElementById('adminCloudBadge');
    const logoutBtn = document.getElementById('adminLogoutBtn');
    const loginSection = document.getElementById('adminLoginSection');
    const dashboardSection = document.getElementById('adminDashboardSection');
    const setupNotice = document.getElementById('adminSetupNotice');
    const loginForm = document.getElementById('adminLoginForm');
    const emailInput = document.getElementById('adminEmail');
    const passwordInput = document.getElementById('adminPassword');
    const loginError = document.getElementById('adminLoginError');
    const loginSubmit = document.getElementById('adminLoginSubmit');
    const previewWrap = document.getElementById('adminPreviewLoginWrap');
    const enterPreviewBtn = document.getElementById('adminEnterPreviewBtn');

    const userLabel = document.getElementById('adminUserLabel');
    const globalToast = document.getElementById('adminGlobalToast');
    const refreshBtn = document.getElementById('adminRefreshBtn');
    const saveAllBtn = document.getElementById('adminSaveAllBtn');

    const tabBtns = document.querySelectorAll('.admin-tab-btn');
    const tabPanels = document.querySelectorAll('.admin-tab-panel');

    // Overview metrics
    const metricCategories = document.getElementById('metricCategories');
    const metricPhotos = document.getElementById('metricPhotos');
    const metricReviews = document.getElementById('metricReviews');
    const metricAvgRating = document.getElementById('metricAvgRating');
    const copyFeedbackLinkBtn = document.getElementById('adminCopyFeedbackLinkBtn');

    // Reviews
    const reviewsListEl = document.getElementById('adminReviewsList');
    const reloadReviewsBtn = document.getElementById('adminReloadReviewsBtn');

    // Gallery
    const galleryCatSelect = document.getElementById('adminGalleryCatSelect');
    const galleryItemsGrid = document.getElementById('adminGalleryItemsGrid');
    const photoFileInput = document.getElementById('adminPhotoFileInput');
    const photoUrlInput = document.getElementById('adminPhotoUrlInput');
    const photoTitleInput = document.getElementById('adminPhotoTitleInput');
    const addPhotoBtn = document.getElementById('adminAddPhotoBtn');
    const saveGalleryBtn = document.getElementById('adminSaveGalleryBtn');

    // Calculator
    const calcWorkSelect = document.getElementById('adminCalcWorkSelect');
    const calcEditorEl = document.getElementById('adminCalcEditor');
    const saveCalcBtn = document.getElementById('adminSaveCalcBtn');

    // Settings & FAQs
    const setAnnouncement = document.getElementById('adminSetAnnouncement');
    const setPhone = document.getElementById('adminSetPhone');
    const setPhoneIntl = document.getElementById('adminSetPhoneIntl');
    const statProjects = document.getElementById('adminStatProjects');
    const statTeam = document.getElementById('adminStatTeam');
    const statYears = document.getElementById('adminStatYears');
    const statRunning = document.getElementById('adminStatRunning');
    const setAiHi = document.getElementById('adminSetAiHi');
    const setAiEn = document.getElementById('adminSetAiEn');
    const faqListEl = document.getElementById('adminFaqList');
    const addFaqBtn = document.getElementById('adminAddFaqBtn');
    const saveSettingsBtn = document.getElementById('adminSaveSettingsBtn');

    let isPreviewMode = false;
    let session = readSession();
    let workingData = getSync().mergeSiteData(window.HD_SITE_DATA);
    let adminReviews = [];

    const showToast = (msg, type = 'success') => {
      if (!globalToast) return;
      globalToast.hidden = false;
      globalToast.className = `admin-toast is-${type}`;
      globalToast.textContent = msg;
      clearTimeout(showToast._t);
      showToast._t = setTimeout(() => {
        globalToast.hidden = true;
      }, 4200);
    };

    const getAuthHeaders = async () => {
      const cloud = getCloud();
      if (!cloud.isConfigured || !session) return null;

      // Refresh token if expiring within 60s
      const nowSec = Math.floor(Date.now() / 1000);
      if (session.expires_at && session.expires_at - 60 < nowSec && session.refresh_token) {
        const res = await fetch(`${cloud.url}/auth/v1/token?grant_type=refresh_token`, {
          method: 'POST',
          headers: {
            apikey: cloud.key,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ refresh_token: session.refresh_token })
        });
        if (res.ok) {
          const refreshed = await res.json();
          session = {
            access_token: refreshed.access_token,
            refresh_token: refreshed.refresh_token,
            expires_at: Math.floor(Date.now() / 1000) + (refreshed.expires_in || 3600),
            user: refreshed.user || session.user
          };
          writeSession(session);
        } else {
          writeSession(null);
          session = null;
          return null;
        }
      }

      return {
        apikey: cloud.key,
        Authorization: `Bearer ${session.access_token}`
      };
    };

    const updateModeBadge = () => {
      const cloud = getCloud();
      if (!cloudBadge) return;
      if (cloud.isConfigured) {
        cloudBadge.textContent = session ? 'Cloud Sync Live' : 'Supabase Ready';
        cloudBadge.className = 'admin-mode-badge is-live';
      } else {
        cloudBadge.textContent = isPreviewMode ? 'Local Preview Mode' : 'Setup Pending';
        cloudBadge.className = 'admin-mode-badge is-preview';
      }
    };

    const saveSiteDataLive = async () => {
      const sync = getSync();
      const cloud = getCloud();
      const cleanData = sync.mergeSiteData(workingData);
      sync.writeCachedData(cleanData);
      sync.syncGalleryGlobals(cleanData);

      if (!cloud.isConfigured || isPreviewMode) {
        showToast('Saved locally in this browser (Preview Mode). Connect Supabase in cloud-config.js for live multi-device sync.', 'success');
        return;
      }

      const headers = await getAuthHeaders();
      if (!headers) {
        showToast('Session expired. Please login again.', 'error');
        showLoginScreen();
        return;
      }

      const res = await fetch(`${cloud.url}/rest/v1/site_settings?on_conflict=id`, {
        method: 'POST',
        headers: {
          ...headers,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates,return=minimal'
        },
        body: JSON.stringify({
          id: 'main',
          data: cleanData,
          updated_at: new Date().toISOString()
        })
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(errText || 'Failed to save to Supabase.');
      }

      showToast('All changes saved LIVE! Every visitor will see updates immediately.', 'success');
    };

    // --- RENDER HELPERS ---
    const updateMetrics = () => {
      const cats = Object.keys(workingData.gallery || {});
      const totalPhotos = cats.reduce((sum, c) => sum + (workingData.gallery[c]?.length || 0), 0);
      if (metricCategories) metricCategories.textContent = String(cats.length);
      if (metricPhotos) metricPhotos.textContent = String(totalPhotos);
      if (metricReviews) metricReviews.textContent = String(adminReviews.length);
      if (metricAvgRating) {
        if (!adminReviews.length) {
          metricAvgRating.textContent = '5.0 ★';
        } else {
          const avg = adminReviews.reduce((s, r) => s + (Number(r.rating) || 5), 0) / adminReviews.length;
          metricAvgRating.textContent = `${avg.toFixed(1)} ★`;
        }
      }
    };

    const loadAllReviews = async () => {
      const cloud = getCloud();
      const localList = readLocalReviews().map((r) => ({ ...r, _source: 'local', approved: r.approved !== false }));

      if (!cloud.isConfigured || isPreviewMode) {
        adminReviews = localList;
        renderReviewsAdmin();
        updateMetrics();
        return;
      }

      const headers = await getAuthHeaders();
      if (!headers) return;

      const res = await fetch(`${cloud.url}/rest/v1/reviews?order=created_at.desc&select=*`, {
        method: 'GET',
        headers
      });
      if (res.ok) {
        const cloudRows = await res.json();
        adminReviews = (Array.isArray(cloudRows) ? cloudRows : []).map((r) => ({
          ...r,
          createdAt: r.created_at || r.createdAt,
          _source: 'cloud'
        }));
      } else {
        adminReviews = localList;
      }
      renderReviewsAdmin();
      updateMetrics();
    };

    const renderReviewsAdmin = () => {
      if (!reviewsListEl) return;
      reviewsListEl.innerHTML = '';

      if (!adminReviews.length) {
        reviewsListEl.innerHTML = '<p class="admin-muted">No client reviews found yet. Share feedback.html with your clients!</p>';
        return;
      }

      adminReviews.forEach((rev) => {
        const card = document.createElement('div');
        card.className = 'admin-review-row';

        const left = document.createElement('div');
        left.className = 'admin-rev-info';

        const header = document.createElement('div');
        header.className = 'admin-rev-head';
        const title = document.createElement('strong');
        title.textContent = `${rev.name} (${rev.rating}/5 ★)`;
        const statusPill = document.createElement('span');
        const isApproved = rev.approved !== false;
        statusPill.className = `admin-pill ${isApproved ? 'is-ok' : 'is-hidden'}`;
        statusPill.textContent = isApproved ? 'Visible on Site' : 'Hidden';
        header.appendChild(title);
        header.appendChild(statusPill);

        const meta = document.createElement('div');
        meta.className = 'admin-rev-meta';
        meta.textContent = `${rev.email || 'No email'} • ${rev.city || 'HP'} • ${rev.work || 'Work'}`;

        const msg = document.createElement('p');
        msg.className = 'admin-rev-msg';
        msg.textContent = rev.message;

        left.appendChild(header);
        left.appendChild(meta);
        left.appendChild(msg);

        if (rev.photo) {
          const img = document.createElement('img');
          img.src = rev.photo;
          img.alt = `${rev.name} photo`;
          img.className = 'admin-rev-thumb';
          left.appendChild(img);
        }

        const actions = document.createElement('div');
        actions.className = 'admin-rev-actions';

        if (rev._source === 'cloud') {
          const toggleBtn = document.createElement('button');
          toggleBtn.type = 'button';
          toggleBtn.className = 'btn btn-outline-gold btn-sm';
          toggleBtn.textContent = isApproved ? 'Hide' : 'Approve';
          toggleBtn.addEventListener('click', async () => {
            const headers = await getAuthHeaders();
            const cloud = getCloud();
            if (!headers || !cloud.isConfigured) return;
            const res = await fetch(`${cloud.url}/rest/v1/reviews?id=eq.${encodeURIComponent(rev.id)}`, {
              method: 'PATCH',
              headers: { ...headers, 'Content-Type': 'application/json' },
              body: JSON.stringify({ approved: !isApproved })
            });
            if (res.ok) {
              showToast(`Review ${!isApproved ? 'approved' : 'hidden'}.`);
              await loadAllReviews();
            } else {
              showToast('Could not update review status.', 'error');
            }
          });
          actions.appendChild(toggleBtn);
        }

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'cr-remove-btn';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', async () => {
          if (!window.confirm(`Delete review by ${rev.name}?`)) return;
          if (rev._source === 'cloud') {
            const headers = await getAuthHeaders();
            const cloud = getCloud();
            if (!headers || !cloud.isConfigured) return;
            const res = await fetch(`${cloud.url}/rest/v1/reviews?id=eq.${encodeURIComponent(rev.id)}`, {
              method: 'DELETE',
              headers
            });
            if (!res.ok) {
              showToast('Failed to delete review from Supabase.', 'error');
              return;
            }
          } else {
            const remaining = readLocalReviews().filter((x) => x.id !== rev.id);
            writeLocalReviews(remaining);
          }
          showToast('Review deleted.');
          await loadAllReviews();
        });
        actions.appendChild(delBtn);

        card.appendChild(left);
        card.appendChild(actions);
        reviewsListEl.appendChild(card);
      });
    };

    const renderGalleryEditor = () => {
      if (!galleryCatSelect || !galleryItemsGrid) return;
      const cats = Object.keys(workingData.gallery || {});
      const currentCat = galleryCatSelect.value && cats.includes(galleryCatSelect.value) ? galleryCatSelect.value : cats[0];

      galleryCatSelect.innerHTML = '';
      cats.forEach((c) => {
        const opt = document.createElement('option');
        opt.value = c;
        opt.textContent = `${c} (${workingData.gallery[c].length})`;
        if (c === currentCat) opt.selected = true;
        galleryCatSelect.appendChild(opt);
      });

      const items = workingData.gallery[currentCat] || [];
      galleryItemsGrid.innerHTML = '';

      items.forEach((rawItem, idx) => {
        const item = typeof rawItem === 'string' ? { src: rawItem, title: `${currentCat} — Photo ${idx + 1}` } : { ...rawItem };
        const card = document.createElement('div');
        card.className = 'admin-photo-card';

        const img = document.createElement('img');
        img.src = item.src;
        img.alt = item.title || 'Photo';
        img.className = 'admin-photo-img';

        const titleInput = document.createElement('input');
        titleInput.type = 'text';
        titleInput.className = 'fb-input admin-photo-title-input';
        titleInput.value = item.title || '';
        titleInput.placeholder = 'Photo title';
        titleInput.addEventListener('input', () => {
          workingData.gallery[currentCat][idx] = { src: item.src, title: titleInput.value };
        });

        const srcLabel = document.createElement('div');
        srcLabel.className = 'admin-photo-src';
        srcLabel.textContent = item.src;

        const btnRow = document.createElement('div');
        btnRow.className = 'admin-photo-btns';

        const upBtn = document.createElement('button');
        upBtn.type = 'button';
        upBtn.className = 'admin-mini-btn';
        upBtn.textContent = '↑';
        upBtn.disabled = idx === 0;
        upBtn.addEventListener('click', () => {
          const arr = workingData.gallery[currentCat];
          [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
          renderGalleryEditor();
        });

        const downBtn = document.createElement('button');
        downBtn.type = 'button';
        downBtn.className = 'admin-mini-btn';
        downBtn.textContent = '↓';
        downBtn.disabled = idx === items.length - 1;
        downBtn.addEventListener('click', () => {
          const arr = workingData.gallery[currentCat];
          [arr[idx + 1], arr[idx]] = [arr[idx], arr[idx + 1]];
          renderGalleryEditor();
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'cr-remove-btn';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', () => {
          workingData.gallery[currentCat].splice(idx, 1);
          renderGalleryEditor();
          updateMetrics();
        });

        btnRow.appendChild(upBtn);
        btnRow.appendChild(downBtn);
        btnRow.appendChild(delBtn);

        card.appendChild(img);
        card.appendChild(titleInput);
        card.appendChild(srcLabel);
        card.appendChild(btnRow);
        galleryItemsGrid.appendChild(card);
      });
    };

    const renderCalcEditor = () => {
      if (!calcWorkSelect || !calcEditorEl) return;
      const key = calcWorkSelect.value || 'kitchen';
      const cfg = workingData.calculatorRates[key];
      if (!cfg) return;

      calcEditorEl.innerHTML = '';

      const grid = document.createElement('div');
      grid.className = 'feedback-form-grid';

      const makeField = (label, value, type, onChange) => {
        const wrap = document.createElement('div');
        wrap.className = 'fb-field';
        const l = document.createElement('label');
        l.className = 'fb-label';
        l.textContent = label;
        const inp = document.createElement('input');
        inp.type = type;
        inp.className = 'fb-input';
        inp.value = value;
        inp.addEventListener('input', () => onChange(inp.value));
        wrap.appendChild(l);
        wrap.appendChild(inp);
        return wrap;
      };

      grid.appendChild(makeField('Estimated Timeline', cfg.timeline, 'text', (v) => { cfg.timeline = v; }));
      grid.appendChild(makeField(`Default Qty (${cfg.unit})`, cfg.def, 'number', (v) => { cfg.def = Number(v) || cfg.def; }));

      ['material', 'labour'].forEach((mode) => {
        const modeLabel = mode === 'material' ? 'With Material' : 'Labour Only';
        ['standard', 'premium', 'luxury'].forEach((grade) => {
          const gLabel = grade.charAt(0).toUpperCase() + grade.slice(1);
          grid.appendChild(
            makeField(`${modeLabel} — ${gLabel} Min (₹)`, cfg[mode][grade][0], 'number', (v) => {
              cfg[mode][grade][0] = Number(v) || 0;
            })
          );
          grid.appendChild(
            makeField(`${modeLabel} — ${gLabel} Max (₹)`, cfg[mode][grade][1], 'number', (v) => {
              cfg[mode][grade][1] = Number(v) || 0;
            })
          );
        });
      });

      calcEditorEl.appendChild(grid);
    };

    const renderSettingsEditor = () => {
      if (setAnnouncement) setAnnouncement.value = workingData.announcement || '';
      if (setPhone) setPhone.value = workingData.phoneDisplay || '8627824315';
      if (setPhoneIntl) setPhoneIntl.value = workingData.phoneIntl || '918627824315';
      if (statProjects) statProjects.value = workingData.stats?.projects ?? 670;
      if (statTeam) statTeam.value = workingData.stats?.team ?? 35;
      if (statYears) statYears.value = workingData.stats?.years ?? 30;
      if (statRunning) statRunning.value = workingData.stats?.running ?? 16;
      if (setAiHi) setAiHi.value = workingData.aiWelcomeHi || '';
      if (setAiEn) setAiEn.value = workingData.aiWelcomeEn || '';

      if (!faqListEl) return;
      faqListEl.innerHTML = '';
      (workingData.faqs || []).forEach((faq, idx) => {
        const row = document.createElement('div');
        row.className = 'admin-faq-row';

        const qInp = document.createElement('input');
        qInp.type = 'text';
        qInp.className = 'fb-input';
        qInp.value = faq.q || '';
        qInp.placeholder = 'Question';
        qInp.addEventListener('input', () => { workingData.faqs[idx].q = qInp.value; });

        const aInp = document.createElement('textarea');
        aInp.className = 'fb-input fb-textarea';
        aInp.rows = 2;
        aInp.value = faq.a || '';
        aInp.placeholder = 'Answer';
        aInp.addEventListener('input', () => { workingData.faqs[idx].a = aInp.value; });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'cr-remove-btn';
        delBtn.textContent = 'Delete FAQ';
        delBtn.addEventListener('click', () => {
          workingData.faqs.splice(idx, 1);
          renderSettingsEditor();
        });

        row.appendChild(qInp);
        row.appendChild(aInp);
        row.appendChild(delBtn);
        faqListEl.appendChild(row);
      });
    };

    const collectSettingsInputs = () => {
      workingData.announcement = setAnnouncement?.value.trim() || workingData.announcement;
      workingData.phoneDisplay = setPhone?.value.trim() || '8627824315';
      workingData.phoneIntl = setPhoneIntl?.value.trim() || '918627824315';
      workingData.stats = {
        projects: Number(statProjects?.value) || 670,
        team: Number(statTeam?.value) || 35,
        years: Number(statYears?.value) || 30,
        running: Number(statRunning?.value) || 16
      };
      workingData.aiWelcomeHi = setAiHi?.value.trim() || workingData.aiWelcomeHi;
      workingData.aiWelcomeEn = setAiEn?.value.trim() || workingData.aiWelcomeEn;
    };

    const renderAllEditors = () => {
      renderGalleryEditor();
      renderCalcEditor();
      renderSettingsEditor();
      updateMetrics();
    };

    const showLoginScreen = () => {
      loginSection.hidden = false;
      dashboardSection.hidden = true;
      logoutBtn.hidden = true;
      const cloud = getCloud();
      setupNotice.hidden = cloud.isConfigured;
      previewWrap.hidden = cloud.isConfigured;
      updateModeBadge();
    };

    const showDashboardScreen = async () => {
      loginSection.hidden = true;
      dashboardSection.hidden = false;
      logoutBtn.hidden = false;
      updateModeBadge();

      if (userLabel) {
        userLabel.textContent = isPreviewMode
          ? 'Local Preview Mode (Changes saved in this browser only)'
          : `Signed in as ${session?.user?.email || 'Admin'}`;
      }

      try {
        const fresh = await getSync().fetchLiveSiteData();
        if (fresh) workingData = getSync().mergeSiteData(fresh);
      } catch {
        // Use cached data
      }

      renderAllEditors();
      await loadAllReviews();
    };

    const activateTab = (target) => {
      if (!target) return;
      tabBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-tab') === target));
      tabPanels.forEach((p) => p.classList.toggle('active', p.getAttribute('data-panel') === target));
    };

    // --- EVENT LISTENERS ---
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activateTab(btn.getAttribute('data-tab'));
      });
    });

    document.querySelectorAll('[data-open-tab]').forEach((cardBtn) => {
      cardBtn.addEventListener('click', () => {
        const target = cardBtn.getAttribute('data-open-tab');
        const focusId = cardBtn.getAttribute('data-focus-target');
        activateTab(target);
        document.querySelector('.admin-tabs')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        if (focusId) {
          setTimeout(() => document.getElementById(focusId)?.focus({ preventScroll: true }), 120);
        }
      });
    });

    loginForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      loginError.hidden = true;
      const cloud = getCloud();
      if (!cloud.isConfigured) {
        loginError.hidden = false;
        loginError.textContent = 'Supabase URL aur Key cloud-config.js me abhi add nahi hui hai. Setup ke liye ADMIN-SETUP.md dekhein ya niche Local Preview Mode open karein.';
        return;
      }

      const email = emailInput.value.trim();
      const password = passwordInput.value;
      loginSubmit.disabled = true;

      try {
        const res = await fetch(`${cloud.url}/auth/v1/token?grant_type=password`, {
          method: 'POST',
          headers: {
            apikey: cloud.key,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (!res.ok || !data.access_token) {
          throw new Error(data.error_description || data.msg || 'Invalid email or password.');
        }

        session = {
          access_token: data.access_token,
          refresh_token: data.refresh_token,
          expires_at: Math.floor(Date.now() / 1000) + (data.expires_in || 3600),
          user: data.user
        };
        writeSession(session);
        isPreviewMode = false;
        await showDashboardScreen();
      } catch (err) {
        loginError.hidden = false;
        loginError.textContent = err.message || 'Login failed.';
      } finally {
        loginSubmit.disabled = false;
      }
    });

    enterPreviewBtn?.addEventListener('click', async () => {
      isPreviewMode = true;
      await showDashboardScreen();
    });

    logoutBtn?.addEventListener('click', async () => {
      const cloud = getCloud();
      if (cloud.isConfigured && session?.access_token) {
        fetch(`${cloud.url}/auth/v1/logout`, {
          method: 'POST',
          headers: {
            apikey: cloud.key,
            Authorization: `Bearer ${session.access_token}`
          }
        }).catch(() => {});
      }
      session = null;
      isPreviewMode = false;
      writeSession(null);
      showLoginScreen();
    });

    galleryCatSelect?.addEventListener('change', renderGalleryEditor);
    calcWorkSelect?.addEventListener('change', renderCalcEditor);

    addPhotoBtn?.addEventListener('click', async () => {
      const cat = galleryCatSelect?.value;
      if (!cat) return;
      const file = photoFileInput?.files?.[0];
      const manualUrl = photoUrlInput?.value.trim() || '';
      const title = photoTitleInput?.value.trim() || `${cat} Work`;

      if (!file && !manualUrl) {
        showToast('Please select a photo file or paste an image path/URL.', 'error');
        return;
      }

      addPhotoBtn.disabled = true;
      try {
        let finalSrc = manualUrl;

        if (file) {
          const { blob, dataUrl } = await compressPhotoForGallery(file);
          const cloud = getCloud();
          if (cloud.isConfigured && !isPreviewMode) {
            const headers = await getAuthHeaders();
            if (!headers) throw new Error('Session expired. Login again.');
            const safeSlug = cat.toLowerCase().replace(/[^a-z0-9]+/g, '-');
            const objectPath = `${safeSlug}/${Date.now()}.jpg`;
            const uploadRes = await fetch(`${cloud.url}/storage/v1/object/${cloud.bucket}/${objectPath}`, {
              method: 'POST',
              headers: {
                ...headers,
                'Content-Type': 'image/jpeg',
                'x-upsert': 'true'
              },
              body: blob
            });
            if (!uploadRes.ok) {
              const errMsg = await uploadRes.text();
              throw new Error(errMsg || 'Photo upload to Supabase Storage failed.');
            }
            finalSrc = `${cloud.url}/storage/v1/object/public/${cloud.bucket}/${objectPath}`;
          } else {
            finalSrc = dataUrl;
          }
        }

        workingData.gallery[cat].unshift({ src: finalSrc, title });
        if (photoFileInput) photoFileInput.value = '';
        if (photoUrlInput) photoUrlInput.value = '';
        if (photoTitleInput) photoTitleInput.value = '';
        renderGalleryEditor();
        updateMetrics();
        await saveSiteDataLive();
      } catch (err) {
        showToast(err.message || 'Could not add photo.', 'error');
      } finally {
        addPhotoBtn.disabled = false;
      }
    });

    const handleSaveClick = async () => {
      collectSettingsInputs();
      try {
        await saveSiteDataLive();
      } catch (err) {
        showToast(err.message || 'Save failed.', 'error');
      }
    };

    saveAllBtn?.addEventListener('click', handleSaveClick);
    saveGalleryBtn?.addEventListener('click', handleSaveClick);
    saveCalcBtn?.addEventListener('click', handleSaveClick);
    saveSettingsBtn?.addEventListener('click', handleSaveClick);

    addFaqBtn?.addEventListener('click', () => {
      workingData.faqs.push({ q: 'New Question', a: 'Write answer here...' });
      renderSettingsEditor();
    });

    refreshBtn?.addEventListener('click', async () => {
      try {
        const fresh = await getSync().fetchLiveSiteData();
        if (fresh) {
          workingData = getSync().mergeSiteData(fresh);
          renderAllEditors();
        }
        await loadAllReviews();
        showToast('Reloaded latest data from cloud.');
      } catch {
        showToast('Could not reload from cloud.', 'error');
      }
    });

    reloadReviewsBtn?.addEventListener('click', loadAllReviews);

    copyFeedbackLinkBtn?.addEventListener('click', async () => {
      const url = new URL('feedback.html', window.location.href).href;
      try {
        await navigator.clipboard.writeText(url);
        showToast('Feedback link copied! Send it on WhatsApp to your client.');
      } catch {
        window.prompt('Copy feedback link:', url);
      }
    });

    // Boot
    const cloud = getCloud();
    if (cloud.isConfigured && session) {
      const headers = await getAuthHeaders();
      if (headers) {
        await showDashboardScreen();
        return;
      }
    }
    showLoginScreen();
  });
})();
