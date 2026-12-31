(() => {
  'use strict';

  const STORAGE_KEY = 'cleana_campaigns_v1';
  const JOINED_KEY = 'cleana_joined_ids_v1';

  const CATEGORY_IMAGES = {
    Parks: 'assets/campaign-park.jpg',
    Beaches: 'assets/campaign-beach.jpg',
    Rivers: 'assets/campaign-river.jpg',
    Streets: 'assets/hero-cleanup.jpg',
  };

  const FALLBACK_IMAGE = 'assets/hero-cleanup.jpg';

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

  // Safe localStorage helpers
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
      // Ignore storage quota errors in private mode
    }
  };

  let campaigns = loadJSON(STORAGE_KEY, DEFAULT_CAMPAIGNS);
  if (!Array.isArray(campaigns) || campaigns.length === 0) {
    campaigns = [...DEFAULT_CAMPAIGNS];
  }
  let joinedIds = new Set(loadJSON(JOINED_KEY, []));
  let activeFilter = 'all';
  let searchQuery = '';
  let activeDetailId = null;

  // DOM References
  const gridEl = document.getElementById('campaign-grid');
  const emptyEl = document.getElementById('empty-state');
  const searchInput = document.getElementById('campaign-search');
  const filterButtons = document.querySelectorAll('.pill[data-filter]');
  const resetFiltersBtn = document.getElementById('reset-filters-btn');
  const headerEl = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const toastRegion = document.getElementById('toast-region');

  // Modals
  const createModal = document.getElementById('create-modal');
  const detailModal = document.getElementById('detail-modal');
  const createForm = document.getElementById('create-campaign-form');
  const formError = document.getElementById('form-error');
  const detailJoinBtn = document.getElementById('detail-join-btn');
  const heroJoinBtn = document.getElementById('hero-join-btn');

  // Set default date in modal to 7 days from today
  const dateInput = document.getElementById('camp-date');
  if (dateInput) {
    const d = new Date(Date.now() + 7 * 86400000);
    dateInput.value = d.toISOString().split('T')[0];
  }

  // Toast helper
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

  // Sync hero floating card with riverfront drive
  function syncHeroCard() {
    const featured = campaigns.find((c) => c.id === 'camp-riverfront') || campaigns[0];
    if (!featured) return;
    const isJoined = joinedIds.has(featured.id);
    const pct = Math.min(100, Math.round((featured.joined / featured.goal) * 100));
    const left = Math.max(0, featured.goal - featured.joined);

    const card = document.querySelector('.hero-float-card');
    if (!card) return;
    card.querySelector('.float-card-title').textContent = featured.title;
    card.querySelector('.float-card-status').textContent = left === 0 ? 'Full' : `${left} spot${left === 1 ? '' : 's'} left`;
    card.querySelector('.progress-fill').style.width = `${pct}%`;
    card.querySelector('.progress-track').setAttribute('aria-valuenow', String(featured.joined));
    card.querySelector('.progress-track').setAttribute('aria-valuemax', String(featured.goal));
    card.querySelector('.float-card-foot span').innerHTML = `<strong>${featured.joined} / ${featured.goal}</strong> volunteers joined`;
    if (heroJoinBtn) {
      heroJoinBtn.textContent = isJoined ? 'Spot reserved ✓' : left === 0 ? 'Waitlist' : 'Join drive';
    }
  }

  // Toggle join / leave
  function toggleJoin(id) {
    const camp = campaigns.find((c) => c.id === id);
    if (!camp) return;

    if (joinedIds.has(id)) {
      joinedIds.delete(id);
      camp.joined = Math.max(0, camp.joined - 1);
      showToast(`Removed RSVP for ${camp.title}.`);
    } else {
      if (camp.joined >= camp.goal) {
        showToast(`${camp.title} is currently full — check another open drive.`);
        return;
      }
      joinedIds.add(id);
      camp.joined += 1;
      showToast(`You're in! Reserved a spot for ${camp.title}.`);
    }

    saveJSON(STORAGE_KEY, campaigns);
    saveJSON(JOINED_KEY, Array.from(joinedIds));
    renderCampaigns();
    syncHeroCard();
    if (activeDetailId === id && !detailModal.hidden) {
      populateDetailModal(camp);
    }
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDisplayDate(iso) {
    if (!iso) return 'Upcoming weekend';
    const parts = iso.split('-').map(Number);
    if (parts.length !== 3) return iso;
    const dt = new Date(parts[0], parts[1] - 1, parts[2]);
    return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' · 8:00 AM';
  }

  // Render campaign cards
  function renderCampaigns() {
    const q = searchQuery.trim().toLowerCase();
    const filtered = campaigns.filter((c) => {
      const catMatch = activeFilter === 'all' || c.category === activeFilter;
      const textMatch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        c.organizer.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });

    if (filtered.length === 0) {
      gridEl.innerHTML = '';
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;
    gridEl.innerHTML = filtered
      .map((c) => {
        const isJoined = joinedIds.has(c.id);
        const pct = Math.min(100, Math.round((c.joined / c.goal) * 100));
        const left = Math.max(0, c.goal - c.joined);
        const urgent = left > 0 && left <= 8;
        const statusText = left === 0 ? 'Full' : urgent ? `${left} left` : 'Open';
        const imgSrc = c.image || CATEGORY_IMAGES[c.category] || FALLBACK_IMAGE;

        return `
          <article class="campaign-card">
            <div class="card-media">
              <img src="${escapeHTML(imgSrc)}" alt="${escapeHTML(c.title)}" loading="lazy" onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}';" />
              <div class="card-media-badges">
                <span class="badge badge-white">${escapeHTML(c.category)}</span>
                <span class="badge badge-soft">${statusText}</span>
              </div>
            </div>
            <div class="card-body">
              <span class="card-date">${escapeHTML(c.dateLabel)}</span>
              <button class="card-title-btn" type="button" data-detail="${escapeHTML(c.id)}">${escapeHTML(c.title)}</button>
              <div class="card-location">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                <span>${escapeHTML(c.location)}</span>
              </div>
              <div class="card-meta-line">
                <span>By ${escapeHTML(c.organizer)}</span>
                <span>Goal: ${c.targetBags} bags</span>
              </div>
              <div class="card-progress-meta">
                <span><strong>${c.joined} / ${c.goal}</strong> joined</span>
                <span class="spots-pill ${urgent ? 'urgent' : ''}">${pct}% full</span>
              </div>
              <div class="progress-track" role="progressbar" aria-valuenow="${c.joined}" aria-valuemin="0" aria-valuemax="${c.goal}" aria-label="Volunteer progress">
                <span class="progress-fill" style="width: ${pct}%;"></span>
              </div>
              <div class="card-actions">
                <button class="btn btn-sm ${isJoined ? 'btn-joined' : 'btn-primary'}" type="button" data-join="${escapeHTML(c.id)}">
                  ${isJoined ? 'Joined ✓' : left === 0 ? 'Full' : 'Join drive'}
                </button>
                <button class="btn btn-outline btn-sm" type="button" data-detail="${escapeHTML(c.id)}">Details</button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  // Modal helpers
  function openModal(modal) {
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    const focusTarget = modal.querySelector('input, button:not([data-close-modal])');
    if (focusTarget) setTimeout(() => focusTarget.focus(), 40);
  }
  function closeAllModals() {
    createModal.hidden = true;
    detailModal.hidden = true;
    document.body.style.overflow = '';
    activeDetailId = null;
    if (formError) formError.hidden = true;
  }

  function populateDetailModal(c) {
    const isJoined = joinedIds.has(c.id);
    const pct = Math.min(100, Math.round((c.joined / c.goal) * 100));
    const left = Math.max(0, c.goal - c.joined);

    document.getElementById('detail-category').textContent = c.category;
    document.getElementById('detail-modal-title').textContent = c.title;
    const img = document.getElementById('detail-image');
    img.onerror = () => {
      img.onerror = null;
      img.src = FALLBACK_IMAGE;
    };
    img.src = c.image || CATEGORY_IMAGES[c.category] || FALLBACK_IMAGE;
    img.alt = c.title;
    document.getElementById('detail-description').textContent = c.description;
    document.getElementById('detail-date').textContent = c.dateLabel;
    document.getElementById('detail-location').textContent = c.location;
    document.getElementById('detail-organizer').textContent = c.organizer;
    document.getElementById('detail-bags').textContent = `${c.targetBags} waste bags`;
    document.getElementById('detail-volunteer-label').textContent = `${c.joined} / ${c.goal} volunteers joined`;
    document.getElementById('detail-spots-label').textContent = left === 0 ? 'Campaign full' : `${left} spot${left === 1 ? '' : 's'} remaining`;
    document.getElementById('detail-progress-fill').style.width = `${pct}%`;

    detailJoinBtn.textContent = isJoined ? 'Leave drive (Joined ✓)' : left === 0 ? 'Campaign full' : 'Join this drive';
    detailJoinBtn.className = `btn ${isJoined ? 'btn-joined' : 'btn-primary'}`;
    detailJoinBtn.disabled = !isJoined && left === 0;
  }

  // Event delegation for campaign grid
  gridEl.addEventListener('click', (e) => {
    const joinBtn = e.target.closest('[data-join]');
    if (joinBtn) {
      toggleJoin(joinBtn.dataset.join);
      return;
    }
    const detailBtn = e.target.closest('[data-detail]');
    if (detailBtn) {
      const camp = campaigns.find((c) => c.id === detailBtn.dataset.detail);
      if (!camp) return;
      activeDetailId = camp.id;
      populateDetailModal(camp);
      openModal(detailModal);
    }
  });

  if (heroJoinBtn) {
    heroJoinBtn.addEventListener('click', () => {
      const featured = campaigns.find((c) => c.id === 'camp-riverfront') || campaigns[0];
      if (featured) toggleJoin(featured.id);
    });
  }

  detailJoinBtn.addEventListener('click', () => {
    if (activeDetailId) toggleJoin(activeDetailId);
  });

  // Filters & search
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter;
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderCampaigns();
    });
  });

  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderCampaigns();
  });

  resetFiltersBtn.addEventListener('click', () => {
    activeFilter = 'all';
    searchQuery = '';
    searchInput.value = '';
    filterButtons.forEach((b) => {
      const active = b.dataset.filter === 'all';
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });
    renderCampaigns();
  });

  // Open / close modals
  document.querySelectorAll('[data-open-create]').forEach((btn) => {
    btn.addEventListener('click', () => {
      mobileMenu.hidden = true;
      menuToggle.setAttribute('aria-expanded', 'false');
      openModal(createModal);
    });
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeAllModals);
  });

  [createModal, detailModal].forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeAllModals();
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && (!createModal.hidden || !detailModal.hidden)) {
      closeAllModals();
    }
  });

  // Sync logged-in user badge in navbar
  const navAuthLink = document.getElementById('nav-auth-link');
  const mobileAuthLink = document.getElementById('mobile-auth-link');
  const session = loadJSON('cleana_session_v1', null);
  if (session && session.username) {
    const label = session.username;
    if (navAuthLink) {
      navAuthLink.textContent = label;
      navAuthLink.classList.remove('btn-ghost');
      navAuthLink.classList.add('btn-outline');
      navAuthLink.title = `Signed in as ${session.email}`;
    }
    if (mobileAuthLink) {
      mobileAuthLink.textContent = label;
    }
  }

  // Create campaign submission
  createForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = createForm.title.value.trim();
    const category = createForm.category.value;
    const dateISO = createForm.date.value;
    const location = createForm.location.value.trim();
    const goal = Number(createForm.goal.value);
    const targetBags = Number(createForm.bags.value);
    const organizer = createForm.organizer.value.trim();

    if (!title || !location || !organizer || !dateISO || goal < 5 || targetBags < 5) {
      formError.textContent = 'Please complete all fields with realistic volunteer and bag targets (minimum 5).';
      formError.hidden = false;
      return;
    }

    const newCamp = {
      id: `camp-${Date.now()}`,
      title,
      category,
      dateLabel: formatDisplayDate(dateISO),
      dateISO,
      location,
      organizer,
      joined: 1,
      goal,
      targetBags,
      image: CATEGORY_IMAGES[category] || FALLBACK_IMAGE,
      description: `Community-led ${category.toLowerCase()} cleanup drive hosted by ${organizer}. Meet at ${location} for check-in, glove distribution, and zone assignments.`,
    };

    campaigns.unshift(newCamp);
    joinedIds.add(newCamp.id);
    saveJSON(STORAGE_KEY, campaigns);
    saveJSON(JOINED_KEY, Array.from(joinedIds));

    // Reset filter so user sees their newly created campaign immediately
    activeFilter = 'all';
    searchQuery = '';
    searchInput.value = '';
    filterButtons.forEach((b) => {
      const active = b.dataset.filter === 'all';
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });

    createForm.reset();
    if (dateInput) {
      const d = new Date(Date.now() + 7 * 86400000);
      dateInput.value = d.toISOString().split('T')[0];
    }
    closeAllModals();
    renderCampaigns();
    showToast(`Published "${title}" — added to upcoming drives!`);
    document.getElementById('campaigns').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // Mobile menu
  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    mobileMenu.hidden = isOpen;
  });
  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenu.hidden = true;
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Sticky header border on scroll
  const onScroll = () => {
    headerEl.classList.toggle('scrolled', window.scrollY > 12);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Interactive Supply Checklist
  const checklist = document.getElementById('supply-checklist');
  const readinessPct = document.getElementById('readiness-pct');
  const readinessBar = document.getElementById('readiness-bar');
  if (checklist && readinessPct && readinessBar) {
    const updateReadiness = () => {
      const boxes = checklist.querySelectorAll('input[type="checkbox"]');
      const checked = Array.from(boxes).filter((b) => b.checked).length;
      const pct = Math.round((checked / boxes.length) * 100);
      readinessPct.textContent = `${pct}%`;
      readinessBar.style.width = `${pct}%`;
    };
    checklist.addEventListener('change', updateReadiness);
    updateReadiness();
  }

  // Interactive Zone Map Pins
  const mapPins = document.querySelectorAll('.map-pin');
  const zoneName = document.getElementById('map-zone-name');
  const zoneMeta = document.getElementById('map-zone-meta');
  mapPins.forEach((pin) => {
    pin.addEventListener('click', () => {
      mapPins.forEach((p) => p.classList.remove('active'));
      pin.classList.add('active');
      zoneName.textContent = pin.dataset.zone;
      zoneMeta.textContent = `Lead: ${pin.dataset.lead} · ${pin.dataset.team} · ${pin.dataset.bags}`;
    });
  });

  // Scroll-reveal & Metric count-up
  const reveals = document.querySelectorAll('.reveal');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('in-view'));
  } else {
    const revealObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06 }
    );
    reveals.forEach((el) => revealObs.observe(el));
  }

  const counterEls = document.querySelectorAll('.metric-value[data-count]');
  const animateCounters = () => {
    counterEls.forEach((el) => {
      const target = parseFloat(el.dataset.count);
      const decimals = Number(el.dataset.decimals || 0);
      const suffix = el.dataset.suffix || '';
      if (reducedMotion) {
        el.textContent = `${target.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`;
        return;
      }
      const duration = 900;
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = target * eased;
        el.textContent = `${current.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`;
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  };

  const metricsBand = document.querySelector('.metrics-band');
  if (metricsBand && 'IntersectionObserver' in window && !reducedMotion) {
    const mObs = new IntersectionObserver(
      (entries, obs) => {
        if (entries.some((e) => e.isIntersecting)) {
          animateCounters();
          obs.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    mObs.observe(metricsBand);
  } else {
    animateCounters();
  }

  // Initial render
  renderCampaigns();
  syncHeroCard();
})();
