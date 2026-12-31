(() => {
  'use strict';

  const CAMPAIGNS_KEY = 'cleana_campaigns_v1';
  const JOINED_KEY = 'cleana_joined_ids_v1';
  const SESSION_KEY = 'cleana_session_v1';
  const FALLBACK_IMAGE = 'assets/hero-cleanup.jpg';

  const CATEGORY_IMAGES = {
    Parks: 'assets/campaign-park.jpg',
    Beaches: 'assets/campaign-beach.jpg',
    Rivers: 'assets/campaign-river.jpg',
    Streets: 'assets/hero-cleanup.jpg',
  };

  const DEFAULT_CAMPAIGNS = [
    {
      id: 'camp-riverfront',
      title: 'Greenbelt Riverfront Drive',
      category: 'Rivers',
      dateLabel: 'Jan 2, 2027 · 7:30 AM',
      dateISO: '2027-01-02',
      location: 'West Bend Trailhead, Greenbelt',
      organizer: 'Greenbelt Collective',
      joined: 34,
      goal: 40,
      targetBags: 55,
      image: 'assets/campaign-river.jpg',
      description: 'Two-hour morning sweep along the riverfront path and footbridge with direct recycling pickup.',
    },
    {
      id: 'camp-beach',
      title: 'Marina Shore Dawn Cleanup',
      category: 'Beaches',
      dateLabel: 'Jan 3, 2027 · 6:45 AM',
      dateISO: '2027-01-03',
      location: 'North Pier Entrance, Marina Shore',
      organizer: 'Coastal Care Circle',
      joined: 26,
      goal: 45,
      targetBags: 70,
      image: 'assets/campaign-beach.jpg',
      description: 'Clear single-use plastics and fishing debris along a 2 km sandy shoreline stretch.',
    },
    {
      id: 'camp-park',
      title: 'Maplewood Park Restoration',
      category: 'Parks',
      dateLabel: 'Jan 9, 2027 · 8:00 AM',
      dateISO: '2027-01-09',
      location: 'East Gate Pavilion, Maplewood',
      organizer: 'Maplewood Trust',
      joined: 19,
      goal: 30,
      targetBags: 35,
      image: 'assets/campaign-park.jpg',
      description: 'Family-friendly park cleanup paired with waste-station restocking and sapling bed mulching.',
    },
    {
      id: 'camp-street',
      title: 'Oakwood Market Lane Sweep',
      category: 'Streets',
      dateLabel: 'Jan 16, 2027 · 7:30 AM',
      dateISO: '2027-01-16',
      location: 'Clocktower Plaza, Oakwood',
      organizer: 'Civic Spark Crew',
      joined: 14,
      goal: 25,
      targetBags: 30,
      image: 'assets/hero-cleanup.jpg',
      description: 'Refresh storm drains, footpaths, and bus bays around Oakwood Market with local shopkeepers.',
    },
    {
      id: 'camp-creek',
      title: 'Willow Creek Bank Clear-Up',
      category: 'Rivers',
      dateLabel: 'Jan 23, 2027 · 8:00 AM',
      dateISO: '2027-01-23',
      location: 'Stone Bridge Lawn, Northside',
      organizer: 'Friends of Willow Creek',
      joined: 22,
      goal: 35,
      targetBags: 48,
      image: 'assets/campaign-river.jpg',
      description: 'Clearing wrappers and glass bottles from shaded creek embankments before weekend foot traffic.',
    },
    {
      id: 'camp-meadow',
      title: 'Banyan Grove Family Cleanup',
      category: 'Parks',
      dateLabel: 'Jan 30, 2027 · 8:30 AM',
      dateISO: '2027-01-30',
      location: 'Main Lawn Amphitheatre, Banyan Grove',
      organizer: 'Green Roots Youth',
      joined: 11,
      goal: 24,
      targetBags: 28,
      image: 'assets/campaign-park.jpg',
      description: 'Light weekend drive welcoming students and families to practice recycling and waste sorting.',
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

  let campaigns = loadJSON(CAMPAIGNS_KEY, DEFAULT_CAMPAIGNS);
  if (!Array.isArray(campaigns) || campaigns.length === 0) campaigns = [...DEFAULT_CAMPAIGNS];
  campaigns = campaigns.map((c, idx) => ({
    ...c,
    dateISO: c.dateISO && /^\d{4}-\d{2}-\d{2}$/.test(c.dateISO) ? c.dateISO : `2027-01-${String(Math.min(28, 2 + idx * 5)).padStart(2, '0')}`,
  }));

  let joinedIds = new Set(loadJSON(JOINED_KEY, []));
  let activeCat = '';

  // DOM References
  const form = document.getElementById('srch-form');
  const nameInput = document.getElementById('srch-name');
  const dateInput = document.getElementById('srch-date');
  const locInput = document.getElementById('srch-location');
  const locSuggestions = document.getElementById('location-suggestions');
  const sortSelect = document.getElementById('srch-sort');
  const clearBtn = document.getElementById('srch-clear-btn');
  const emptyResetBtn = document.getElementById('srch-empty-reset');

  const countTitle = document.getElementById('srch-count-title');
  const activeTagsEl = document.getElementById('active-tags');
  const gridEl = document.getElementById('srch-grid');
  const emptyEl = document.getElementById('srch-empty');
  const toastRegion = document.getElementById('toast-region');
  const quickCatBtns = document.querySelectorAll('[data-quick-cat]');
  const quickLocBtns = document.querySelectorAll('[data-quick-loc]');

  // Sync auth link
  const session = loadJSON(SESSION_KEY, null);
  const authLink = document.getElementById('srch-auth-link');
  if (session && session.username && authLink) {
    authLink.textContent = session.username;
  }

  // Populate location autocomplete suggestions
  const uniqueLocs = Array.from(new Set(campaigns.map((c) => c.location).filter(Boolean)));
  locSuggestions.innerHTML = uniqueLocs.map((l) => `<option value="${l.replace(/"/g, '&quot;')}"></option>`).join('');

  // Prefill from URL query params if present
  const params = new URLSearchParams(window.location.search);
  if (params.get('name')) nameInput.value = params.get('name');
  if (params.get('date')) dateInput.value = params.get('date');
  if (params.get('location')) locInput.value = params.get('location');

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function highlightMatch(text, query) {
    const safeText = escapeHTML(text);
    const q = query.trim();
    if (!q) return safeText;
    const regex = new RegExp(`(${escapeRegex(q)})`, 'gi');
    return safeText.replace(regex, '<mark>$1</mark>');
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

  function renderActiveTags(nameQ, dateQ, locQ) {
    const tags = [];
    if (nameQ) tags.push({ key: 'name', label: `Name: "${nameQ}"` });
    if (dateQ) tags.push({ key: 'date', label: `Date: ${dateQ}` });
    if (locQ) tags.push({ key: 'loc', label: `Location: "${locQ}"` });
    if (activeCat) tags.push({ key: 'cat', label: `Category: ${activeCat}` });

    activeTagsEl.innerHTML = tags
      .map(
        (t) => `
        <span class="active-tag">
          ${escapeHTML(t.label)}
          <button type="button" data-remove-tag="${t.key}" aria-label="Remove ${escapeHTML(t.label)}">×</button>
        </span>
      `
      )
      .join('');

    quickCatBtns.forEach((b) => b.classList.toggle('active', b.dataset.quickCat === activeCat));
    quickLocBtns.forEach((b) => b.classList.toggle('active', b.dataset.quickLoc.toLowerCase() === locQ.toLowerCase()));
  }

  function runSearch() {
    const nameQ = nameInput.value.trim();
    const dateQ = dateInput.value.trim();
    const locQ = locInput.value.trim();
    const sortMode = sortSelect.value;

    const nameLower = nameQ.toLowerCase();
    const locLower = locQ.toLowerCase();

    let results = campaigns.filter((c) => {
      const nameMatch =
        !nameLower ||
        c.title.toLowerCase().includes(nameLower) ||
        (c.description || '').toLowerCase().includes(nameLower) ||
        (c.organizer || '').toLowerCase().includes(nameLower);
      const dateMatch = !dateQ || c.dateISO === dateQ;
      const locMatch = !locLower || c.location.toLowerCase().includes(locLower);
      const catMatch = !activeCat || c.category === activeCat;
      return nameMatch && dateMatch && locMatch && catMatch;
    });

    if (sortMode === 'popular') {
      results = [...results].sort((a, b) => b.joined - a.joined);
    } else if (sortMode === 'spots') {
      results = [...results].sort((a, b) => (b.goal - b.joined) - (a.goal - a.joined));
    } else if (sortMode === 'name') {
      results = [...results].sort((a, b) => a.title.localeCompare(b.title));
    } else {
      results = [...results].sort((a, b) => a.dateISO.localeCompare(b.dateISO));
    }

    renderActiveTags(nameQ, dateQ, locQ);
    countTitle.textContent =
      results.length === 1 ? 'Showing 1 campaign' : `Showing ${results.length} campaigns`;

    if (results.length === 0) {
      gridEl.innerHTML = '';
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;
    gridEl.innerHTML = results
      .map((c) => {
        const isJoined = joinedIds.has(c.id);
        const pct = Math.min(100, Math.round((c.joined / c.goal) * 100));
        const left = Math.max(0, c.goal - c.joined);
        const imgSrc = c.image || CATEGORY_IMAGES[c.category] || FALLBACK_IMAGE;
        return `
          <article class="srch-card">
            <div class="card-media">
              <img src="${escapeHTML(imgSrc)}" alt="${escapeHTML(c.title)}" loading="lazy" onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}';" />
              <div class="card-media-badges">
                <span class="badge badge-white">${escapeHTML(c.category)}</span>
                <span class="badge badge-soft">${left === 0 ? 'Full' : `${left} left`}</span>
              </div>
            </div>
            <div class="card-body">
              <span class="card-date">${escapeHTML(c.dateLabel || c.dateISO)}</span>
              <a class="card-title-btn" href="campaign-details.html?id=${encodeURIComponent(c.id)}">${highlightMatch(c.title, nameQ)}</a>
              <div class="card-location">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                <span>${highlightMatch(c.location, locQ)}</span>
              </div>
              <p class="srch-card-desc">${highlightMatch(c.description || 'Community cleanup open to local volunteers.', nameQ)}</p>
              <div class="card-progress-meta">
                <span><strong>${c.joined} / ${c.goal}</strong> joined</span>
                <span class="spots-pill">${pct}% full</span>
              </div>
              <div class="progress-track">
                <span class="progress-fill" style="width: ${pct}%;"></span>
              </div>
              <div class="card-actions">
                <button class="btn btn-sm ${isJoined ? 'btn-joined' : 'btn-primary'}" type="button" data-join="${escapeHTML(c.id)}" ${!isJoined && left === 0 ? 'disabled' : ''}>
                  ${isJoined ? 'Joined ✓' : left === 0 ? 'Full' : 'Participate'}
                </button>
                <a class="btn btn-outline btn-sm" href="campaign-details.html?id=${encodeURIComponent(c.id)}">Details</a>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function clearAll() {
    nameInput.value = '';
    dateInput.value = '';
    locInput.value = '';
    activeCat = '';
    sortSelect.value = 'soonest';
    runSearch();
  }

  // Events
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    runSearch();
  });
  [nameInput, dateInput, locInput].forEach((el) => {
    el.addEventListener('input', runSearch);
    el.addEventListener('change', runSearch);
  });
  sortSelect.addEventListener('change', runSearch);
  clearBtn.addEventListener('click', clearAll);
  emptyResetBtn.addEventListener('click', clearAll);

  quickCatBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCat = activeCat === btn.dataset.quickCat ? '' : btn.dataset.quickCat;
      runSearch();
    });
  });

  quickLocBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.quickLoc;
      locInput.value = locInput.value.trim().toLowerCase() === target.toLowerCase() ? '' : target;
      runSearch();
    });
  });

  activeTagsEl.addEventListener('click', (e) => {
    const rm = e.target.closest('[data-remove-tag]');
    if (!rm) return;
    const key = rm.dataset.removeTag;
    if (key === 'name') nameInput.value = '';
    if (key === 'date') dateInput.value = '';
    if (key === 'loc') locInput.value = '';
    if (key === 'cat') activeCat = '';
    runSearch();
  });

  gridEl.addEventListener('click', (e) => {
    const joinBtn = e.target.closest('[data-join]');
    if (!joinBtn) return;
    const camp = campaigns.find((c) => c.id === joinBtn.dataset.join);
    if (!camp) return;
    if (joinedIds.has(camp.id)) {
      joinedIds.delete(camp.id);
      camp.joined = Math.max(0, camp.joined - 1);
      showToast(`Cancelled RSVP for ${camp.title}.`);
    } else if (camp.joined < camp.goal) {
      joinedIds.add(camp.id);
      camp.joined += 1;
      showToast(`Spot reserved for ${camp.title}!`);
    }
    saveJSON(CAMPAIGNS_KEY, campaigns);
    saveJSON(JOINED_KEY, Array.from(joinedIds));
    runSearch();
  });

  runSearch();
})();
