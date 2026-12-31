(() => {
  'use strict';

  const CAMPAIGNS_KEY = 'cleana_campaigns_v1';
  const TASKS_KEY = 'cleana_tasks_v1';
  const LOGS_KEY = 'cleana_waste_logs_v1';
  const SESSION_KEY = 'cleana_session_v1';

  const DEFAULT_CAMPAIGNS = [
    { id: 'camp-riverfront', title: 'Greenbelt Riverfront Drive', category: 'Rivers', dateLabel: 'Jan 2 · 7:30 AM', location: 'West Bend Trailhead', joined: 34, goal: 40, targetBags: 55 },
    { id: 'camp-beach', title: 'Marina Shore Dawn Cleanup', category: 'Beaches', dateLabel: 'Jan 3 · 6:45 AM', location: 'North Pier Entrance', joined: 26, goal: 45, targetBags: 70 },
    { id: 'camp-park', title: 'Maplewood Park Restoration', category: 'Parks', dateLabel: 'Jan 9 · 8:00 AM', location: 'East Gate Pavilion', joined: 19, goal: 30, targetBags: 35 },
    { id: 'camp-street', title: 'Oakwood Market Lane Sweep', category: 'Streets', dateLabel: 'Jan 16 · 7:30 AM', location: 'Clocktower Plaza', joined: 14, goal: 25, targetBags: 30 },
    { id: 'camp-creek', title: 'Willow Creek Bank Clear-Up', category: 'Rivers', dateLabel: 'Jan 23 · 8:00 AM', location: 'Stone Bridge Lawn', joined: 22, goal: 35, targetBags: 48 },
    { id: 'camp-meadow', title: 'Banyan Grove Family Cleanup', category: 'Parks', dateLabel: 'Jan 30 · 8:30 AM', location: 'Main Lawn Amphitheatre', joined: 11, goal: 24, targetBags: 28 },
  ];

  const DEFAULT_TASKS = [
    { id: 't1', campaign: 'Greenbelt Riverfront Drive', done: true },
    { id: 't2', campaign: 'Greenbelt Riverfront Drive', done: true },
    { id: 't3', campaign: 'Greenbelt Riverfront Drive', done: false },
    { id: 't4', campaign: 'Marina Shore Dawn Cleanup', done: true },
    { id: 't5', campaign: 'Marina Shore Dawn Cleanup', done: false },
    { id: 't6', campaign: 'Maplewood Park Restoration', done: true },
    { id: 't7', campaign: 'Maplewood Park Restoration', done: true },
    { id: 't8', campaign: 'Oakwood Market Lane Sweep', done: false },
  ];

  const DEFAULT_LOGS = [
    { id: 'wl1', campaign: 'Greenbelt Riverfront Drive', bags: 38, weightKg: 109 },
    { id: 'wl2', campaign: 'Marina Shore Dawn Cleanup', bags: 32, weightKg: 84 },
    { id: 'wl3', campaign: 'Maplewood Park Restoration', bags: 26, weightKg: 70.5 },
    { id: 'wl4', campaign: 'Oakwood Market Lane Sweep', bags: 13, weightKg: 29 },
    { id: 'wl5', campaign: 'Willow Creek Bank Clear-Up', bags: 8, weightKg: 25.5 },
    { id: 'wl6', campaign: 'Banyan Grove Family Cleanup', bags: 6, weightKg: 14 },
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
  if (!Array.isArray(tasks)) tasks = [...DEFAULT_TASKS];

  let logs = loadJSON(LOGS_KEY, DEFAULT_LOGS);
  if (!Array.isArray(logs)) logs = [...DEFAULT_LOGS];

  let activeFilter = 'all';
  let sortMode = 'high';

  const RING_CIRC = 2 * Math.PI * 56; // 351.86

  // DOM References
  const gridEl = document.getElementById('prog-grid');
  const emptyEl = document.getElementById('prog-empty');
  const sortEl = document.getElementById('prog-sort');
  const filterBtns = document.querySelectorAll('[data-p-filter]');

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

  function computeMetrics(c) {
    const volGoal = Math.max(1, Number(c.goal || 30));
    const volJoined = Math.max(0, Number(c.joined || 0));
    const volPct = Math.min(100, Math.round((volJoined / volGoal) * 100));

    const cTasks = tasks.filter((t) => t.campaign === c.title);
    const taskDone = cTasks.filter((t) => t.done).length;
    const taskPct = cTasks.length ? Math.round((taskDone / cTasks.length) * 100) : volPct;

    const bagGoal = Math.max(1, Number(c.targetBags || 40));
    const cLogs = logs.filter((l) => l.campaign === c.title);
    const bagsLogged = cLogs.reduce((s, l) => s + Number(l.bags || 0), 0);
    const kgLogged = cLogs.reduce((s, l) => s + Number(l.weightKg || 0), 0);
    const wastePct = Math.min(100, Math.round((bagsLogged / bagGoal) * 100));

    const overall = Math.round((volPct + taskPct + wastePct) / 3);
    return {
      volJoined,
      volGoal,
      volPct,
      taskDone,
      taskTotal: cTasks.length,
      taskPct,
      bagsLogged,
      bagGoal,
      kgLogged,
      wastePct,
      overall,
    };
  }

  function renderRollup(enriched) {
    const totalVolJ = enriched.reduce((s, e) => s + e.m.volJoined, 0);
    const totalVolG = enriched.reduce((s, e) => s + e.m.volGoal, 0);
    const volPct = totalVolG ? Math.min(100, Math.round((totalVolJ / totalVolG) * 100)) : 0;

    const totalTaskD = tasks.filter((t) => t.done).length;
    const taskPct = tasks.length ? Math.round((totalTaskD / tasks.length) * 100) : 0;

    const totalBags = enriched.reduce((s, e) => s + e.m.bagsLogged, 0);
    const totalBagGoal = enriched.reduce((s, e) => s + e.m.bagGoal, 0);
    const wastePct = totalBagGoal ? Math.min(100, Math.round((totalBags / totalBagGoal) * 100)) : 0;

    const avgOverall = Math.round((volPct + taskPct + wastePct) / 3);

    const arc = document.getElementById('ov-ring-arc');
    arc.style.strokeDasharray = String(RING_CIRC);
    arc.style.strokeDashoffset = String(RING_CIRC * (1 - avgOverall / 100));
    document.getElementById('ov-ring-pct').textContent = `${avgOverall}%`;
    document.getElementById('side-avg-pct').textContent = `${avgOverall}%`;
    document.getElementById('ov-total-badge').textContent = `${campaigns.length} active campaigns`;

    document.getElementById('ov-vol-pct').textContent = `${volPct}% (${totalVolJ}/${totalVolG})`;
    document.getElementById('ov-vol-bar').style.width = `${volPct}%`;

    document.getElementById('ov-task-pct').textContent = `${taskPct}% (${totalTaskD}/${tasks.length})`;
    document.getElementById('ov-task-bar').style.width = `${taskPct}%`;

    document.getElementById('ov-waste-pct').textContent = `${wastePct}% (${totalBags}/${totalBagGoal} bags)`;
    document.getElementById('ov-waste-bar').style.width = `${wastePct}%`;
  }

  function render() {
    const allEnriched = campaigns.map((c) => ({ c, m: computeMetrics(c) }));
    renderRollup(allEnriched);

    let list = allEnriched.filter((e) => activeFilter === 'all' || e.c.category === activeFilter);
    if (sortMode === 'high') list.sort((a, b) => b.m.overall - a.m.overall);
    else if (sortMode === 'low') list.sort((a, b) => a.m.overall - b.m.overall);
    else list.sort((a, b) => a.c.title.localeCompare(b.c.title));

    if (list.length === 0) {
      gridEl.innerHTML = '';
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;
    gridEl.innerHTML = list
      .map(({ c, m }) => {
        const stCls = m.overall >= 80 ? 'pgs-complete' : m.overall >= 45 ? 'pgs-high' : 'pgs-mid';
        const stTxt = m.overall >= 80 ? 'Nearly complete' : m.overall >= 45 ? 'On track' : 'Getting started';
        const taskLabel = m.taskTotal ? `${m.taskDone}/${m.taskTotal} done` : 'No tasks linked';

        return `
          <article class="pg-card">
            <div class="pg-head">
              <div class="pg-title-wrap">
                <span class="badge badge-soft">${escapeHTML(c.category)}</span>
                <h3>${escapeHTML(c.title)}</h3>
                <p>${escapeHTML(c.dateLabel || 'Upcoming')} · ${escapeHTML(c.location || '')}</p>
              </div>
              <div class="pg-pct-badge">
                <strong>${m.overall}%</strong>
                <span>complete</span>
              </div>
            </div>

            <div class="pg-overall-wrap">
              <div class="progress-track">
                <span class="progress-fill" style="width:${m.overall}%;"></span>
              </div>
              <div class="pg-status-row">
                <span class="pg-status-pill ${stCls}">${stTxt}</span>
                <span>${m.kgLogged.toFixed(1)} kg waste logged</span>
              </div>
            </div>

            <div class="pg-metrics">
              <div class="pg-m-row">
                <div class="pg-m-top">
                  <span>Volunteers (${m.volJoined}/${m.volGoal})</span>
                  <strong>${m.volPct}%</strong>
                </div>
                <div class="progress-track">
                  <span class="progress-fill" style="width:${m.volPct}%;"></span>
                </div>
              </div>

              <div class="pg-m-row">
                <div class="pg-m-top">
                  <span>Tasks (${taskLabel})</span>
                  <strong>${m.taskPct}%</strong>
                </div>
                <div class="progress-track">
                  <span class="progress-fill bar-mid" style="width:${m.taskPct}%;"></span>
                </div>
              </div>

              <div class="pg-m-row">
                <div class="pg-m-top">
                  <span>Waste goal (${m.bagsLogged}/${m.bagGoal} bags)</span>
                  <strong>${m.wastePct}%</strong>
                </div>
                <div class="progress-track">
                  <span class="progress-fill bar-deep" style="width:${m.wastePct}%;"></span>
                </div>
              </div>
            </div>

            <div class="pg-foot">
              <a href="campaign-details.html?id=${encodeURIComponent(c.id)}" class="btn btn-outline btn-sm">View details</a>
              <div class="pg-foot-links">
                <a href="tasks.html" class="btn btn-ghost btn-sm">Tasks</a>
                <a href="waste-tracker.html" class="btn btn-primary btn-sm">Log waste</a>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.pFilter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      render();
    });
  });

  sortEl.addEventListener('change', (e) => {
    sortMode = e.target.value;
    render();
  });

  // Mobile sidebar
  function toggleSidebar(open) {
    sidebar.classList.toggle('open', open);
    sidebarBackdrop.hidden = !open;
  }
  sidebarToggle.addEventListener('click', () => toggleSidebar(true));
  sidebarClose.addEventListener('click', () => toggleSidebar(false));
  sidebarBackdrop.addEventListener('click', () => toggleSidebar(false));

  render();
})();
