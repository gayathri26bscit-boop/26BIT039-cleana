(() => {
  'use strict';

  const TASKS_KEY = 'cleana_tasks_v1';
  const VOLUNTEERS_KEY = 'cleana_volunteers_v1';
  const CAMPAIGNS_KEY = 'cleana_campaigns_v1';
  const SESSION_KEY = 'cleana_session_v1';

  const DEFAULT_CAMPAIGNS = [
    { id: 'camp-riverfront', title: 'Greenbelt Riverfront Drive' },
    { id: 'camp-beach', title: 'Marina Shore Dawn Cleanup' },
    { id: 'camp-park', title: 'Maplewood Park Restoration' },
    { id: 'camp-street', title: 'Oakwood Market Lane Sweep' },
    { id: 'camp-creek', title: 'Willow Creek Bank Clear-Up' },
    { id: 'camp-meadow', title: 'Banyan Grove Family Cleanup' },
  ];

  const DEFAULT_VOLUNTEERS = [
    { id: 'v-kavya', name: 'Kavya Nair', campaign: 'Greenbelt Riverfront Drive', availability: 'Weekends' },
    { id: 'v-rohan', name: 'Rohan Menon', campaign: 'Marina Shore Dawn Cleanup', availability: 'Early mornings' },
    { id: 'v-priya', name: 'Priya Sharma', campaign: 'Greenbelt Riverfront Drive', availability: 'Flexible' },
    { id: 'v-devika', name: 'Devika Rao', campaign: 'Maplewood Park Restoration', availability: 'Weekends' },
    { id: 'v-jonas', name: 'Jonas Silva', campaign: 'Oakwood Market Lane Sweep', availability: 'Early mornings' },
    { id: 'v-arjun', name: 'Arjun Verma', campaign: 'Willow Creek Bank Clear-Up', availability: 'Flexible' },
  ];

  const DEFAULT_TASKS = [
    { id: 't1', title: 'Confirm biodegradable waste bags (120 units)', campaign: 'Greenbelt Riverfront Drive', zone: 'Check-in Gate', assignee: 'Priya Sharma', due: '2027-01-01', priority: 'High', notes: 'Store extra roll in Zone A crate', done: true },
    { id: 't2', title: 'Assign Zone A, B & C volunteer leads', campaign: 'Greenbelt Riverfront Drive', zone: 'Zone A', assignee: 'Kavya Nair', due: '2027-01-01', priority: 'High', notes: 'Share emergency contact sheet', done: true },
    { id: 't3', title: 'Arrange 20L drinking water dispenser', campaign: 'Marina Shore Dawn Cleanup', zone: 'Check-in Gate', assignee: 'Rohan Menon', due: '2027-01-02', priority: 'Normal', notes: 'Place under shade canopy', done: true },
    { id: 't4', title: 'Publish safety & glove checklist link', campaign: 'Maplewood Park Restoration', zone: 'Zone B', assignee: 'Devika Rao', due: '2027-01-04', priority: 'Low', notes: '', done: true },
    { id: 't5', title: 'Coordinate municipal recycling pickup van', campaign: 'Greenbelt Riverfront Drive', zone: 'Check-in Gate', assignee: 'Jonas Silva', due: '2027-01-02', priority: 'High', notes: 'Confirm 10:00 AM arrival window', done: false },
    { id: 't6', title: 'Print QR check-in sheet for south gate', campaign: 'Greenbelt Riverfront Drive', zone: 'Zone C', assignee: 'Kavya Nair', due: '2027-01-02', priority: 'Normal', notes: '2 laminated copies', done: false },
    { id: 't7', title: 'Restock first-aid kit & hi-vis safety vests', campaign: 'Marina Shore Dawn Cleanup', zone: 'Zone A', assignee: 'Rohan Menon', due: '2027-01-03', priority: 'High', notes: 'Check antiseptic wipes', done: false },
    { id: 't8', title: 'Share post-drive waste summary template', campaign: 'Maplewood Park Restoration', zone: 'Check-in Gate', assignee: 'Priya Sharma', due: '2027-01-10', priority: 'Low', notes: '', done: true },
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
      // Ignore storage quota errors
    }
  };

  let campaigns = loadJSON(CAMPAIGNS_KEY, DEFAULT_CAMPAIGNS);
  if (!Array.isArray(campaigns) || campaigns.length === 0) campaigns = [...DEFAULT_CAMPAIGNS];

  let volunteers = loadJSON(VOLUNTEERS_KEY, DEFAULT_VOLUNTEERS);
  if (!Array.isArray(volunteers) || volunteers.length === 0) volunteers = [...DEFAULT_VOLUNTEERS];

  let tasks = loadJSON(TASKS_KEY, DEFAULT_TASKS);
  if (!Array.isArray(tasks) || tasks.length === 0) tasks = [...DEFAULT_TASKS];

  let statusFilter = 'all';
  let campFilter = 'all';
  let prioFilter = 'all';
  let searchQuery = '';

  // DOM References
  const form = document.getElementById('ta-assign-form');
  const alertBox = document.getElementById('ta-alert');
  const titleInput = document.getElementById('ta-title');
  const volSelect = document.getElementById('ta-volunteer');
  const campSelect = document.getElementById('ta-campaign');
  const prioSelect = document.getElementById('ta-priority');
  const zoneSelect = document.getElementById('ta-zone');
  const dueInput = document.getElementById('ta-due');
  const notesInput = document.getElementById('ta-notes');

  const workloadList = document.getElementById('workload-list');
  const tbody = document.getElementById('ta-tbody');
  const emptyEl = document.getElementById('ta-empty');
  const countLabel = document.getElementById('ta-count-label');
  const searchInput = document.getElementById('ta-search');
  const filterCampEl = document.getElementById('ta-filter-campaign');
  const filterPrioEl = document.getElementById('ta-filter-priority');
  const statusBtns = document.querySelectorAll('[data-status-filter]');
  const toastRegion = document.getElementById('toast-region');

  // KPIs
  const kpiTotal = document.getElementById('ta-kpi-total');
  const kpiPending = document.getElementById('ta-kpi-pending');
  const kpiHighPill = document.getElementById('ta-kpi-high-pill');
  const kpiCompleted = document.getElementById('ta-kpi-completed');
  const kpiPctPill = document.getElementById('ta-kpi-pct-pill');
  const kpiVols = document.getElementById('ta-kpi-vols');
  const kpiUnassignedPill = document.getElementById('ta-kpi-unassigned-pill');
  const sidePendingCount = document.getElementById('side-pending-count');

  // Set default due date to 3 days from now
  const defaultDue = new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0];
  dueInput.value = defaultDue;

  // Sidebar mobile toggle
  const sidebar = document.getElementById('dash-sidebar');
  const sidebarBackdrop = document.getElementById('sidebar-backdrop');
  const sidebarToggle = document.getElementById('sidebar-toggle');
  const sidebarClose = document.getElementById('sidebar-close');

  function makeInitials(name) {
    const parts = String(name || 'AD').trim().split(/[\s._-]+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return String(parts[0] || 'AD').slice(0, 2).toUpperCase();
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

  function formatDue(raw) {
    if (!raw) return 'Upcoming';
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
      const [y, m, d] = raw.split('-').map(Number);
      return new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
    return raw;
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

  function taskMatchesName(taskAssignee, volName) {
    const a = String(taskAssignee || '').trim().toLowerCase();
    const n = String(volName || '').trim().toLowerCase();
    if (!a || !n) return false;
    if (a === n) return true;
    const vf = n.split(/\s+/)[0];
    const tf = a.split(/\s+/)[0];
    const vl = n.split(/\s+/)[1] || '';
    const tl = a.split(/\s+/)[1] || '';
    return vf === tf && (!tl || vl.startsWith(tl.replace('.', '')));
  }

  function populateSelects() {
    const volNames = Array.from(new Set(volunteers.map((v) => v.name)));
    const prevVol = volSelect.value;
    volSelect.innerHTML = volNames.map((n) => `<option value="${escapeHTML(n)}">${escapeHTML(n)}</option>`).join('');
    if (volNames.includes(prevVol)) volSelect.value = prevVol;

    const campTitles = Array.from(new Set(campaigns.map((c) => c.title)));
    const prevCamp = campSelect.value;
    campSelect.innerHTML = campTitles.map((t) => `<option value="${escapeHTML(t)}">${escapeHTML(t)}</option>`).join('');
    if (campTitles.includes(prevCamp)) campSelect.value = prevCamp;

    const prevFCamp = filterCampEl.value;
    filterCampEl.innerHTML = `<option value="all">All campaigns</option>${campTitles
      .map((t) => `<option value="${escapeHTML(t)}">${escapeHTML(t)}</option>`)
      .join('')}`;
    if (campTitles.includes(prevFCamp)) filterCampEl.value = prevFCamp;
  }

  function updateKPIs() {
    const total = tasks.length;
    const done = tasks.filter((t) => t.done).length;
    const pending = total - done;
    const highPending = tasks.filter((t) => !t.done && t.priority === 'High').length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    const available = volunteers.filter((v) => !tasks.some((t) => !t.done && taskMatchesName(t.assignee, v.name))).length;

    kpiTotal.textContent = String(total);
    kpiPending.textContent = String(pending);
    kpiHighPill.textContent = highPending > 0 ? `${highPending} high priority` : 'All on track';
    kpiCompleted.textContent = String(done);
    kpiPctPill.textContent = `${pct}% complete`;
    kpiVols.textContent = String(volunteers.length);
    kpiUnassignedPill.textContent = `${available} available`;
    sidePendingCount.textContent = String(pending);
  }

  function renderWorkload() {
    const counts = volunteers.map((v) => {
      const assigned = tasks.filter((t) => taskMatchesName(t.assignee, v.name));
      const pending = assigned.filter((t) => !t.done).length;
      return { vol: v, total: assigned.length, pending };
    });
    const maxPending = Math.max(3, ...counts.map((c) => c.pending));

    workloadList.innerHTML = counts
      .map((c, idx) => {
        const pct = Math.min(100, Math.round((c.pending / maxPending) * 100));
        return `
          <li class="wl-item">
            <div class="wl-top">
              <span class="wl-avatar ${idx % 2 === 1 ? 'alt' : ''}" aria-hidden="true">${escapeHTML(makeInitials(c.vol.name))}</span>
              <div class="wl-info">
                <strong>${escapeHTML(c.vol.name)}</strong>
                <span>${c.pending} pending · ${c.total} total</span>
              </div>
              <button type="button" class="wl-pick-btn" data-pick-vol="${escapeHTML(c.vol.name)}">Select</button>
            </div>
            <div class="wl-bar"><span style="width: ${pct}%;"></span></div>
          </li>
        `;
      })
      .join('');
  }

  function renderTable() {
    const q = searchQuery.trim().toLowerCase();
    const volNames = Array.from(new Set(volunteers.map((v) => v.name)));

    const filtered = tasks.filter((t) => {
      const statusOk =
        statusFilter === 'all' ||
        (statusFilter === 'pending' && !t.done) ||
        (statusFilter === 'completed' && t.done);
      const campOk = campFilter === 'all' || t.campaign === campFilter;
      const prioOk = prioFilter === 'all' || t.priority === prioFilter;
      const textOk =
        !q ||
        t.title.toLowerCase().includes(q) ||
        (t.assignee || '').toLowerCase().includes(q) ||
        (t.campaign || '').toLowerCase().includes(q) ||
        (t.zone || '').toLowerCase().includes(q);
      return statusOk && campOk && prioOk && textOk;
    });

    countLabel.textContent = `${filtered.length} ${filtered.length === 1 ? 'activity' : 'activities'}`;

    if (filtered.length === 0) {
      tbody.innerHTML = '';
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;
    tbody.innerHTML = filtered
      .map((t) => {
        const prioCls = t.priority === 'High' ? 'prio-high' : t.priority === 'Low' ? 'prio-low' : 'prio-normal';
        const matchedOption = volNames.find((n) => taskMatchesName(t.assignee, n)) || t.assignee;
        const optionsList = volNames.includes(matchedOption) ? volNames : [matchedOption, ...volNames];

        return `
          <tr class="${t.done ? 'ta-row-done' : ''}">
            <td>
              <label class="task-check-wrap" aria-label="Toggle status for ${escapeHTML(t.title)}">
                <input type="checkbox" data-toggle-task="${escapeHTML(t.id)}" ${t.done ? 'checked' : ''} />
                <span class="task-box" aria-hidden="true"></span>
              </label>
            </td>
            <td>
              <span class="ta-task-title">${escapeHTML(t.title)}</span>
              ${t.notes ? `<span class="ta-task-note">${escapeHTML(t.notes)}</span>` : ''}
            </td>
            <td>
              <select class="inline-assignee" data-reassign-task="${escapeHTML(t.id)}" aria-label="Reassign volunteer for ${escapeHTML(t.title)}">
                ${optionsList
                  .map(
                    (n) => `<option value="${escapeHTML(n)}" ${n === matchedOption ? 'selected' : ''}>${escapeHTML(n)}</option>`
                  )
                  .join('')}
              </select>
            </td>
            <td>
              <div>${escapeHTML(t.campaign)}</div>
              <span class="ta-zone-badge">${escapeHTML(t.zone || 'General')}</span>
            </td>
            <td>${escapeHTML(formatDue(t.due))}</td>
            <td><span class="priority-pill ${prioCls}">${escapeHTML(t.priority)}</span></td>
            <td class="td-right">
              <button type="button" class="task-del" data-del-task="${escapeHTML(t.id)}" aria-label="Delete task ${escapeHTML(t.title)}" title="Delete task">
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
    renderWorkload();
    renderTable();
  }

  // Template chips fill activity input
  document.querySelectorAll('[data-tpl]').forEach((chip) => {
    chip.addEventListener('click', () => {
      titleInput.value = chip.dataset.tpl;
      titleInput.focus();
    });
  });

  // Workload quick-select volunteer
  workloadList.addEventListener('click', (e) => {
    const pick = e.target.closest('[data-pick-vol]');
    if (!pick) return;
    volSelect.value = pick.dataset.pickVol;
    titleInput.focus();
    showToast(`Selected ${pick.dataset.pickVol} for the next assignment.`);
  });

  // Assign new task submit
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    alertBox.hidden = true;

    const title = titleInput.value.trim();
    const assignee = volSelect.value;
    const campaign = campSelect.value;
    const priority = prioSelect.value;
    const zone = zoneSelect.value;
    const due = dueInput.value || defaultDue;
    const notes = notesInput.value.trim();

    if (title.length < 3) {
      alertBox.textContent = 'Please enter a cleanup activity description (at least 3 characters).';
      alertBox.hidden = false;
      titleInput.focus();
      return;
    }

    tasks.unshift({
      id: `t-${Date.now()}`,
      title,
      assignee,
      campaign,
      priority,
      zone,
      due,
      notes,
      done: false,
    });
    saveJSON(TASKS_KEY, tasks);

    form.reset();
    dueInput.value = defaultDue;
    populateSelects();
    updateKPIs();
    renderWorkload();
    renderTable();
    showToast(`Assigned "${title}" to ${assignee}!`);
  });

  // Inline table interactions
  tbody.addEventListener('change', (e) => {
    const toggle = e.target.closest('[data-toggle-task]');
    if (toggle) {
      const task = tasks.find((t) => t.id === toggle.dataset.toggleTask);
      if (!task) return;
      task.done = toggle.checked;
      saveJSON(TASKS_KEY, tasks);
      updateKPIs();
      renderWorkload();
      renderTable();
      showToast(task.done ? `Completed: "${task.title}"` : `Reopened: "${task.title}"`);
      return;
    }

    const reassign = e.target.closest('[data-reassign-task]');
    if (reassign) {
      const task = tasks.find((t) => t.id === reassign.dataset.reassignTask);
      if (!task) return;
      task.assignee = reassign.value;
      saveJSON(TASKS_KEY, tasks);
      updateKPIs();
      renderWorkload();
      showToast(`Reassigned "${task.title}" to ${reassign.value}.`);
    }
  });

  tbody.addEventListener('click', (e) => {
    const delBtn = e.target.closest('[data-del-task]');
    if (!delBtn) return;
    const target = tasks.find((t) => t.id === delBtn.dataset.delTask);
    tasks = tasks.filter((t) => t.id !== delBtn.dataset.delTask);
    saveJSON(TASKS_KEY, tasks);
    updateKPIs();
    renderWorkload();
    renderTable();
    if (target) showToast(`Deleted "${target.title}".`);
  });

  // Filters
  statusBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      statusFilter = btn.dataset.statusFilter;
      statusBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderTable();
    });
  });

  filterCampEl.addEventListener('change', (e) => {
    campFilter = e.target.value;
    renderTable();
  });

  filterPrioEl.addEventListener('change', (e) => {
    prioFilter = e.target.value;
    renderTable();
  });

  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderTable();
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
