(() => {
  'use strict';

  const GALLERY_KEY = 'cleana_gallery_v1';
  const SESSION_KEY = 'cleana_session_v1';
  const FALLBACK_AFTER = 'assets/hero-cleanup.jpg';
  const FALLBACK_BEFORE = 'assets/before-river.jpg';

  const DEFAULT_ITEMS = [
    {
      id: 'gal-river',
      title: 'Greenbelt Riverfront Trail',
      category: 'Rivers',
      location: 'West Bend Trailhead, Greenbelt',
      date: 'Completed Dec 28, 2026',
      kg: 109,
      bags: 38,
      volunteers: 34,
      beforeImg: 'assets/before-river.jpg',
      afterImg: 'assets/campaign-river.jpg',
      description:
        'Cleared wind-blown plastic bottles, cans, and snack wrappers from a 1.4 km grassy embankment. Sorted materials went straight to municipal recycling.',
    },
    {
      id: 'gal-beach',
      title: 'Marina Shore North Pier',
      category: 'Beaches',
      location: 'North Pier Entrance, Marina Shore',
      date: 'Completed Dec 22, 2026',
      kg: 84,
      bags: 32,
      volunteers: 26,
      beforeImg: 'assets/before-beach.jpg',
      afterImg: 'assets/campaign-beach.jpg',
      description:
        'Early-morning coastal team removed washed-up plastic bottles, nylon fishing rope, and takeaway cups across the tide line before peak beach hours.',
    },
    {
      id: 'gal-park',
      title: 'Maplewood Park Central Lawn',
      category: 'Parks',
      location: 'East Gate Pavilion, Maplewood',
      date: 'Completed Dec 14, 2026',
      kg: 71,
      bags: 26,
      volunteers: 24,
      beforeImg: 'assets/before-park.jpg',
      afterImg: 'assets/hero-cleanup.jpg',
      description:
        'Neighborhood families transformed the littered weekend picnic lawn into a spotless green park and restocked three color-coded waste stations.',
    },
    {
      id: 'gal-street',
      title: 'Oakwood Promenade & Trail',
      category: 'Streets',
      location: 'Clocktower Plaza, Oakwood',
      date: 'Completed Dec 7, 2026',
      kg: 62,
      bags: 21,
      volunteers: 19,
      beforeImg: 'assets/before-river.jpg',
      afterImg: 'assets/hero-cleanup.jpg',
      description:
        'Volunteers teamed up with local shopkeepers to refresh footpaths, tree beds, and roadside drains around the market plaza in under two hours.',
    },
  ];

  const loadJSON = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  };
  const saveJSON = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota issues
    }
  };

  let items = loadJSON(GALLERY_KEY, DEFAULT_ITEMS);
  if (!Array.isArray(items) || items.length === 0) items = [...DEFAULT_ITEMS];

  let activeFilter = 'all';
  let viewMode = 'slider';

  // DOM References
  const gridEl = document.getElementById('gal-grid');
  const emptyEl = document.getElementById('gal-empty');
  const gcCount = document.getElementById('gc-count');
  const gcKg = document.getElementById('gc-kg');
  const gcVols = document.getElementById('gc-vols');
  const filterBtns = document.querySelectorAll('[data-g-filter]');
  const modeBtns = document.querySelectorAll('[data-mode]');
  const toastRegion = document.getElementById('toast-region');

  // Lightbox
  const lightbox = document.getElementById('lightbox-modal');
  const lbClose = document.getElementById('lb-close');
  const lbSlider = document.getElementById('lb-slider');
  const lbRange = document.getElementById('lb-range');
  const lbBefore = document.getElementById('lb-before');
  const lbAfter = document.getElementById('lb-after');

  // Upload modal
  const uploadModal = document.getElementById('upload-modal');
  const openUploadBtn = document.getElementById('open-upload-btn');
  const upClose = document.getElementById('up-close');
  const upCancel = document.getElementById('up-cancel');
  const uploadForm = document.getElementById('upload-form');
  const upError = document.getElementById('up-error');

  // Session sync
  const session = loadJSON(SESSION_KEY, null);
  const authLink = document.getElementById('gal-auth-link');
  if (session && session.username && authLink) {
    authLink.textContent = session.username;
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span class="toast-dot" aria-hidden="true"></span><span></span>`;
    toast.querySelector('span:last-child').textContent = message;
    toastRegion.appendChild(toast);
    setTimeout(() => {
      toast.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      setTimeout(() => toast.remove(), 260);
    }, 3000);
  }

  function updateSummary() {
    const totalKg = items.reduce((s, i) => s + Number(i.kg || 0), 0);
    const totalVols = items.reduce((s, i) => s + Number(i.volunteers || 0), 0);
    gcCount.textContent = String(items.length);
    gcKg.textContent = `${totalKg} kg`;
    gcVols.textContent = String(totalVols);
  }

  function renderGallery() {
    const filtered = items.filter((i) => activeFilter === 'all' || i.category === activeFilter);
    if (filtered.length === 0) {
      gridEl.innerHTML = '';
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;
    gridEl.innerHTML = filtered
      .map((item) => {
        const mediaHTML =
          viewMode === 'side'
            ? `
              <div class="ba-side-grid">
                <div class="ba-side-pane">
                  <img src="${escapeHTML(item.beforeImg)}" alt="Before cleanup: ${escapeHTML(item.title)}" onerror="this.onerror=null;this.classList.add('ba-before-filter');this.src='${escapeHTML(item.afterImg)}';" />
                  <span class="ba-tag ba-tag-before">Before</span>
                </div>
                <div class="ba-side-pane">
                  <img src="${escapeHTML(item.afterImg)}" alt="After cleanup: ${escapeHTML(item.title)}" onerror="this.onerror=null;this.src='${FALLBACK_AFTER}';" />
                  <span class="ba-tag ba-tag-after">After</span>
                </div>
              </div>
            `
            : `
              <div class="ba-slider" style="--pos: 50%;" data-slider-id="${escapeHTML(item.id)}">
                <img class="ba-img ba-after" src="${escapeHTML(item.afterImg)}" alt="After cleanup: ${escapeHTML(item.title)}" onerror="this.onerror=null;this.src='${FALLBACK_AFTER}';" />
                <div class="ba-before-clip">
                  <img class="ba-img ba-before" src="${escapeHTML(item.beforeImg)}" alt="Before cleanup: ${escapeHTML(item.title)}" onerror="this.onerror=null;this.classList.add('ba-before-filter');this.src='${escapeHTML(item.afterImg)}';" />
                </div>
                <span class="ba-tag ba-tag-before">Before</span>
                <span class="ba-tag ba-tag-after">After</span>
                <div class="ba-divider" aria-hidden="true">
                  <span class="ba-handle">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m10 17-5-5 5-5"/><path d="m14 7 5 5-5 5"/></svg>
                  </span>
                </div>
                <input class="ba-range" type="range" min="0" max="100" value="50" data-ba-range aria-label="Compare before and after for ${escapeHTML(item.title)}" />
              </div>
            `;

        return `
          <article class="gal-card">
            ${mediaHTML}
            <div class="gal-card-body">
              <div class="gal-meta-top">
                <span class="badge badge-soft">${escapeHTML(item.category)}</span>
                <span class="gal-date">${escapeHTML(item.date)}</span>
              </div>
              <h2>${escapeHTML(item.title)}</h2>
              <div class="gal-loc">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                <span>${escapeHTML(item.location)}</span>
              </div>
              <p class="gal-desc">${escapeHTML(item.description)}</p>
              <div class="gal-stats-row">
                <div class="gal-stat-pills">
                  <span>${Number(item.kg)} kg cleared</span>
                  <span>${Number(item.bags || 18)} bags</span>
                  <span>${Number(item.volunteers)} volunteers</span>
                </div>
                <button type="button" class="btn btn-outline btn-sm" data-open-lb="${escapeHTML(item.id)}">Full view</button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  // Interactive divider drag via range input
  gridEl.addEventListener('input', (e) => {
    const range = e.target.closest('[data-ba-range]');
    if (!range) return;
    const slider = range.closest('.ba-slider');
    if (slider) slider.style.setProperty('--pos', `${range.value}%`);
  });

  lbRange.addEventListener('input', () => {
    lbSlider.style.setProperty('--pos', `${lbRange.value}%`);
  });

  // Lightbox open / close
  gridEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-open-lb]');
    if (!btn) return;
    const item = items.find((i) => i.id === btn.dataset.openLb);
    if (!item) return;

    document.getElementById('lb-category').textContent = item.category;
    document.getElementById('lb-title').textContent = item.title;
    document.getElementById('lb-desc').textContent = item.description;
    document.getElementById('lb-meta').innerHTML = `
      <span>${escapeHTML(item.date)}</span>
      <span>${escapeHTML(item.location)}</span>
      <span>${Number(item.kg)} kg cleared</span>
      <span>${Number(item.volunteers)} volunteers</span>
    `;
    lbBefore.classList.remove('ba-before-filter');
    lbBefore.onerror = () => {
      lbBefore.onerror = null;
      lbBefore.classList.add('ba-before-filter');
      lbBefore.src = item.afterImg || FALLBACK_AFTER;
    };
    lbAfter.onerror = () => {
      lbAfter.onerror = null;
      lbAfter.src = FALLBACK_AFTER;
    };
    lbBefore.src = item.beforeImg;
    lbAfter.src = item.afterImg;
    lbRange.value = '50';
    lbSlider.style.setProperty('--pos', '50%');

    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
  });

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }
  lbClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // Upload modal
  function openUpload() {
    uploadForm.reset();
    upError.hidden = true;
    uploadModal.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => document.getElementById('up-title').focus(), 40);
  }
  function closeUpload() {
    uploadModal.hidden = true;
    document.body.style.overflow = '';
  }
  openUploadBtn.addEventListener('click', openUpload);
  upClose.addEventListener('click', closeUpload);
  upCancel.addEventListener('click', closeUpload);
  uploadModal.addEventListener('click', (e) => {
    if (e.target === uploadModal) closeUpload();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      closeUpload();
    }
  });

  const readFileAsDataURL = (file) =>
    new Promise((resolve) => {
      if (!file) {
        resolve('');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    });

  uploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    upError.hidden = true;

    const title = document.getElementById('up-title').value.trim();
    const category = document.getElementById('up-category').value;
    const location = document.getElementById('up-location').value.trim();
    const kg = Number(document.getElementById('up-kg').value);
    const volunteers = Number(document.getElementById('up-vols').value);
    const description =
      document.getElementById('up-note').value.trim() ||
      'Completed community cleanup drive restoring a shared neighborhood space.';

    if (title.length < 3 || location.length < 3 || kg < 1 || volunteers < 1) {
      upError.textContent = 'Please fill in the campaign name, location, weight, and volunteer count.';
      upError.hidden = false;
      return;
    }

    const beforeFile = document.getElementById('up-before').files[0];
    const afterFile = document.getElementById('up-after').files[0];
    const beforeData = await readFileAsDataURL(beforeFile);
    const afterData = await readFileAsDataURL(afterFile);

    const newItem = {
      id: `gal-${Date.now()}`,
      title,
      category,
      location,
      date: `Completed ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`,
      kg: Math.round(kg),
      bags: Math.max(1, Math.round(kg / 2.8)),
      volunteers: Math.round(volunteers),
      beforeImg: beforeData || FALLBACK_BEFORE,
      afterImg: afterData || FALLBACK_AFTER,
      description,
    };

    items.unshift(newItem);
    // Avoid exceeding localStorage quota with very large inline data URLs
    if (!beforeData && !afterData) {
      saveJSON(GALLERY_KEY, items);
    }

    closeUpload();
    updateSummary();
    renderGallery();
    showToast(`Added "${title}" to the before & after gallery!`);
  });

  // Filters & view mode
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.gFilter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderGallery();
    });
  });

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      viewMode = btn.dataset.mode;
      modeBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderGallery();
    });
  });

  updateSummary();
  renderGallery();
})();
