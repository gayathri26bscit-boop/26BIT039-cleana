(() => {
  'use strict';

  const CAMPAIGNS_KEY = 'cleana_campaigns_v1';
  const JOINED_KEY = 'cleana_joined_ids_v1';
  const SESSION_KEY = 'cleana_session_v1';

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
  if (!Array.isArray(campaigns) || campaigns.length === 0) {
    campaigns = [...DEFAULT_CAMPAIGNS];
  } else {
    // Ensure every campaign has a valid YYYY-MM-DD dateISO
    campaigns = campaigns.map((c, idx) => ({
      ...c,
      dateISO: c.dateISO && /^\d{4}-\d{2}-\d{2}$/.test(c.dateISO) ? c.dateISO : `2027-01-${String(Math.min(28, 2 + idx * 5)).padStart(2, '0')}`,
    }));
  }

  let joinedIds = new Set(loadJSON(JOINED_KEY, []));
  let activeFilter = 'all';

  // Calendar state: default to first upcoming campaign month (Jan 2027)
  const today = new Date();
  const todayISO = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  const sortedInitial = [...campaigns].sort((a, b) => a.dateISO.localeCompare(b.dateISO));
  const initialISO = sortedInitial[0] ? sortedInitial[0].dateISO : todayISO;
  const [initY, initM] = initialISO.split('-').map(Number);

  let viewYear = initY;
  let viewMonth = initM - 1; // 0-indexed
  let selectedISO = initialISO;

  // DOM References
  const calMonthLabel = document.getElementById('cal-month-label');
  const calGrid = document.getElementById('cal-grid');
  const dayPanelTitle = document.getElementById('day-panel-title');
  const dayPanelSub = document.getElementById('day-panel-sub');
  const dayEventsEl = document.getElementById('day-events');
  const timelineEl = document.getElementById('timeline-list');
  const timelineEmpty = document.getElementById('timeline-empty');
  const filterBtns = document.querySelectorAll('[data-sc-filter]');
  const toastRegion = document.getElementById('toast-region');

  // KPIs
  const kpiMonth = document.getElementById('sc-kpi-month');
  const kpiMonthLbl = document.getElementById('sc-kpi-month-lbl');
  const kpiTotal = document.getElementById('sc-kpi-total');
  const kpiSpots = document.getElementById('sc-kpi-spots');
  const kpiJoined = document.getElementById('sc-kpi-joined');
  const sideCampCount = document.getElementById('side-camp-count');

  // Mobile sidebar
  const sidebar = document.getElementById('dash-sidebar');
  const sidebarBackdrop = document.getElementById('sidebar-backdrop');
  const sidebarToggle = document.getElementById('sidebar-toggle');
  const sidebarClose = document.getElementById('sidebar-close');

  function makeInitials(name) {
    const parts = String(name || 'CL').trim().split(/[\s._-]+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return String(parts[0] || 'CL').slice(0, 2).toUpperCase();
  }
  const session = loadJSON(SESSION_KEY, null);
  if (session && session.username) {
    document.getElementById('profile-name').textContent = session.username;
    document.getElementById('profile-sub').textContent = session.email || 'Signed in';
    document.getElementById('profile-avatar').textContent = makeInitials(session.username);
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function toISO(y, m, d) {
    return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }

  function parseISO(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function extractTime(label) {
    if (!label || !label.includes('·')) return '7:30 AM';
    return label.split('·')[1].trim();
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

  function getFiltered() {
    return campaigns.filter((c) => activeFilter === 'all' || c.category === activeFilter);
  }

  function catClass(cat) {
    const lower = String(cat || '').toLowerCase();
    if (lower === 'beaches') return 'ev-beaches';
    if (lower === 'parks') return 'ev-parks';
    if (lower === 'streets') return 'ev-streets';
    return 'ev-rivers';
  }

  function toggleJoin(id) {
    const camp = campaigns.find((c) => c.id === id);
    if (!camp) return;
    if (joinedIds.has(id)) {
      joinedIds.delete(id);
      camp.joined = Math.max(0, camp.joined - 1);
      showToast(`Cancelled RSVP for ${camp.title}.`);
    } else {
      if (camp.joined >= camp.goal) {
        showToast(`${camp.title} is currently full.`);
        return;
      }
      joinedIds.add(id);
      camp.joined += 1;
      showToast(`Scheduled! Spot confirmed for ${camp.title}.`);
    }
    saveJSON(CAMPAIGNS_KEY, campaigns);
    saveJSON(JOINED_KEY, Array.from(joinedIds));
    renderAll();
  }

  function updateKPIs() {
    const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
    const thisMonthCount = campaigns.filter((c) => c.dateISO.startsWith(monthPrefix)).length;
    const totalSpots = campaigns.reduce((sum, c) => sum + Math.max(0, c.goal - c.joined), 0);
    const monthName = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    kpiMonth.textContent = String(thisMonthCount);
    kpiMonthLbl.textContent = monthName;
    kpiTotal.textContent = String(campaigns.length);
    kpiSpots.textContent = String(totalSpots);
    kpiJoined.textContent = String(joinedIds.size);
    sideCampCount.textContent = String(campaigns.length);
  }

  function renderCalendar() {
    const monthName = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    calMonthLabel.textContent = monthName;

    const filtered = getFiltered();
    const byDate = {};
    filtered.forEach((c) => {
      if (!byDate[c.dateISO]) byDate[c.dateISO] = [];
      byDate[c.dateISO].push(c);
    });

    const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();

    const cells = [];

    // Leading days from previous month
    for (let i = firstWeekday - 1; i >= 0; i -= 1) {
      const d = prevMonthDays - i;
      const pm = viewMonth === 0 ? 11 : viewMonth - 1;
      const py = viewMonth === 0 ? viewYear - 1 : viewYear;
      cells.push({ y: py, m: pm, d, other: true });
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d += 1) {
      cells.push({ y: viewYear, m: viewMonth, d, other: false });
    }

    // Trailing days to complete grid
    const remainder = cells.length % 7;
    if (remainder !== 0) {
      const needed = 7 - remainder;
      const nm = viewMonth === 11 ? 0 : viewMonth + 1;
      const ny = viewMonth === 11 ? viewYear + 1 : viewYear;
      for (let d = 1; d <= needed; d += 1) {
        cells.push({ y: ny, m: nm, d, other: true });
      }
    }

    calGrid.innerHTML = cells
      .map((cell) => {
        const iso = toISO(cell.y, cell.m, cell.d);
        const events = byDate[iso] || [];
        const classes = ['cal-cell'];
        if (cell.other) classes.push('other-month');
        if (iso === todayISO) classes.push('today');
        if (iso === selectedISO) classes.push('selected');
        if (events.length > 0) classes.push('has-event');

        const evHTML = events
          .slice(0, 2)
          .map((ev) => `<span class="cal-ev-pill ${catClass(ev.category)}">${escapeHTML(ev.title)}</span>`)
          .join('');
        const moreHTML = events.length > 2 ? `<span class="cal-more">+${events.length - 2} more</span>` : '';

        return `
          <button type="button" class="${classes.join(' ')}" data-date="${iso}" aria-label="${iso}${events.length ? `, ${events.length} campaign(s)` : ''}">
            <span class="cal-day-num">${cell.d}</span>
            <span class="cal-events-stack">${evHTML}${moreHTML}</span>
          </button>
        `;
      })
      .join('');
  }

  function renderSelectedDay() {
    const dt = parseISO(selectedISO);
    dayPanelTitle.textContent = dt.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    const events = getFiltered().filter((c) => c.dateISO === selectedISO);
    dayPanelSub.textContent =
      events.length === 0
        ? 'No cleanups scheduled on this date'
        : `${events.length} ${events.length === 1 ? 'campaign' : 'campaigns'} scheduled`;

    if (events.length === 0) {
      dayEventsEl.innerHTML = `
        <div class="day-empty-box">
          <p>This date is wide open. Plan a neighborhood cleanup drive and rally volunteers.</p>
          <a href="register-campaign.html" class="btn btn-primary btn-sm">+ Schedule drive</a>
        </div>
      `;
      return;
    }

    dayEventsEl.innerHTML = events
      .map((c) => {
        const isJoined = joinedIds.has(c.id);
        const left = Math.max(0, c.goal - c.joined);
        return `
          <article class="day-ev-card">
            <div class="day-ev-top">
              <span class="badge badge-soft">${escapeHTML(c.category)}</span>
              <span class="day-ev-time">${escapeHTML(extractTime(c.dateLabel))}</span>
            </div>
            <h3>${escapeHTML(c.title)}</h3>
            <div class="day-ev-loc">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
              <span>${escapeHTML(c.location)}</span>
            </div>
            <div class="progress-track">
              <span class="progress-fill" style="width: ${Math.min(100, Math.round((c.joined / c.goal) * 100))}%;"></span>
            </div>
            <div class="card-progress-meta" style="margin-top: 0;">
              <span><strong>${c.joined} / ${c.goal}</strong> joined</span>
              <span class="spots-pill">${left === 0 ? 'Full' : `${left} left`}</span>
            </div>
            <div class="day-ev-actions">
              <button type="button" class="btn btn-sm ${isJoined ? 'btn-joined' : 'btn-primary'}" data-join-id="${escapeHTML(c.id)}" ${!isJoined && left === 0 ? 'disabled' : ''}>
                ${isJoined ? 'Joined ✓' : left === 0 ? 'Full' : 'Participate'}
              </button>
              <a href="campaign-details.html?id=${encodeURIComponent(c.id)}" class="btn btn-outline btn-sm">Details</a>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderTimeline() {
    const list = [...getFiltered()].sort((a, b) => a.dateISO.localeCompare(b.dateISO));
    if (list.length === 0) {
      timelineEl.innerHTML = '';
      timelineEmpty.hidden = false;
      return;
    }

    timelineEmpty.hidden = true;
    timelineEl.innerHTML = list
      .map((c) => {
        const dt = parseISO(c.dateISO);
        const mon = dt.toLocaleDateString('en-US', { month: 'short' });
        const day = dt.getDate();
        const isJoined = joinedIds.has(c.id);
        const left = Math.max(0, c.goal - c.joined);
        return `
          <li class="tl-item">
            <button type="button" class="tl-date-box" data-focus-date="${c.dateISO}" title="Show on calendar">
              <span class="tl-month">${mon}</span>
              <span class="tl-day">${day}</span>
            </button>
            <div class="tl-info">
              <div class="tl-title-row">
                <a class="tl-title" href="campaign-details.html?id=${encodeURIComponent(c.id)}">${escapeHTML(c.title)}</a>
                <span class="badge badge-soft">${escapeHTML(c.category)}</span>
              </div>
              <p class="tl-meta">${escapeHTML(extractTime(c.dateLabel))} · ${escapeHTML(c.location)} · ${c.joined}/${c.goal} volunteers</p>
            </div>
            <div class="tl-actions">
              <button type="button" class="btn btn-sm ${isJoined ? 'btn-joined' : 'btn-primary'}" data-join-id="${escapeHTML(c.id)}" ${!isJoined && left === 0 ? 'disabled' : ''}>
                ${isJoined ? 'Joined ✓' : left === 0 ? 'Full' : 'Participate'}
              </button>
              <a href="campaign-details.html?id=${encodeURIComponent(c.id)}" class="btn btn-outline btn-sm">Details</a>
            </div>
          </li>
        `;
      })
      .join('');
  }

  function renderAll() {
    updateKPIs();
    renderCalendar();
    renderSelectedDay();
    renderTimeline();
  }

  // Month navigation
  document.getElementById('cal-prev-btn').addEventListener('click', () => {
    viewMonth -= 1;
    if (viewMonth < 0) {
      viewMonth = 11;
      viewYear -= 1;
    }
    renderAll();
  });

  document.getElementById('cal-next-btn').addEventListener('click', () => {
    viewMonth += 1;
    if (viewMonth > 11) {
      viewMonth = 0;
      viewYear += 1;
    }
    renderAll();
  });

  document.getElementById('cal-today-btn').addEventListener('click', () => {
    viewYear = today.getFullYear();
    viewMonth = today.getMonth();
    selectedISO = todayISO;
    renderAll();
  });

  // Select calendar day
  calGrid.addEventListener('click', (e) => {
    const cell = e.target.closest('[data-date]');
    if (!cell) return;
    selectedISO = cell.dataset.date;
    const dt = parseISO(selectedISO);
    viewYear = dt.getFullYear();
    viewMonth = dt.getMonth();
    renderAll();
  });

  // Timeline click focuses calendar
  timelineEl.addEventListener('click', (e) => {
    const focusBtn = e.target.closest('[data-focus-date]');
    if (focusBtn) {
      selectedISO = focusBtn.dataset.focusDate;
      const dt = parseISO(selectedISO);
      viewYear = dt.getFullYear();
      viewMonth = dt.getMonth();
      renderAll();
      document.querySelector('.sc-cal-panel').scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const joinBtn = e.target.closest('[data-join-id]');
    if (joinBtn) toggleJoin(joinBtn.dataset.joinId);
  });

  // Day panel participate button
  dayEventsEl.addEventListener('click', (e) => {
    const joinBtn = e.target.closest('[data-join-id]');
    if (joinBtn) toggleJoin(joinBtn.dataset.joinId);
  });

  // Filter chips
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.scFilter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderAll();
    });
  });

  // Mobile sidebar
  function toggleSidebar(open) {
    sidebar.classList.toggle('open', open);
    sidebarBackdrop.hidden = !open;
  }
  sidebarToggle.addEventListener('click', () => toggleSidebar(true));
  sidebarClose.addEventListener('click', () => toggleSidebar(false));
  sidebarBackdrop.addEventListener('click', () => toggleSidebar(false));

  renderAll();
})();
