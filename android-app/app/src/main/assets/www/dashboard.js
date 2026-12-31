(() => {
  'use strict';

  const CAMPAIGNS_KEY = 'cleana_campaigns_v1';
  const TASKS_KEY = 'cleana_tasks_v1';
  const SESSION_KEY = 'cleana_session_v1';

  const DEFAULT_CAMPAIGNS = [
    {
      id: 'camp-riverfront',
      title: 'Greenbelt Riverfront Drive',
      category: 'Rivers',
      dateLabel: 'This Saturday · 7:30 AM',
      location: 'West Bend Trailhead, Greenbelt',
      organizer: 'Greenbelt Collective',
      joined: 34,
      goal: 40,
      targetBags: 55,
      image: 'assets/campaign-river.jpg',
    },
    {
      id: 'camp-beach',
      title: 'Marina Shore Dawn Cleanup',
      category: 'Beaches',
      dateLabel: 'This Sunday · 6:45 AM',
      location: 'North Pier Entrance, Marina Shore',
      organizer: 'Coastal Care Circle',
      joined: 26,
      goal: 45,
      targetBags: 70,
      image: 'assets/campaign-beach.jpg',
    },
    {
      id: 'camp-park',
      title: 'Maplewood Park Restoration',
      category: 'Parks',
      dateLabel: 'Next Saturday · 8:00 AM',
      location: 'East Gate Pavilion, Maplewood',
      organizer: 'Maplewood Trust',
      joined: 19,
      goal: 30,
      targetBags: 35,
      image: 'assets/campaign-park.jpg',
    },
    {
      id: 'camp-street',
      title: 'Oakwood Market Lane Sweep',
      category: 'Streets',
      dateLabel: 'Jan 16 · 7:30 AM',
      location: 'Clocktower Plaza, Oakwood',
      organizer: 'Civic Spark Crew',
      joined: 14,
      goal: 25,
      targetBags: 30,
      image: 'assets/hero-cleanup.jpg',
    },
    {
      id: 'camp-creek',
      title: 'Willow Creek Bank Clear-Up',
      category: 'Rivers',
      dateLabel: 'Jan 23 · 8:00 AM',
      location: 'Stone Bridge Lawn, Northside',
      organizer: 'Friends of Willow Creek',
      joined: 22,
      goal: 35,
      targetBags: 48,
      image: 'assets/campaign-river.jpg',
    },
    {
      id: 'camp-meadow',
      title: 'Banyan Grove Family Cleanup',
      category: 'Parks',
      dateLabel: 'Jan 30 · 8:30 AM',
      location: 'Main Lawn Amphitheatre, Banyan Grove',
      organizer: 'Green Roots Youth',
      joined: 11,
      goal: 24,
      targetBags: 28,
      image: 'assets/campaign-park.jpg',
    },
  ];

  const DEFAULT_TASKS = [
    { id: 't1', title: 'Confirm biodegradable waste bags (120 units)', campaign: 'Greenbelt Riverfront Drive', assignee: 'Priya S.', due: 'Today', priority: 'High', done: true },
    { id: 't2', title: 'Assign Zone A, B & C volunteer leads', campaign: 'Greenbelt Riverfront Drive', assignee: 'Kavya N.', due: 'Tomorrow', priority: 'High', done: true },
    { id: 't3', title: 'Arrange 20L drinking water dispenser', campaign: 'Marina Shore Dawn Cleanup', assignee: 'Rohan M.', due: 'Jan 2', priority: 'Normal', done: true },
    { id: 't4', title: 'Publish safety & glove checklist link', campaign: 'Maplewood Park Restoration', assignee: 'Devika R.', due: 'Jan 4', priority: 'Low', done: true },
    { id: 't5', title: 'Coordinate municipal recycling pickup van', campaign: 'Greenbelt Riverfront Drive', assignee: 'Jonas S.', due: 'Jan 2', priority: 'High', done: false },
    { id: 't6', title: 'Pick up 18 long-reach litter grabbers', campaign: 'Marina Shore Dawn Cleanup', assignee: 'Maya T.', due: 'Jan 3', priority: 'High', done: false },
    { id: 't7', title: 'Print QR check-in sheet for south gate', campaign: 'Oakwood Market Lane Sweep', assignee: 'Ananya K.', due: 'Jan 12', priority: 'Normal', done: false },
    { id: 't8', title: 'Restock first-aid kit & hi-vis safety vests', campaign: 'Willow Creek Bank Clear-Up', assignee: 'Arjun V.', due: 'Jan 18', priority: 'Normal', done: false },
    { id: 't9', title: 'Share post-drive waste summary template', campaign: 'Maplewood Park Restoration', assignee: 'Priya S.', due: 'Jan 10', priority: 'Low', done: true },
    { id: 't10', title: 'Confirm café partner refreshments drop-off', campaign: 'Oakwood Market Lane Sweep', assignee: 'Meera P.', due: 'Jan 15', priority: 'Low', done: false },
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

  let tasks = loadJSON(TASKS_KEY, DEFAULT_TASKS);
  if (!Array.isArray(tasks) || tasks.length === 0) tasks = [...DEFAULT_TASKS];

  let taskFilter = 'all';
  let searchQuery = '';

  const RING_CIRCUMFERENCE = 2 * Math.PI * 54; // 339.292

  // DOM References
  const taskListEl = document.getElementById('task-list');
  const taskEmptyEl = document.getElementById('task-empty');
  const taskFilterBtns = document.querySelectorAll('[data-task-filter]');
  const addTaskForm = document.getElementById('add-task-form');
  const taskCampSelect = document.getElementById('new-task-campaign');
  const dashSearch = document.getElementById('dash-search');
  const campTbody = document.getElementById('campaigns-tbody');
  const campEmpty = document.getElementById('campaigns-empty');
  const toastRegion = document.getElementById('toast-region');

  // KPIs
  const kpiCampaigns = document.getElementById('kpi-campaigns');
  const kpiCampaignsPill = document.getElementById('kpi-campaigns-pill');
  const kpiVolunteers = document.getElementById('kpi-volunteers');
  const kpiVolunteersPill = document.getElementById('kpi-volunteers-pill');
  const kpiVolunteersMeta = document.getElementById('kpi-volunteers-meta');
  const kpiCompleted = document.getElementById('kpi-completed');
  const kpiCompletedPill = document.getElementById('kpi-completed-pill');
  const kpiPending = document.getElementById('kpi-pending');
  const kpiPendingPill = document.getElementById('kpi-pending-pill');
  const sidePendingCount = document.getElementById('side-pending-count');

  // Ring
  const ringProgress = document.getElementById('ring-progress');
  const ringPct = document.getElementById('ring-pct');
  const ringRatioBadge = document.getElementById('ring-ratio-badge');
  const ringDoneCount = document.getElementById('ring-done-count');
  const ringPendingCount = document.getElementById('ring-pending-count');

  // Sidebar & Modals
  const sidebar = document.getElementById('dash-sidebar');
  const sidebarBackdrop = document.getElementById('sidebar-backdrop');
  const sidebarToggle = document.getElementById('sidebar-toggle');
  const sidebarClose = document.getElementById('sidebar-close');
  const campModal = document.getElementById('dash-camp-modal');
  const openCampModalBtn = document.getElementById('open-camp-modal-btn');
  const closeCampModalBtn = document.getElementById('close-camp-modal');
  const cancelCampModalBtn = document.getElementById('cancel-camp-modal');
  const dashCreateForm = document.getElementById('dash-create-form');
  const dashFormError = document.getElementById('dash-form-error');

  // Date & Session Greeting
  const dashDateEl = document.getElementById('dash-date');
  if (dashDateEl) {
    dashDateEl.textContent = new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }

  function makeInitials(name) {
    const parts = String(name || 'CL').trim().split(/[\s._-]+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return String(parts[0] || 'CL').slice(0, 2).toUpperCase();
  }

  const session = loadJSON(SESSION_KEY, null);
  if (session && session.username) {
    document.getElementById('dash-greeting').textContent = `Welcome back, ${session.username}`;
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

  function syncCampaignSelect() {
    taskCampSelect.innerHTML = campaigns
      .map((c) => `<option value="${escapeHTML(c.title)}">${escapeHTML(c.title)}</option>`)
      .join('');
  }

  function updateKPIs() {
    const totalCampaigns = campaigns.length;
    const uniqueCats = new Set(campaigns.map((c) => c.category)).size;
    const totalVolunteers = campaigns.reduce((sum, c) => sum + Number(c.joined || 0), 0);
    const totalSpots = campaigns.reduce((sum, c) => sum + Number(c.goal || 0), 0);
    const capacityPct = totalSpots ? Math.round((totalVolunteers / totalSpots) * 100) : 0;

    const totalTasks = tasks.length;
    const completedCount = tasks.filter((t) => t.done).length;
    const pendingCount = totalTasks - completedCount;
    const highPending = tasks.filter((t) => !t.done && t.priority === 'High').length;
    const donePct = totalTasks ? Math.round((completedCount / totalTasks) * 100) : 0;

    kpiCampaigns.textContent = totalCampaigns.toLocaleString('en-US');
    kpiCampaignsPill.textContent = `${uniqueCats} ${uniqueCats === 1 ? 'category' : 'categories'}`;

    kpiVolunteers.textContent = totalVolunteers.toLocaleString('en-US');
    kpiVolunteersPill.textContent = `${capacityPct}% capacity`;
    kpiVolunteersMeta.textContent = `of ${totalSpots.toLocaleString('en-US')} total spots`;

    kpiCompleted.textContent = completedCount.toLocaleString('en-US');
    kpiCompletedPill.textContent = `${donePct}% done`;

    kpiPending.textContent = pendingCount.toLocaleString('en-US');
    kpiPendingPill.textContent = highPending > 0 ? `${highPending} high priority` : 'All on track';
    sidePendingCount.textContent = String(pendingCount);

    // Update SVG Ring
    const offset = RING_CIRCUMFERENCE * (1 - donePct / 100);
    ringProgress.style.strokeDasharray = String(RING_CIRCUMFERENCE);
    ringProgress.style.strokeDashoffset = String(offset);
    ringPct.textContent = `${donePct}%`;
    ringRatioBadge.textContent = `${completedCount} / ${totalTasks}`;
    ringDoneCount.textContent = String(completedCount);
    ringPendingCount.textContent = String(pendingCount);
  }

  function renderTasks() {
    const q = searchQuery.trim().toLowerCase();
    const filtered = tasks.filter((t) => {
      const statusOk =
        taskFilter === 'all' ||
        (taskFilter === 'completed' && t.done) ||
        (taskFilter === 'pending' && !t.done);
      const searchOk =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.campaign.toLowerCase().includes(q) ||
        t.assignee.toLowerCase().includes(q);
      return statusOk && searchOk;
    });

    if (filtered.length === 0) {
      taskListEl.innerHTML = '';
      taskEmptyEl.hidden = false;
      return;
    }

    taskEmptyEl.hidden = true;
    taskListEl.innerHTML = filtered
      .map((t) => {
        const prioClass = t.priority === 'High' ? 'prio-high' : t.priority === 'Low' ? 'prio-low' : 'prio-normal';
        return `
          <li class="task-item ${t.done ? 'done' : ''}">
            <label class="task-check-wrap" aria-label="Mark task ${escapeHTML(t.title)} as ${t.done ? 'pending' : 'completed'}">
              <input type="checkbox" data-toggle-task="${escapeHTML(t.id)}" ${t.done ? 'checked' : ''} />
              <span class="task-box" aria-hidden="true"></span>
            </label>
            <div class="task-body">
              <span class="task-title">${escapeHTML(t.title)}</span>
              <div class="task-sub">
                <span class="task-camp-tag">${escapeHTML(t.campaign)}</span>
                <span>·</span>
                <span>${escapeHTML(t.assignee)}</span>
                <span>·</span>
                <span>Due ${escapeHTML(t.due)}</span>
              </div>
            </div>
            <span class="priority-pill ${prioClass}">${escapeHTML(t.priority)}</span>
            <button class="task-del" type="button" data-del-task="${escapeHTML(t.id)}" aria-label="Delete task">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/></svg>
            </button>
          </li>
        `;
      })
      .join('');
  }

  function renderCampaignsTable() {
    const q = searchQuery.trim().toLowerCase();
    const filtered = campaigns.filter((c) => {
      return (
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
      );
    });

    if (filtered.length === 0) {
      campTbody.innerHTML = '';
      campEmpty.hidden = false;
      return;
    }

    campEmpty.hidden = true;
    campTbody.innerHTML = filtered
      .map((c) => {
        const pct = Math.min(100, Math.round((c.joined / c.goal) * 100));
        const left = Math.max(0, c.goal - c.joined);
        const statusCls = left === 0 ? 'st-full' : left <= 8 ? 'st-fast' : 'st-open';
        const statusTxt = left === 0 ? 'Full' : left <= 8 ? 'Filling fast' : 'Open';
        return `
          <tr>
            <td>
              <a class="tbl-camp-name" href="campaign-details.html?id=${encodeURIComponent(c.id)}">${escapeHTML(c.title)}</a>
              <span class="tbl-camp-loc">${escapeHTML(c.location)}</span>
            </td>
            <td><span class="badge badge-soft">${escapeHTML(c.category)}</span></td>
            <td>${escapeHTML(c.dateLabel || 'Upcoming')}</td>
            <td class="tbl-vol-cell">
              <div class="tbl-vol-meta">${c.joined} <span>/ ${c.goal}</span></div>
              <div class="tbl-bar"><span style="width: ${pct}%;"></span></div>
            </td>
            <td><span class="status-chip ${statusCls}">${statusTxt}</span></td>
            <td class="td-right">
              <button class="tbl-btn" type="button" data-add-vol="${escapeHTML(c.id)}" ${left === 0 ? 'disabled' : ''}>+1 volunteer</button>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  function renderAll() {
    updateKPIs();
    renderTasks();
    renderCampaignsTable();
    syncCampaignSelect();
  }

  // Task events
  taskListEl.addEventListener('change', (e) => {
    const cb = e.target.closest('[data-toggle-task]');
    if (!cb) return;
    const task = tasks.find((t) => t.id === cb.dataset.toggleTask);
    if (!task) return;
    task.done = cb.checked;
    saveJSON(TASKS_KEY, tasks);
    updateKPIs();
    renderTasks();
    showToast(task.done ? `Completed: "${task.title}"` : `Moved back to pending: "${task.title}"`);
  });

  taskListEl.addEventListener('click', (e) => {
    const delBtn = e.target.closest('[data-del-task]');
    if (!delBtn) return;
    const target = tasks.find((t) => t.id === delBtn.dataset.delTask);
    tasks = tasks.filter((t) => t.id !== delBtn.dataset.delTask);
    saveJSON(TASKS_KEY, tasks);
    updateKPIs();
    renderTasks();
    if (target) showToast(`Removed task "${target.title}".`);
  });

  addTaskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const titleInput = document.getElementById('new-task-title');
    const title = titleInput.value.trim();
    if (!title) {
      titleInput.focus();
      showToast('Please enter a task title first.');
      return;
    }
    const newTask = {
      id: `t-${Date.now()}`,
      title,
      campaign: taskCampSelect.value || (campaigns[0] && campaigns[0].title) || 'General',
      assignee: (session && session.username) || 'Organizer',
      due: 'Upcoming',
      priority: document.getElementById('new-task-priority').value,
      done: false,
    };
    tasks.unshift(newTask);
    saveJSON(TASKS_KEY, tasks);
    titleInput.value = '';
    if (taskFilter === 'completed') {
      taskFilter = 'all';
      taskFilterBtns.forEach((b) => {
        const active = b.dataset.taskFilter === 'all';
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
    }
    updateKPIs();
    renderTasks();
    showToast(`Added pending task: "${title}"`);
  });

  taskFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      taskFilter = btn.dataset.taskFilter;
      taskFilterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderTasks();
    });
  });

  // Quick register +1 volunteer in table
  campTbody.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add-vol]');
    if (!btn) return;
    const camp = campaigns.find((c) => c.id === btn.dataset.addVol);
    if (!camp || camp.joined >= camp.goal) return;
    camp.joined += 1;
    saveJSON(CAMPAIGNS_KEY, campaigns);
    updateKPIs();
    renderCampaignsTable();
    showToast(`Registered a volunteer for ${camp.title}.`);
  });

  // Live Search
  dashSearch.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderTasks();
    renderCampaignsTable();
  });

  // Create campaign modal
  const dateInput = document.getElementById('d-date');
  if (dateInput) dateInput.value = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];

  function openCampModal() {
    campModal.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => document.getElementById('d-title').focus(), 40);
  }
  function closeCampModal() {
    campModal.hidden = true;
    document.body.style.overflow = '';
    dashFormError.hidden = true;
  }

  openCampModalBtn.addEventListener('click', openCampModal);
  closeCampModalBtn.addEventListener('click', closeCampModal);
  cancelCampModalBtn.addEventListener('click', closeCampModal);
  campModal.addEventListener('click', (e) => {
    if (e.target === campModal) closeCampModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !campModal.hidden) closeCampModal();
  });

  dashCreateForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = dashCreateForm.title.value.trim();
    const category = dashCreateForm.category.value;
    const dateISO = dashCreateForm.date.value;
    const location = dashCreateForm.location.value.trim();
    const goal = Number(dashCreateForm.goal.value);
    const targetBags = Number(dashCreateForm.bags.value);

    if (!title || !location || !dateISO || goal < 5 || targetBags < 5) {
      dashFormError.textContent = 'Please complete all fields with volunteer and bag goals of at least 5.';
      dashFormError.hidden = false;
      return;
    }

    const [y, m, d] = dateISO.split('-').map(Number);
    const dateLabel = new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' · 8:00 AM';

    const imageByCat = {
      Parks: 'assets/campaign-park.jpg',
      Beaches: 'assets/campaign-beach.jpg',
      Rivers: 'assets/campaign-river.jpg',
      Streets: 'assets/hero-cleanup.jpg',
    };

    campaigns.unshift({
      id: `camp-${Date.now()}`,
      title,
      category,
      dateISO,
      dateLabel,
      location,
      organizer: (session && session.username) || 'Cleana Organizer',
      joined: 1,
      goal,
      targetBags,
      image: imageByCat[category] || 'assets/hero-cleanup.jpg',
      description: `Community-led ${category.toLowerCase()} cleanup drive meeting at ${location}.`,
    });

    saveJSON(CAMPAIGNS_KEY, campaigns);
    dashCreateForm.reset();
    if (dateInput) dateInput.value = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];
    closeCampModal();
    renderAll();
    showToast(`Created campaign "${title}"!`);
  });

  // Mobile Sidebar Drawer
  function toggleSidebar(open) {
    sidebar.classList.toggle('open', open);
    sidebarBackdrop.hidden = !open;
  }
  sidebarToggle.addEventListener('click', () => toggleSidebar(true));
  sidebarClose.addEventListener('click', () => toggleSidebar(false));
  sidebarBackdrop.addEventListener('click', () => toggleSidebar(false));
  document.querySelectorAll('.side-link').forEach((link) => {
    link.addEventListener('click', () => {
      if (link.getAttribute('href').startsWith('#')) {
        document.querySelectorAll('.side-link').forEach((l) => l.classList.remove('active'));
        link.classList.add('active');
      }
      toggleSidebar(false);
    });
  });

  renderAll();
})();
