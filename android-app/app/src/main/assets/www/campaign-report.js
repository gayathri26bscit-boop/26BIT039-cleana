(() => {
  'use strict';

  const CAMPAIGNS_KEY = 'cleana_campaigns_v1';
  const TASKS_KEY = 'cleana_tasks_v1';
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
    { id: 'camp-riverfront', title: 'Greenbelt Riverfront Drive', category: 'Rivers', dateLabel: 'Jan 2, 2027 · 7:30 AM', location: 'West Bend Trailhead, Greenbelt', organizer: 'Greenbelt Collective', joined: 34, goal: 40, targetBags: 55 },
    { id: 'camp-beach', title: 'Marina Shore Dawn Cleanup', category: 'Beaches', dateLabel: 'Jan 3, 2027 · 6:45 AM', location: 'North Pier Entrance, Marina Shore', organizer: 'Coastal Care Circle', joined: 26, goal: 45, targetBags: 70 },
    { id: 'camp-park', title: 'Maplewood Park Restoration', category: 'Parks', dateLabel: 'Jan 9, 2027 · 8:00 AM', location: 'East Gate Pavilion, Maplewood', organizer: 'Maplewood Trust', joined: 19, goal: 30, targetBags: 35 },
    { id: 'camp-street', title: 'Oakwood Market Lane Sweep', category: 'Streets', dateLabel: 'Jan 16, 2027 · 7:30 AM', location: 'Clocktower Plaza, Oakwood', organizer: 'Civic Spark Crew', joined: 14, goal: 25, targetBags: 30 },
  ];

  const DEFAULT_TASKS = [
    { id: 't1', title: 'Confirm biodegradable waste bags (120 units)', campaign: 'Greenbelt Riverfront Drive', assignee: 'Priya Sharma', due: 'Today', done: true },
    { id: 't2', title: 'Assign Zone A, B & C volunteer leads', campaign: 'Greenbelt Riverfront Drive', assignee: 'Kavya Nair', due: 'Tomorrow', done: true },
    { id: 't3', title: 'Arrange 20L drinking water dispenser', campaign: 'Marina Shore Dawn Cleanup', assignee: 'Rohan Menon', due: 'Jan 2', done: true },
    { id: 't4', title: 'Publish safety & glove checklist link', campaign: 'Maplewood Park Restoration', assignee: 'Devika Rao', due: 'Jan 4', done: true },
    { id: 't5', title: 'Share post-drive waste summary template', campaign: 'Maplewood Park Restoration', assignee: 'Priya Sharma', due: 'Jan 10', done: true },
    { id: 't6', title: 'Coordinate municipal recycling pickup van', campaign: 'Greenbelt Riverfront Drive', assignee: 'Jonas Silva', due: 'Jan 2', done: false },
  ];

  const DEFAULT_LOGS = [
    { id: 'wl1', date: '2026-12-28', campaign: 'Greenbelt Riverfront Drive', stream: 'Plastic', bags: 18, weightKg: 46.5, loggedBy: 'Kavya Nair' },
    { id: 'wl2', date: '2026-12-28', campaign: 'Greenbelt Riverfront Drive', stream: 'Glass & Metal', bags: 9, weightKg: 34.0, loggedBy: 'Rohan Menon' },
    { id: 'wl3', date: '2026-12-28', campaign: 'Greenbelt Riverfront Drive', stream: 'Organic', bags: 11, weightKg: 28.5, loggedBy: 'Priya Sharma' },
    { id: 'wl4', date: '2026-12-29', campaign: 'Marina Shore Dawn Cleanup', stream: 'Plastic', bags: 22, weightKg: 58.0, loggedBy: 'Rohan Menon' },
    { id: 'wl5', date: '2026-12-29', campaign: 'Marina Shore Dawn Cleanup', stream: 'General', bags: 10, weightKg: 26.0, loggedBy: 'Maya Thomas' },
    { id: 'wl6', date: '2026-12-30', campaign: 'Maplewood Park Restoration', stream: 'Paper & Card', bags: 14, weightKg: 31.5, loggedBy: 'Devika Rao' },
    { id: 'wl7', date: '2026-12-30', campaign: 'Maplewood Park Restoration', stream: 'Organic', bags: 12, weightKg: 39.0, loggedBy: 'Priya Sharma' },
  ];

  const loadJSON = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  };

  let campaigns = loadJSON(CAMPAIGNS_KEY, DEFAULT_CAMPAIGNS);
  if (!Array.isArray(campaigns) || campaigns.length === 0) campaigns = [...DEFAULT_CAMPAIGNS];

  let tasks = loadJSON(TASKS_KEY, DEFAULT_TASKS);
  if (!Array.isArray(tasks) || tasks.length === 0) tasks = [...DEFAULT_TASKS];

  let logs = loadJSON(LOGS_KEY, DEFAULT_LOGS);
  if (!Array.isArray(logs) || logs.length === 0) logs = [...DEFAULT_LOGS];

  // DOM References
  const campSelect = document.getElementById('rpt-campaign-select');
  const toastRegion = document.getElementById('toast-region');

  // Populate campaign selector
  campSelect.innerHTML = `<option value="all">All Campaigns Combined</option>${campaigns
    .map((c) => `<option value="${c.title.replace(/"/g, '&quot;')}">${c.title}</option>`)
    .join('')}`;

  document.getElementById('rpt-gen-date').textContent = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  // Profile chip sync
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

  // Mobile sidebar
  const sidebar = document.getElementById('dash-sidebar');
  const sidebarBackdrop = document.getElementById('sidebar-backdrop');
  const sidebarToggle = document.getElementById('sidebar-toggle');
  const sidebarClose = document.getElementById('sidebar-close');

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

  function renderReport() {
    const scope = campSelect.value;
    const isAll = scope === 'all';
    const scopedCamps = isAll ? campaigns : campaigns.filter((c) => c.title === scope);
    const scopedTasks = isAll ? tasks : tasks.filter((t) => t.campaign === scope);
    const scopedLogs = isAll ? logs : logs.filter((l) => l.campaign === scope);

    // Header
    document.getElementById('rpt-title').textContent = isAll ? 'All Campaigns Combined Report' : scope;
    document.getElementById('rpt-organizer').textContent = isAll
      ? 'Cleana Community Network'
      : (scopedCamps[0] && scopedCamps[0].organizer) || 'Cleana Organizer';
    document.getElementById('rpt-location').textContent = isAll
      ? `${campaigns.length} active neighborhoods`
      : (scopedCamps[0] && scopedCamps[0].location) || 'Local drive site';

    // KPIs
    const doneTasks = scopedTasks.filter((t) => t.done);
    const actPct = scopedTasks.length ? Math.round((doneTasks.length / scopedTasks.length) * 100) : 0;

    const totalJoined = scopedCamps.reduce((s, c) => s + Number(c.joined || 0), 0);
    const totalGoal = scopedCamps.reduce((s, c) => s + Number(c.goal || 30), 0);
    const volPct = totalGoal ? Math.round((totalJoined / totalGoal) * 100) : 0;

    const totalKg = scopedLogs.reduce((s, l) => s + Number(l.weightKg || 0), 0);
    const totalBags = scopedLogs.reduce((s, l) => s + Number(l.bags || 0), 0);
    const divertedKg = scopedLogs
      .filter((l) => STREAM_MAP[l.stream] && STREAM_MAP[l.stream].recyclable)
      .reduce((s, l) => s + Number(l.weightKg || 0), 0);
    const divPct = totalKg ? Math.round((divertedKg / totalKg) * 100) : 0;

    document.getElementById('rpt-kpi-activities').textContent = String(doneTasks.length);
    document.getElementById('rpt-kpi-act-pct').textContent = `${actPct}% of ${scopedTasks.length} tasks`;
    document.getElementById('rpt-kpi-vols').textContent = String(totalJoined);
    document.getElementById('rpt-kpi-vol-pct').textContent = `${volPct}% of ${totalGoal} target`;
    document.getElementById('rpt-kpi-kg').textContent = `${totalKg.toFixed(1)} kg`;
    document.getElementById('rpt-kpi-bags').textContent = `${totalBags} bags logged`;
    document.getElementById('rpt-kpi-div').textContent = `${divPct}%`;

    // Waste Donut
    const circ = 2 * Math.PI * 52;
    let offset = 0;
    const totals = STREAMS.map((s) => ({
      ...s,
      kg: scopedLogs.filter((l) => l.stream === s.key).reduce((sum, l) => sum + Number(l.weightKg || 0), 0),
    }));
    document.getElementById('rpt-donut-segs').innerHTML = totals
      .filter((t) => t.kg > 0)
      .map((t) => {
        const len = totalKg ? (t.kg / totalKg) * circ : 0;
        const seg = `<circle cx="70" cy="70" r="52" fill="none" stroke="${t.color}" stroke-width="18" stroke-dasharray="${len.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 70 70)" />`;
        offset += len;
        return seg;
      })
      .join('');
    document.getElementById('rpt-donut-val').textContent = `${totalKg.toFixed(0)} kg`;
    document.getElementById('rpt-waste-badge').textContent = `${totalKg.toFixed(1)} kg`;
    document.getElementById('rpt-legend').innerHTML = totals
      .map((t) => {
        const pct = totalKg ? Math.round((t.kg / totalKg) * 100) : 0;
        return `<li><i style="background:${t.color};"></i><span>${escapeHTML(t.key)}</span><strong>${t.kg.toFixed(1)} kg (${pct}%)</strong></li>`;
      })
      .join('');

    // Volunteer Participation bars
    document.getElementById('rpt-part-badge').textContent = `${volPct}% turnout`;
    document.getElementById('rpt-turnout-list').innerHTML = scopedCamps
      .map((c) => {
        const pct = Math.min(100, Math.round((Number(c.joined || 0) / Math.max(1, Number(c.goal || 30))) * 100));
        return `
          <div class="rt-row">
            <div class="rt-top">
              <span>${escapeHTML(c.title)}</span>
              <strong>${Number(c.joined || 0)} / ${Number(c.goal || 30)} (${pct}%)</strong>
            </div>
            <div class="progress-track"><span class="progress-fill" style="width:${pct}%;"></span></div>
          </div>
        `;
      })
      .join('');

    // Completed Activities list
    document.getElementById('rpt-act-badge').textContent = `${doneTasks.length} completed`;
    document.getElementById('rpt-act-list').innerHTML =
      doneTasks.length === 0
        ? '<li class="rpt-act-item"><span>No completed tasks recorded for this campaign yet.</span></li>'
        : doneTasks
            .map(
              (t) => `
              <li class="rpt-act-item">
                <span class="rpt-check" aria-hidden="true">✓</span>
                <div>
                  <strong>${escapeHTML(t.title)}</strong>
                  <span>${escapeHTML(t.campaign || 'Campaign')} · ${escapeHTML(t.assignee || 'Team')}</span>
                </div>
              </li>
            `
            )
            .join('');

    // Waste Logs Table
    document.getElementById('rpt-waste-tbody').innerHTML =
      scopedLogs.length === 0
        ? '<tr><td colspan="6" style="text-align:center;color:var(--ink-400);">No waste logs recorded yet for this selection.</td></tr>'
        : scopedLogs
            .map(
              (l) => `
              <tr>
                <td>${escapeHTML(l.date || '—')}</td>
                <td><strong>${escapeHTML(l.campaign)}</strong></td>
                <td>${escapeHTML(l.stream)}</td>
                <td>${Number(l.bags)}</td>
                <td><strong>${Number(l.weightKg).toFixed(1)} kg</strong></td>
                <td>${escapeHTML(l.loggedBy || 'Organizer')}</td>
              </tr>
            `
            )
            .join('');
  }

  campSelect.addEventListener('change', renderReport);
  document.getElementById('rpt-print-btn').addEventListener('click', () => window.print());

  document.getElementById('rpt-export-btn').addEventListener('click', () => {
    const scope = campSelect.value;
    const isAll = scope === 'all';
    const scopedLogs = isAll ? logs : logs.filter((l) => l.campaign === scope);
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const head = ['Date', 'Campaign', 'Waste Stream', 'Bags', 'Weight (kg)', 'Logged By'];
    const csv = [
      head.join(','),
      ...scopedLogs.map((l) => [l.date, l.campaign, l.stream, l.bags, l.weightKg, l.loggedBy].map(esc).join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cleana-campaign-report.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Exported campaign report CSV.');
  });

  // Mobile sidebar
  function toggleSidebar(open) {
    sidebar.classList.toggle('open', open);
    sidebarBackdrop.hidden = !open;
  }
  sidebarToggle.addEventListener('click', () => toggleSidebar(true));
  sidebarClose.addEventListener('click', () => toggleSidebar(false));
  sidebarBackdrop.addEventListener('click', () => toggleSidebar(false));

  renderReport();
})();
