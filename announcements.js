(() => {
  'use strict';

  const ANN_KEY = 'cleana_announcements_v1';
  const CAMPAIGNS_KEY = 'cleana_campaigns_v1';
  const SESSION_KEY = 'cleana_session_v1';

  const DEFAULT_ANNOUNCEMENTS = [
    {
      id: 'a1',
      category: 'Important',
      title: 'Updated recycling sorting stations across all weekend drives',
      body: 'Starting this Saturday, every Cleana drive will use three color-coded collection bags: green for organic compostables, white for clean plastics and cardboard, and dark sacks for general non-recyclable waste. Zone leads will share a quick 2-minute walkthrough before kickoff.',
      author: 'Cleana Operations Team',
      date: 'Dec 31, 2026',
      link: 'checklist.html',
      linkLabel: 'View drive-day checklist',
    },
    {
      id: 'a2',
      category: 'Event',
      title: 'Marina Shore Dawn Cleanup — extra volunteers welcome',
      body: 'Our coastal partner Coastal Care Circle has expanded the Marina Shore cleanup target from 30 to 45 volunteers. Families, college clubs, and first-time participants are warmly invited. Refill water and reusable mesh sacks are provided at North Pier.',
      author: 'Coastal Care Circle',
      date: 'Dec 30, 2026',
      link: 'campaign-details.html?id=camp-beach',
      linkLabel: 'View event details',
    },
    {
      id: 'a3',
      category: 'Safety',
      title: 'Sunny morning weather advisory & hydration checklist',
      body: 'Clear skies and warm morning sun (24–28°C) are forecast across Greenbelt, Marina Shore, and Maplewood this weekend. Please wear breathable cotton clothing, closed-toe footwear, and bring a refillable bottle to top up at our 20L water stations.',
      author: 'Volunteer Safety Desk',
      date: 'Dec 29, 2026',
      link: 'schedule.html',
      linkLabel: 'Check cleanup calendar',
    },
    {
      id: 'a4',
      category: 'Update',
      title: 'Community milestone: over 330 kg sorted and logged this week',
      body: 'Thanks to our 10 active teams across six neighborhoods, Cleana recorded 123 waste bags and achieved an 89%+ landfill diversion rate. Browse the before-and-after gallery to celebrate every restored park and riverbank.',
      author: 'Greenbelt Collective',
      date: 'Dec 28, 2026',
      link: 'gallery.html',
      linkLabel: 'Open photo gallery',
    },
  ];

  const DEFAULT_CAMPAIGNS = [
    { id: 'camp-riverfront', title: 'Greenbelt Riverfront Drive', dateISO: '2027-01-02', dateLabel: 'Jan 2 · 7:30 AM', location: 'West Bend Trailhead' },
    { id: 'camp-beach', title: 'Marina Shore Dawn Cleanup', dateISO: '2027-01-03', dateLabel: 'Jan 3 · 6:45 AM', location: 'North Pier Entrance' },
    { id: 'camp-park', title: 'Maplewood Park Restoration', dateISO: '2027-01-09', dateLabel: 'Jan 9 · 8:00 AM', location: 'East Gate Pavilion' },
    { id: 'camp-street', title: 'Oakwood Market Lane Sweep', dateISO: '2027-01-16', dateLabel: 'Jan 16 · 7:30 AM', location: 'Clocktower Plaza' },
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

  let announcements = loadJSON(ANN_KEY, DEFAULT_ANNOUNCEMENTS);
  if (!Array.isArray(announcements) || announcements.length === 0) announcements = [...DEFAULT_ANNOUNCEMENTS];

  let campaigns = loadJSON(CAMPAIGNS_KEY, DEFAULT_CAMPAIGNS);
  if (!Array.isArray(campaigns) || campaigns.length === 0) campaigns = [...DEFAULT_CAMPAIGNS];

  let activeFilter = 'all';

  // DOM References
  const listEl = document.getElementById('ann-list');
  const emptyEl = document.getElementById('ann-empty');
  const evListEl = document.getElementById('ann-ev-list');
  const filterBtns = document.querySelectorAll('[data-a-filter]');
  const toastRegion = document.getElementById('toast-region');

  // Post modal
  const postModal = document.getElementById('post-ann-modal');
  const openPostBtn = document.getElementById('open-post-ann-btn');
  const closePostBtn = document.getElementById('pa-close');
  const cancelPostBtn = document.getElementById('pa-cancel');
  const postForm = document.getElementById('post-ann-form');
  const paError = document.getElementById('pa-error');

  // Subscribe form
  const subForm = document.getElementById('ann-sub-form');
  const subEmail = document.getElementById('ann-sub-email');

  // Auth link sync
  const session = loadJSON(SESSION_KEY, null);
  const authLink = document.getElementById('ann-auth-link');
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

  function catClass(cat) {
    if (cat === 'Important') return 'ac-important';
    if (cat === 'Safety') return 'ac-safety';
    if (cat === 'Event') return 'ac-event';
    return 'ac-update';
  }

  function renderAnnouncements() {
    const filtered = announcements.filter((a) => activeFilter === 'all' || a.category === activeFilter);
    if (filtered.length === 0) {
      listEl.innerHTML = '';
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;
    listEl.innerHTML = filtered
      .map(
        (a) => `
        <article class="ann-card ${a.category === 'Important' ? 'is-important' : ''}">
          <div class="ann-card-top">
            <div class="ann-badge-group">
              <span class="ann-cat ${catClass(a.category)}">${escapeHTML(a.category)}</span>
            </div>
            <span class="ann-date">${escapeHTML(a.date)}</span>
          </div>
          <h3>${escapeHTML(a.title)}</h3>
          <p>${escapeHTML(a.body)}</p>
          <div class="ann-card-foot">
            <span class="ann-author">Posted by ${escapeHTML(a.author || 'Cleana Organizer')}</span>
            <a class="ann-read-more" href="${escapeHTML(a.link || 'campaigns.html')}">${escapeHTML(a.linkLabel || 'View details')} →</a>
          </div>
        </article>
      `
      )
      .join('');
  }

  function renderUpcomingEvents() {
    const list = [...campaigns]
      .slice(0, 4)
      .map((c, idx) => {
        const iso = c.dateISO && /^\d{4}-\d{2}-\d{2}$/.test(c.dateISO) ? c.dateISO : `2027-01-0${Math.min(9, idx + 2)}`;
        const [y, m, d] = iso.split('-').map(Number);
        const dt = new Date(y, m - 1, d);
        const mon = dt.toLocaleDateString('en-US', { month: 'short' });
        const day = dt.getDate();
        return `
          <li>
            <a class="ann-ev-item" href="campaign-details.html?id=${encodeURIComponent(c.id)}">
              <div class="aev-date">
                <span>${mon}</span>
                <strong>${day}</strong>
              </div>
              <div class="aev-info">
                <strong>${escapeHTML(c.title)}</strong>
                <span>${escapeHTML(c.location || 'Local meetup')}</span>
              </div>
            </a>
          </li>
        `;
      })
      .join('');
    evListEl.innerHTML = list;
  }

  // Filter chips
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.aFilter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderAnnouncements();
    });
  });

  // Post modal
  function openPost() {
    postForm.reset();
    paError.hidden = true;
    if (session && session.username) document.getElementById('pa-author').value = session.username;
    postModal.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => document.getElementById('pa-title').focus(), 40);
  }
  function closePost() {
    postModal.hidden = true;
    document.body.style.overflow = '';
  }

  openPostBtn.addEventListener('click', openPost);
  closePostBtn.addEventListener('click', closePost);
  cancelPostBtn.addEventListener('click', closePost);
  postModal.addEventListener('click', (e) => {
    if (e.target === postModal) closePost();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !postModal.hidden) closePost();
  });

  postForm.addEventListener('submit', (e) => {
    e.preventDefault();
    paError.hidden = true;
    const title = document.getElementById('pa-title').value.trim();
    const category = document.getElementById('pa-category').value;
    const author = document.getElementById('pa-author').value.trim() || 'Cleana Organizer';
    const body = document.getElementById('pa-body').value.trim();

    if (title.length < 4 || body.length < 12) {
      paError.textContent = 'Please add a clear title and brief announcement details.';
      paError.hidden = false;
      return;
    }

    announcements.unshift({
      id: `a-${Date.now()}`,
      category,
      title,
      body,
      author,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      link: category === 'Event' ? 'campaigns.html' : 'notifications.html',
      linkLabel: category === 'Event' ? 'Browse campaigns' : 'Open notifications',
    });
    saveJSON(ANN_KEY, announcements);
    closePost();
    activeFilter = 'all';
    filterBtns.forEach((b) => {
      const active = b.dataset.aFilter === 'all';
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });
    renderAnnouncements();
    showToast(`Published "${title}" to the community bulletin!`);
  });

  // Subscribe form
  subForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = subEmail.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast('Please enter a valid email address.');
      subEmail.focus();
      return;
    }
    subEmail.value = '';
    showToast(`Subscribed ${email} for weekly cleanup announcements!`);
  });

  renderAnnouncements();
  renderUpcomingEvents();
})();
