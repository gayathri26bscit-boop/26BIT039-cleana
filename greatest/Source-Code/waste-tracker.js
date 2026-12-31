(() => {
  'use strict';

  const CAMPAIGNS_KEY = 'cleana_campaigns_v1';
  const LOGS_KEY = 'cleana_waste_logs_v1';
  const SESSION_KEY = 'cleana_session_v1';

  const STREAMS = [
    { key: 'Plastic', color: '#157f47', recyclable: true },
    { key: 'Paper & Card', color: '#24a85b', recyclable: true },
    { key: 'Glass & Metal', color: '#61c28c', recyclable: true },
    { key: 'Organic', color: '#a7ddb9', recyclable: true },
    { key: 'General', color: '#0d2818', recyclable: false },
  ];
  const STREAM_MAP = Object.fromEntries(STREAMS.map((s) => [s.key, s]));

  const DEFAULT_CAMPAIGNS = [
    { id: 'camp-riverfront', title: 'Greenbelt Riverfront Drive', category: 'Rivers', targetBags: 55 },
    { id: 'camp-beach', title: 'Marina Shore Dawn Cleanup', category: 'Beaches', targetBags: 70 },
    { id: 'camp-park', title: 'Maplewood Park Restoration', category: 'Parks', targetBags: 35 },
    { id: 'camp-street', title: 'Oakwood Market Lane Sweep', category: 'Streets', targetBags: 30 },
    { id: 'camp-creek', title: 'Willow Creek Bank Clear-Up', category: 'Rivers', targetBags: 48 },
    { id: 'camp-meadow', title: 'Banyan Grove Family Cleanup', category: 'Parks', targetBags: 28 },
  ];

  const DEFAULT_LOGS = [
    { id: 'wl1', date: '2026-12-28', campaign: 'Greenbelt Riverfront Drive', stream: 'Plastic', bags: 18, weightKg: 46.5, loggedBy: 'Kavya Nair', notes: 'Zone A riverbank haul' },
    { id: 'wl2', date: '2026-12-28', campaign: 'Greenbelt Riverfront Drive', stream: 'Glass & Metal', bags: 9, weightKg: 34.0, loggedBy: 'Rohan Menon', notes: 'Beverage bottles sorted' },
    { id: 'wl3', date: '2026-12-28', campaign: 'Greenbelt Riverfront Drive', stream: 'Organic', bags: 11, weightKg: 28.5, loggedBy: 'Priya Sharma', notes: 'Sent to compost pit' },
    { id: 'wl4', date: '2026-12-29', campaign: 'Marina Shore Dawn Cleanup', stream: 'Plastic', bags: 22, weightKg: 58.0, loggedBy: 'Rohan Menon', notes: 'North pier sweep' },
    { id: 'wl5', date: '2026-12-29', campaign: 'Marina Shore Dawn Cleanup', stream: 'General', bags: 10, weightKg: 26.0, loggedBy: 'Maya Thomas', notes: 'Tangled nylon debris' },
    { id: 'wl6', date: '2026-12-30', campaign: 'Maplewood Park Restoration', stream: 'Paper & Card', bags: 14, weightKg: 31.5, loggedBy: 'Devika Rao', notes: 'Park entrance bins' },
    { id: 'wl7', date: '2026-12-30', campaign: 'Maplewood Park Restoration', stream: 'Organic', bags: 12, weightKg: 39.0, loggedBy: 'Priya Sharma', notes: 'Dry leaf mulch bags' },
    { id: 'wl8', date: '2026-12-30', campaign: 'Oakwood Market Lane Sweep', stream: 'Paper & Card', bags: 13, weightKg: 29.0, loggedBy: 'Jonas Silva', notes: 'Cardboard stall cartons' },
    { id: 'wl9', date: '2026-12-31', campaign: 'Willow Creek Bank Clear-Up', stream: 'Glass & Metal', bags: 8, weightKg: 25.5, loggedBy: 'Arjun Verma', notes: 'Bridge embankment' },
    { id: 'wl10', date: '2026-12-31', campaign: 'Banyan Grove Family Cleanup', stream: 'Plastic', bags: 6, weightKg: 14.0, loggedBy: 'Ananya K.', notes: 'Student sorting demo' },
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

  let logs = loadJSON(LOGS_KEY, DEFAULT_LOGS);
  if (!Array.isArray(logs)) logs = [...DEFAULT_LOGS];

  let filterCamp = 'all';
  let filterStream = 'all';

  // DOM References
  const kpiKg = document.getElementById('wt-kpi-kg');
  const kpiTonnes = document.getElementById('wt-kpi-tonnes');
  const kpiBags = document.getElementById('wt-kpi-bags');
  const kpiGoalBags = document.getElementById('wt-kpi-goal-bags');
  const kpiDiversion = document.getElementById('wt-kpi-diversion');
  const kpiDivertedKg = document.getElementById('wt-kpi-diverted-kg');
  const kpiProgress = document.getElementById('wt-kpi-progress');
  const kpiCampsDone = document.getElementById('wt-kpi-camps-done');
  const sideLogCount = document.getElementById('side-log-count');

  const donutSegments = document.getElementById('wt-donut-segments');
  const donutVal = document.getElementById('wt-donut-val');
  const streamTotalBadge = document.getElementById('stream-total-badge');
  const legendEl = document.getElementById('wt-legend');
  const streamBarsEl = document.getElementById('wt-stream-bars');
  const progressGridEl = document.getElementById('wt-progress-grid');
  const tbody = document.getElementById('wt-tbody');
  const emptyEl = document.getElementById('wt-empty');

  const logForm = document.getElementById('wt-log-form');
  const alertBox = document.getElementById('wt-alert');
  const campSelect = document.getElementById('wt-campaign');
  const streamSelect = document.getElementById('wt-stream');
  const dateInput = document.getElementById('wt-date');
  const weightInput = document.getElementById('wt-weight');
  const bagsInput = document.getElementById('wt-bags');
  const notesInput = document.getElementById('wt-notes');
  const filterCampEl = document.getElementById('wt-filter-campaign');
  const filterStreamEl = document.getElementById('wt-filter-stream');
  const toastRegion = document.getElementById('toast-region');

  // Set default date to today
  const todayISO = new Date().toISOString().split('T')[0];
  dateInput.value = todayISO;

  // Sidebar mobile toggle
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
  const currentUser = (session && session.username) || 'Organizer';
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

  function formatDate(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || 'Today';
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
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

  function populateSelects() {
    const titles = Array.from(new Set([...campaigns.map((c) => c.title), ...logs.map((l) => l.campaign)]));
    const prevCamp = campSelect.value;
    campSelect.innerHTML = titles.map((t) => `<option value="${escapeHTML(t)}">${escapeHTML(t)}</option>`).join('');
    if (titles.includes(prevCamp)) campSelect.value = prevCamp;

    const prevFilter = filterCampEl.value;
    filterCampEl.innerHTML = `<option value="all">All campaigns</option>${titles
      .map((t) => `<option value="${escapeHTML(t)}">${escapeHTML(t)}</option>`)
      .join('')}`;
    if (titles.includes(prevFilter)) filterCampEl.value = prevFilter;
  }

  function updateKPIs() {
    const totalKg = logs.reduce((s, l) => s + Number(l.weightKg || 0), 0);
    const totalBags = logs.reduce((s, l) => s + Number(l.bags || 0), 0);
    const goalBags = campaigns.reduce((s, c) => s + Number(c.targetBags || 40), 0);
    const divertedKg = logs
      .filter((l) => STREAM_MAP[l.stream] && STREAM_MAP[l.stream].recyclable)
      .reduce((s, l) => s + Number(l.weightKg || 0), 0);

    const diversionPct = totalKg > 0 ? Math.round((divertedKg / totalKg) * 100) : 0;
    const progressPct = goalBags > 0 ? Math.min(100, Math.round((totalBags / goalBags) * 100)) : 0;
    const completedDrives = campaigns.filter((c) => {
      const cBags = logs.filter((l) => l.campaign === c.title).reduce((s, l) => s + Number(l.bags || 0), 0);
      return cBags >= Number(c.targetBags || 40);
    }).length;

    kpiKg.textContent = `${totalKg.toFixed(1)} kg`;
    kpiTonnes.textContent = `${(totalKg / 1000).toFixed(2)} tonnes`;
    kpiBags.textContent = String(totalBags);
    kpiGoalBags.textContent = `of ${goalBags} target`;
    kpiDiversion.textContent = `${diversionPct}%`;
    kpiDivertedKg.textContent = `${divertedKg.toFixed(1)} kg sorted`;
    kpiProgress.textContent = `${progressPct}%`;
    kpiCampsDone.textContent = `${completedDrives} / ${campaigns.length} goals met`;
    sideLogCount.textContent = String(logs.length);
  }

  function renderDonutAndBars() {
    const totals = STREAMS.map((s) => {
      const kg = logs.filter((l) => l.stream === s.key).reduce((sum, l) => sum + Number(l.weightKg || 0), 0);
      return { ...s, kg };
    });
    const grandTotal = totals.reduce((s, t) => s + t.kg, 0);
    const circ = 2 * Math.PI * 60; // 376.99

    let offset = 0;
    const segmentsHTML = totals
      .filter((t) => t.kg > 0)
      .map((t) => {
        const len = grandTotal > 0 ? (t.kg / grandTotal) * circ : 0;
        const seg = `<circle cx="80" cy="80" r="60" fill="none" stroke="${t.color}" stroke-width="20" stroke-dasharray="${len.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 80 80)" />`;
        offset += len;
        return seg;
      })
      .join('');

    donutSegments.innerHTML = segmentsHTML;
    donutVal.textContent = `${grandTotal.toFixed(0)} kg`;
    streamTotalBadge.textContent = `${grandTotal.toFixed(1)} kg total`;

    legendEl.innerHTML = totals
      .map((t) => {
        const pct = grandTotal > 0 ? Math.round((t.kg / grandTotal) * 100) : 0;
        return `
          <li>
            <span class="wt-legend-dot" style="background:${t.color};" aria-hidden="true"></span>
            <span>${escapeHTML(t.key)}</span>
            <span class="wt-legend-kg">${t.kg.toFixed(1)} kg</span>
            <span class="wt-legend-pct">${pct}%</span>
          </li>
        `;
      })
      .join('');

    const maxKg = Math.max(10, ...totals.map((t) => t.kg));
    streamBarsEl.innerHTML = totals
      .map((t) => {
        const widthPct = Math.round((t.kg / maxKg) * 100);
        return `
          <div class="ws-bar-item">
            <div class="ws-bar-top">
              <span>${escapeHTML(t.key)}</span>
              <span>${t.kg.toFixed(1)} kg</span>
            </div>
            <div class="ws-bar-track">
              <span class="ws-bar-fill" style="width:${widthPct}%;background:${t.color};"></span>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function renderCampaignProgress() {
    progressGridEl.innerHTML = campaigns
      .map((c) => {
        const cLogs = logs.filter((l) => l.campaign === c.title);
        const cBags = cLogs.reduce((s, l) => s + Number(l.bags || 0), 0);
        const cKg = cLogs.reduce((s, l) => s + Number(l.weightKg || 0), 0);
        const target = Number(c.targetBags || 40);
        const pct = Math.min(100, Math.round((cBags / target) * 100));

        const stClass = pct >= 100 ? 'ps-done' : pct >= 40 ? 'ps-track' : 'ps-start';
        const stLabel = pct >= 100 ? 'Goal met' : pct >= 40 ? 'On track' : 'Starting';

        return `
          <article class="wt-prog-card">
            <div class="wt-prog-top">
              <span class="badge badge-white">${escapeHTML(c.category || 'Drive')}</span>
              <span class="prog-status ${stClass}">${stLabel}</span>
            </div>
            <h3>${escapeHTML(c.title)}</h3>
            <div class="wt-prog-stats">
              <span><strong>${cBags}</strong> / ${target} bags</span>
              <span>${pct}%</span>
            </div>
            <div class="progress-track">
              <span class="progress-fill" style="width:${pct}%;"></span>
            </div>
            <div class="wt-prog-foot">
              <span class="wt-prog-kg">${cKg.toFixed(1)} kg logged</span>
              <button type="button" class="tbl-btn" data-log-camp="${escapeHTML(c.title)}">+ Log</button>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderTable() {
    const filtered = logs.filter((l) => {
      const cOk = filterCamp === 'all' || l.campaign === filterCamp;
      const sOk = filterStream === 'all' || l.stream === filterStream;
      return cOk && sOk;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = '';
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;
    tbody.innerHTML = filtered
      .map((l) => {
        const color = (STREAM_MAP[l.stream] && STREAM_MAP[l.stream].color) || '#157f47';
        return `
          <tr>
            <td>${escapeHTML(formatDate(l.date))}</td>
            <td>
              <strong>${escapeHTML(l.campaign)}</strong>
              ${l.notes ? `<span class="wt-log-note">${escapeHTML(l.notes)}</span>` : ''}
            </td>
            <td>
              <span class="stream-chip">
                <i style="background:${color};" aria-hidden="true"></i>
                ${escapeHTML(l.stream)}
              </span>
            </td>
            <td><strong>${Number(l.bags)}</strong> bags</td>
            <td class="wt-kg-val">${Number(l.weightKg).toFixed(1)} kg</td>
            <td>${escapeHTML(l.loggedBy || 'Organizer')}</td>
            <td class="td-right">
              <button type="button" class="task-del" data-del-log="${escapeHTML(l.id)}" aria-label="Delete waste log" title="Remove log">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/></svg>
              </button>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  function renderAll() {
    populateSelects();
    updateKPIs();
    renderDonutAndBars();
    renderCampaignProgress();
    renderTable();
  }

  // Form submit
  logForm.addEventListener('submit', (e) => {
    e.preventDefault();
    alertBox.hidden = true;

    const campaign = campSelect.value;
    const stream = streamSelect.value;
    const date = dateInput.value || todayISO;
    const weightKg = Number(weightInput.value);
    const bags = Number(bagsInput.value);
    const notes = notesInput.value.trim();

    if (!campaign || !weightKg || weightKg <= 0 || !bags || bags < 1) {
      alertBox.textContent = 'Please select a campaign and enter valid weight (kg) and bag count.';
      alertBox.hidden = false;
      return;
    }

    logs.unshift({
      id: `wl-${Date.now()}`,
      date,
      campaign,
      stream,
      bags: Math.round(bags),
      weightKg: Number(weightKg.toFixed(1)),
      loggedBy: currentUser,
      notes,
    });
    saveJSON(LOGS_KEY, logs);
    weightInput.value = '';
    bagsInput.value = '';
    notesInput.value = '';
    renderAll();
    showToast(`Logged ${bags} bags (${weightKg.toFixed(1)} kg ${stream}) for ${campaign}!`);
  });

  // Quick "+ Log" from campaign progress cards
  progressGridEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-log-camp]');
    if (!btn) return;
    campSelect.value = btn.dataset.logCamp;
    document.getElementById('wt-log-section').scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => weightInput.focus(), 250);
  });

  document.getElementById('wt-focus-log-btn').addEventListener('click', () => {
    document.getElementById('wt-log-section').scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => weightInput.focus(), 250);
  });

  // Delete log entry
  tbody.addEventListener('click', (e) => {
    const delBtn = e.target.closest('[data-del-log]');
    if (!delBtn) return;
    logs = logs.filter((l) => l.id !== delBtn.dataset.delLog);
    saveJSON(LOGS_KEY, logs);
    renderAll();
    showToast('Waste collection log removed.');
  });

  // Table filters
  filterCampEl.addEventListener('change', (e) => {
    filterCamp = e.target.value;
    renderTable();
  });
  filterStreamEl.addEventListener('change', (e) => {
    filterStream = e.target.value;
    renderTable();
  });

  // CSV export
  document.getElementById('wt-export-btn').addEventListener('click', () => {
    const csvEsc = (v) => `"${String(v || '').replace(/"/g, '""')}"`;
    const head = ['Date', 'Campaign', 'Stream', 'Bags', 'Weight (kg)', 'Logged By', 'Notes'];
    const rows = logs.map((l) => [l.date, l.campaign, l.stream, l.bags, l.weightKg, l.loggedBy, l.notes].map(csvEsc).join(','));
    const csv = [head.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cleana-waste-logs.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Exported waste collection logs as CSV.');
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
