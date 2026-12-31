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
      dateLabel: 'This Saturday · 7:30 AM',
      dateISO: '2027-01-02',
      location: 'West Bend Trailhead, Greenbelt',
      organizer: 'Greenbelt Collective',
      joined: 34,
      goal: 40,
      targetBags: 55,
      image: 'assets/campaign-river.jpg',
      description:
        'A two-hour morning sweep along the grassy riverfront path and footbridge. Recyclables will be sorted into plastic, glass, and compostable streams for direct municipal pickup at 10:00 AM.',
    },
    {
      id: 'camp-beach',
      title: 'Marina Shore Dawn Cleanup',
      category: 'Beaches',
      dateLabel: 'This Sunday · 6:45 AM',
      dateISO: '2027-01-03',
      location: 'North Pier Entrance, Marina Shore',
      organizer: 'Coastal Care Circle',
      joined: 26,
      goal: 45,
      targetBags: 70,
      image: 'assets/campaign-beach.jpg',
      description:
        'Help protect coastal marine life by clearing single-use plastics and fishing debris along a 2 km shoreline stretch. Gloves, mesh collection sacks, and chilled refill water are provided at check-in.',
    },
    {
      id: 'camp-park',
      title: 'Maplewood Park Restoration',
      category: 'Parks',
      dateLabel: 'Next Saturday · 8:00 AM',
      dateISO: '2027-01-09',
      location: 'East Gate Pavilion, Maplewood',
      organizer: 'Maplewood Trust',
      joined: 19,
      goal: 30,
      targetBags: 35,
      image: 'assets/campaign-park.jpg',
      description:
        'Neighborhood cleanup paired with waste-station restocking and sapling bed mulching. Families and first-time volunteers are warmly welcome—tools scaled for all ages.',
    },
    {
      id: 'camp-street',
      title: 'Oakwood Market Lane Sweep',
      category: 'Streets',
      dateLabel: 'Jan 16 · 7:30 AM',
      dateISO: '2027-01-16',
      location: 'Clocktower Plaza, Oakwood',
      organizer: 'Civic Spark Crew',
      joined: 14,
      goal: 25,
      targetBags: 30,
      image: 'assets/hero-cleanup.jpg',
      description:
        'Coordinate with local shopkeepers to refresh storm drains, footpaths, and bus bays around Oakwood Market. Coffee and pastries are hosted by corner cafés after the final bag tally.',
    },
    {
      id: 'camp-creek',
      title: 'Willow Creek Bank Clear-Up',
      category: 'Rivers',
      dateLabel: 'Jan 23 · 8:00 AM',
      dateISO: '2027-01-23',
      location: 'Stone Bridge Lawn, Northside',
      organizer: 'Friends of Willow Creek',
      joined: 22,
      goal: 35,
      targetBags: 48,
      image: 'assets/campaign-river.jpg',
      description:
        'Clearing wind-blown wrappers and glass bottles from the shaded creek embankments before peak weekend foot traffic. Rubber boots recommended for Zone B.',
    },
    {
      id: 'camp-meadow',
      title: 'Banyan Grove Family Cleanup',
      category: 'Parks',
      dateLabel: 'Jan 30 · 8:30 AM',
      dateISO: '2027-01-30',
      location: 'Main Lawn Amphitheatre, Banyan Grove',
      organizer: 'Green Roots Youth',
      joined: 11,
      goal: 24,
      targetBags: 28,
      image: 'assets/campaign-park.jpg',
      description:
        'A light, welcoming weekend session designed for students and neighborhood families to learn waste sorting while keeping the grove spotless.',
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

  let joinedIds = new Set(loadJSON(JOINED_KEY, []));
  let activeFilter = 'all';
  let sortMode = 'soonest';
  let searchQuery = '';
  let viewMode = 'list';
  let activeDetailId = null;

  // DOM References
  const collectionEl = document.getElementById('camp-collection');
  const emptyEl = document.getElementById('list-empty');
  const searchInput = document.getElementById('list-search');
  const sortSelect = document.getElementById('list-sort');
  const resetBtn = document.getElementById('list-reset-btn');
  const filterBtns = document.querySelectorAll('.pill[data-filter]');
  const viewBtns = document.querySelectorAll('.view-btn[data-view]');
  const toastRegion = document.getElementById('toast-region');

  const chipTotal = document.getElementById('chip-total');
  const chipJoined = document.getElementById('chip-joined');
  const chipSpots = document.getElementById('chip-spots');

  // Detail modal
  const detailModal = document.getElementById('list-detail-modal');
  const ldClose = document.getElementById('ld-close');
  const ldParticipateBtn = document.getElementById('ld-participate-btn');

  // Sync signed-in user in navbar
  const session = loadJSON(SESSION_KEY, null);
  const authLink = document.getElementById('list-auth-link');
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
    }, 3200);
  }

  function updateSummaryChips() {
    const totalOpen = campaigns.reduce((sum, c) => sum + Math.max(0, c.goal - c.joined), 0);
    chipTotal.textContent = String(campaigns.length);
    chipJoined.textContent = String(joinedIds.size);
    chipSpots.textContent = String(totalOpen);
  }

  function toggleParticipation(id) {
    const camp = campaigns.find((c) => c.id === id);
    if (!camp) return;

    if (joinedIds.has(id)) {
      joinedIds.delete(id);
      camp.joined = Math.max(0, camp.joined - 1);
      showToast(`Cancelled participation for ${camp.title}.`);
    } else {
      if (camp.joined >= camp.goal) {
        showToast(`${camp.title} is full — try joining another open drive.`);
        return;
      }
      joinedIds.add(id);
      camp.joined += 1;
      showToast(`You're participating in ${camp.title}!`);
    }

    saveJSON(CAMPAIGNS_KEY, campaigns);
    saveJSON(JOINED_KEY, Array.from(joinedIds));
    updateSummaryChips();
    renderCampaigns();
    if (activeDetailId === id && !detailModal.hidden) {
      populateModal(camp);
    }
  }

  function populateModal(c) {
    const isJoined = joinedIds.has(c.id);
    const pct = Math.min(100, Math.round((c.joined / c.goal) * 100));
    const left = Math.max(0, c.goal - c.joined);

    document.getElementById('ld-category').textContent = c.category;
    document.getElementById('ld-title').textContent = c.title;
    const img = document.getElementById('ld-image');
    img.onerror = () => {
      img.onerror = null;
      img.src = FALLBACK_IMAGE;
    };
    img.src = c.image || CATEGORY_IMAGES[c.category] || FALLBACK_IMAGE;
    img.alt = c.title;
    document.getElementById('ld-desc').textContent = c.description || 'Community cleanup drive open to all local volunteers.';
    document.getElementById('ld-date').textContent = c.dateLabel || 'Upcoming';
    document.getElementById('ld-location').textContent = c.location;
    document.getElementById('ld-organizer').textContent = c.organizer || 'Cleana Organizer';
    document.getElementById('ld-bags').textContent = `${c.targetBags || 40} waste bags`;
    document.getElementById('ld-vol-label').textContent = `${c.joined} / ${c.goal} volunteers participating`;
    document.getElementById('ld-spots-label').textContent = left === 0 ? 'Full' : `${left} spot${left === 1 ? '' : 's'} left`;
    document.getElementById('ld-progress-fill').style.width = `${pct}%`;

    ldParticipateBtn.textContent = isJoined ? 'Participating ✓ (Cancel)' : left === 0 ? 'Full' : 'Participate';
    ldParticipateBtn.className = `btn ${isJoined ? 'btn-joined' : 'btn-primary'}`;
    ldParticipateBtn.disabled = !isJoined && left === 0;
  }

  function openModal(c) {
    activeDetailId = c.id;
    populateModal(c);
    detailModal.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    detailModal.hidden = true;
    document.body.style.overflow = '';
    activeDetailId = null;
  }

  function getFilteredSorted() {
    const q = searchQuery.trim().toLowerCase();
    let list = campaigns.filter((c) => {
      const catOk =
        activeFilter === 'all' ||
        (activeFilter === 'joined' && joinedIds.has(c.id)) ||
        c.category === activeFilter;
      const searchOk =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        (c.description || '').toLowerCase().includes(q) ||
        (c.organizer || '').toLowerCase().includes(q);
      return catOk && searchOk;
    });

    if (sortMode === 'popular') {
      list = [...list].sort((a, b) => b.joined - a.joined);
    } else if (sortMode === 'spots') {
      list = [...list].sort((a, b) => (b.goal - b.joined) - (a.goal - a.joined));
    }
    return list;
  }

  function renderCampaigns() {
    const list = getFilteredSorted();
    collectionEl.className = `camp-collection mode-${viewMode}`;

    if (list.length === 0) {
      collectionEl.innerHTML = '';
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;
    collectionEl.innerHTML = list
      .map((c) => {
        const isJoined = joinedIds.has(c.id);
        const pct = Math.min(100, Math.round((c.joined / c.goal) * 100));
        const left = Math.max(0, c.goal - c.joined);
        const statusCls = left === 0 ? 'st-full' : left <= 8 ? 'st-fast' : 'st-open';
        const statusTxt = left === 0 ? 'Full' : left <= 8 ? `${left} spots left` : 'Open';
        const imgSrc = c.image || CATEGORY_IMAGES[c.category] || FALLBACK_IMAGE;

        return `
          <article class="camp-item">
            <div class="camp-item-media">
              <img src="${escapeHTML(imgSrc)}" alt="${escapeHTML(c.title)}" loading="lazy" onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}';" />
              <div class="camp-media-overlay">
                <span class="badge badge-white">${escapeHTML(c.category)}</span>
                <span class="badge ${statusCls}">${statusTxt}</span>
              </div>
            </div>

            <div class="camp-item-body">
              <div class="camp-top-meta">
                <span class="camp-date">${escapeHTML(c.dateLabel || 'Upcoming')}</span>
                <span class="camp-sep" aria-hidden="true">•</span>
                <span class="camp-org">Hosted by ${escapeHTML(c.organizer || 'Cleana Organizer')}</span>
              </div>

              <a class="camp-title-btn" href="campaign-details.html?id=${encodeURIComponent(c.id)}">${escapeHTML(c.title)}</a>

              <p class="camp-desc">${escapeHTML(c.description || 'Join neighbors to clear litter, sort recyclables, and keep this public space welcoming for everyone.')}</p>

              <div class="camp-location-line">
                <span class="camp-loc-chip">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                  ${escapeHTML(c.location)}
                </span>
                <span class="camp-loc-chip">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                  Goal: ${c.targetBags || 40} bags
                </span>
              </div>

              <div class="camp-footer">
                <div class="camp-progress-block">
                  <div class="camp-progress-text">
                    <span><strong>${c.joined} / ${c.goal}</strong> participating</span>
                    <span>${pct}%</span>
                  </div>
                  <div class="progress-track" role="progressbar" aria-valuenow="${c.joined}" aria-valuemin="0" aria-valuemax="${c.goal}">
                    <span class="progress-fill" style="width: ${pct}%;"></span>
                  </div>
                </div>

                <div class="camp-actions">
                  <button class="btn btn-sm ${isJoined ? 'btn-joined' : 'btn-primary'}" type="button" data-participate="${escapeHTML(c.id)}" ${!isJoined && left === 0 ? 'disabled' : ''}>
                    ${isJoined ? 'Participating ✓' : left === 0 ? 'Full' : 'Participate'}
                  </button>
                  <a class="btn btn-outline btn-sm" href="campaign-details.html?id=${encodeURIComponent(c.id)}">Details</a>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  // Events
  collectionEl.addEventListener('click', (e) => {
    const pBtn = e.target.closest('[data-participate]');
    if (pBtn) {
      toggleParticipation(pBtn.dataset.participate);
      return;
    }
    const dBtn = e.target.closest('[data-detail]');
    if (dBtn) {
      const camp = campaigns.find((c) => c.id === dBtn.dataset.detail);
      if (camp) openModal(camp);
    }
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderCampaigns();
    });
  });

  viewBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      viewMode = btn.dataset.view;
      viewBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderCampaigns();
    });
  });

  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderCampaigns();
  });

  sortSelect.addEventListener('change', (e) => {
    sortMode = e.target.value;
    renderCampaigns();
  });

  resetBtn.addEventListener('click', () => {
    activeFilter = 'all';
    searchQuery = '';
    sortMode = 'soonest';
    searchInput.value = '';
    sortSelect.value = 'soonest';
    filterBtns.forEach((b) => {
      const active = b.dataset.filter === 'all';
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });
    renderCampaigns();
  });

  ldClose.addEventListener('click', closeModal);
  detailModal.addEventListener('click', (e) => {
    if (e.target === detailModal) closeModal();
  });
  ldParticipateBtn.addEventListener('click', () => {
    if (activeDetailId) toggleParticipation(activeDetailId);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !detailModal.hidden) closeModal();
  });

  updateSummaryChips();
  renderCampaigns();
})();
