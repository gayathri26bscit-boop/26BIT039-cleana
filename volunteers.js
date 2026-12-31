(() => {
  'use strict';

  const VOLUNTEERS_KEY = 'cleana_volunteers_v1';
  const TASKS_KEY = 'cleana_tasks_v1';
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
    {
      id: 'v-kavya',
      name: 'Kavya Nair',
      email: 'kavya.nair@example.com',
      phone: '+91 98401 22418',
      address: '14 Riverbend Lane, Greenbelt, Chennai 600028',
      campaign: 'Greenbelt Riverfront Drive',
      availability: 'Weekends',
    },
    {
      id: 'v-rohan',
      name: 'Rohan Menon',
      email: 'rohan.menon@example.com',
      phone: '+91 98842 71054',
      address: '27 Sea Breeze Ave, Marina Shore, Chennai 600004',
      campaign: 'Marina Shore Dawn Cleanup',
      availability: 'Early mornings',
    },
    {
      id: 'v-priya',
      name: 'Priya Sharma',
      email: 'priya.sharma@example.com',
      phone: '+91 97910 38291',
      address: '88 Parkview Residency, Maplewood, Chennai 600041',
      campaign: 'Greenbelt Riverfront Drive',
      availability: 'Flexible',
    },
    {
      id: 'v-devika',
      name: 'Devika Rao',
      email: 'devika.rao@example.com',
      phone: '+91 94440 65120',
      address: '9 Elm Street, Oakwood, Chennai 600018',
      campaign: 'Maplewood Park Restoration',
      availability: 'Weekends',
    },
    {
      id: 'v-jonas',
      name: 'Jonas Silva',
      email: 'jonas.silva@example.com',
      phone: '+91 98409 44102',
      address: '52 Clocktower Cross, Oakwood, Chennai 600017',
      campaign: 'Oakwood Market Lane Sweep',
      availability: 'Early mornings',
    },
    {
      id: 'v-arjun',
      name: 'Arjun Verma',
      email: 'arjun.verma@example.com',
      phone: '+91 99620 83145',
      address: '6 Stone Bridge Road, Northside, Chennai 600011',
      campaign: 'Willow Creek Bank Clear-Up',
      availability: 'Flexible',
    },
  ];

  const DEFAULT_TASKS = [
    { id: 't1', title: 'Confirm biodegradable waste bags (120 units)', campaign: 'Greenbelt Riverfront Drive', assignee: 'Priya Sharma', due: 'Today', priority: 'High', done: true },
    { id: 't2', title: 'Assign Zone A, B & C volunteer leads', campaign: 'Greenbelt Riverfront Drive', assignee: 'Kavya Nair', due: 'Tomorrow', priority: 'High', done: true },
    { id: 't3', title: 'Arrange 20L drinking water dispenser', campaign: 'Marina Shore Dawn Cleanup', assignee: 'Rohan Menon', due: 'Jan 2', priority: 'Normal', done: true },
    { id: 't4', title: 'Publish safety & glove checklist link', campaign: 'Maplewood Park Restoration', assignee: 'Devika Rao', due: 'Jan 4', priority: 'Low', done: true },
    { id: 't5', title: 'Coordinate municipal recycling pickup van', campaign: 'Greenbelt Riverfront Drive', assignee: 'Jonas Silva', due: 'Jan 2', priority: 'High', done: false },
    { id: 't6', title: 'Print QR check-in sheet for south gate', campaign: 'Greenbelt Riverfront Drive', assignee: 'Kavya Nair', due: 'Jan 2', priority: 'Normal', done: false },
    { id: 't7', title: 'Restock first-aid kit & hi-vis vests', campaign: 'Marina Shore Dawn Cleanup', assignee: 'Rohan Menon', due: 'Jan 3', priority: 'High', done: false },
    { id: 't8', title: 'Share post-drive waste summary template', campaign: 'Maplewood Park Restoration', assignee: 'Priya Sharma', due: 'Jan 10', priority: 'Low', done: true },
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

  // Hydrate volunteers and ensure existing entries from register-volunteer.html keep full contact fields
  let volunteers = loadJSON(VOLUNTEERS_KEY, DEFAULT_VOLUNTEERS);
  if (!Array.isArray(volunteers) || volunteers.length === 0) {
    volunteers = [...DEFAULT_VOLUNTEERS];
  } else {
    volunteers = volunteers.map((v, i) => ({
      id: v.id || `v-${i}`,
      name: v.name || 'Volunteer',
      email: v.email || `${(v.name || 'volunteer').toLowerCase().replace(/[^a-z0-9]/g, '.')}@example.com`,
      phone: v.phone || 'Not provided',
      address: v.address || 'Local neighborhood member',
      campaign: v.campaign || campaigns[0].title,
      availability: v.availability || 'Weekends',
    }));
  }

  let tasks = loadJSON(TASKS_KEY, DEFAULT_TASKS);
  if (!Array.isArray(tasks) || tasks.length === 0) tasks = [...DEFAULT_TASKS];

  let statusFilter = 'all';
  let campaignFilter = 'all';
  let searchQuery = '';
  let activeDetailVolId = null;

  // Match assignee flexibly (full name or first-name/abbreviated matches from dashboard.js)
  function taskMatchesVolunteer(task, vol) {
    const a = String(task.assignee || '').trim().toLowerCase();
    const n = String(vol.name || '').trim().toLowerCase();
    if (!a || !n) return false;
    if (a === n) return true;
    const volFirst = n.split(/\s+/)[0];
    const taskFirst = a.split(/\s+/)[0];
    const volLast = n.split(/\s+/)[1] || '';
    const taskLast = a.split(/\s+/)[1] || '';
    if (volFirst === taskFirst && (!taskLast || volLast.startsWith(taskLast.replace('.', '')))) {
      return true;
    }
    return false;
  }

  function getVolunteerTasks(vol) {
    return tasks.filter((t) => taskMatchesVolunteer(t, vol));
  }

  // DOM References
  const tbody = document.getElementById('vm-tbody');
  const emptyEl = document.getElementById('vm-empty');
  const searchInput = document.getElementById('vm-search');
  const campFilterEl = document.getElementById('vm-campaign-filter');
  const filterBtns = document.querySelectorAll('[data-vol-filter]');
  const resultCountEl = document.getElementById('vm-result-count');
  const toastRegion = document.getElementById('toast-region');

  // KPIs
  const kpiTotal = document.getElementById('vm-kpi-total');
  const kpiTotalPill = document.getElementById('vm-kpi-total-pill');
  const kpiAssigned = document.getElementById('vm-kpi-assigned');
  const kpiDonePill = document.getElementById('vm-kpi-done-pill');
  const kpiPending = document.getElementById('vm-kpi-pending');
  const kpiHighPill = document.getElementById('vm-kpi-high-pill');
  const kpiUnassigned = document.getElementById('vm-kpi-unassigned');
  const kpiUnassignedPill = document.getElementById('vm-kpi-unassigned-pill');
  const sideVolCount = document.getElementById('side-vol-count');

  // Modals
  const addVolModal = document.getElementById('add-vol-modal');
  const assignTaskModal = document.getElementById('assign-task-modal');
  const detailModal = document.getElementById('vol-detail-modal');
  const addVolForm = document.getElementById('add-vol-form');
  const assignTaskForm = document.getElementById('assign-task-form');
  const avError = document.getElementById('av-error');
  const atError = document.getElementById('at-error');

  // Sidebar mobile toggle
  const sidebar = document.getElementById('dash-sidebar');
  const sidebarBackdrop = document.getElementById('sidebar-backdrop');
  const sidebarToggle = document.getElementById('sidebar-toggle');
  const sidebarClose = document.getElementById('sidebar-close');

  // Populate session profile chip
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

  function populateCampaignSelects() {
    const campTitles = Array.from(
      new Set([
        ...campaigns.map((c) => c.title),
        ...volunteers.map((v) => v.campaign).filter(Boolean),
      ])
    );

    const prev = campFilterEl.value;
    campFilterEl.innerHTML = `<option value="all">All campaigns</option>${campTitles
      .map((t) => `<option value="${escapeHTML(t)}">${escapeHTML(t)}</option>`)
      .join('')}`;
    if (campTitles.includes(prev)) campFilterEl.value = prev;

    const modalOpts = campTitles.map((t) => `<option value="${escapeHTML(t)}">${escapeHTML(t)}</option>`).join('');
    document.getElementById('av-campaign').innerHTML = modalOpts;
    document.getElementById('at-campaign').innerHTML = modalOpts;
  }

  function updateKPIs() {
    const totalVols = volunteers.length;
    const assignedTasksAll = volunteers.flatMap((v) => getVolunteerTasks(v));
    const uniqueTaskIds = new Set(assignedTasksAll.map((t) => t.id));
    const uniqueTasks = tasks.filter((t) => uniqueTaskIds.has(t.id));

    const doneCount = uniqueTasks.filter((t) => t.done).length;
    const pendingCount = uniqueTasks.length - doneCount;
    const highCount = uniqueTasks.filter((t) => !t.done && t.priority === 'High').length;
    const unassignedCount = volunteers.filter((v) => getVolunteerTasks(v).length === 0).length;

    kpiTotal.textContent = String(totalVols);
    kpiTotalPill.textContent = `${new Set(volunteers.map((v) => v.campaign)).size} campaigns`;
    sideVolCount.textContent = String(totalVols);

    kpiAssigned.textContent = String(uniqueTasks.length);
    kpiDonePill.textContent = `${doneCount} completed`;

    kpiPending.textContent = String(pendingCount);
    kpiHighPill.textContent = highCount > 0 ? `${highCount} high priority` : 'All on track';

    kpiUnassigned.textContent = String(unassignedCount);
    kpiUnassignedPill.textContent = unassignedCount === 0 ? 'Everyone assigned' : 'Ready to assign';
  }

  function renderTable() {
    const q = searchQuery.trim().toLowerCase();
    const filtered = volunteers.filter((v) => {
      const vTasks = getVolunteerTasks(v);
      const pending = vTasks.filter((t) => !t.done);
      const statusOk =
        statusFilter === 'all' ||
        (statusFilter === 'pending' && pending.length > 0) ||
        (statusFilter === 'unassigned' && vTasks.length === 0) ||
        (statusFilter === 'completed' && vTasks.length > 0 && pending.length === 0);

      const campOk = campaignFilter === 'all' || v.campaign === campaignFilter;

      const textOk =
        !q ||
        v.name.toLowerCase().includes(q) ||
        v.email.toLowerCase().includes(q) ||
        v.phone.toLowerCase().includes(q) ||
        v.address.toLowerCase().includes(q) ||
        v.campaign.toLowerCase().includes(q) ||
        vTasks.some((t) => t.title.toLowerCase().includes(q));

      return statusOk && campOk && textOk;
    });

    resultCountEl.textContent = `${filtered.length} ${filtered.length === 1 ? 'volunteer' : 'volunteers'}`;

    if (filtered.length === 0) {
      tbody.innerHTML = '';
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;
    tbody.innerHTML = filtered
      .map((v, idx) => {
        const vTasks = getVolunteerTasks(v);
        const tasksHTML =
          vTasks.length === 0
            ? '<span class="vm-no-tasks">No tasks assigned yet</span>'
            : vTasks
                .map((t) => {
                  const prioCls = t.priority === 'High' ? 'prio-high' : t.priority === 'Low' ? 'prio-low' : 'prio-normal';
                  return `
                    <button type="button" class="vm-task-chip ${t.done ? 'done' : ''}" data-toggle-task="${escapeHTML(t.id)}" title="${escapeHTML(t.title)} — click to toggle status">
                      <span class="vm-chip-dot" aria-hidden="true"></span>
                      <span class="vm-chip-txt">${escapeHTML(t.title)}</span>
                      <span class="vm-chip-prio ${prioCls}">${escapeHTML(t.priority)}</span>
                    </button>
                  `;
                })
                .join('');

        return `
          <tr>
            <td>
              <div class="vm-person">
                <span class="vm-avatar ${idx % 2 === 1 ? 'alt' : ''}" aria-hidden="true">${escapeHTML(makeInitials(v.name))}</span>
                <div>
                  <button type="button" class="vm-name-btn" data-detail-vol="${escapeHTML(v.id)}">${escapeHTML(v.name)}</button>
                  <div class="vm-person-meta">
                    <span class="vm-avail-tag">${escapeHTML(v.availability)}</span>
                    <span>${escapeHTML(v.campaign)}</span>
                  </div>
                </div>
              </div>
            </td>
            <td>
              <div class="vm-contact">
                <span class="vm-contact-line">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                  <a href="mailto:${escapeHTML(v.email)}">${escapeHTML(v.email)}</a>
                </span>
                <span class="vm-contact-line">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                  <a href="tel:${escapeHTML(v.phone.replace(/[^+\d]/g, ''))}">${escapeHTML(v.phone)}</a>
                </span>
                <span class="vm-addr">${escapeHTML(v.address)}</span>
              </div>
            </td>
            <td>
              <div class="vm-tasks">${tasksHTML}</div>
            </td>
            <td class="td-right">
              <div class="vm-row-actions">
                <button type="button" class="tbl-btn" data-assign-vol="${escapeHTML(v.id)}">+ Assign task</button>
                <div class="vm-act-row">
                  <button type="button" class="vm-icon-btn" data-detail-vol="${escapeHTML(v.id)}" aria-label="View details for ${escapeHTML(v.name)}" title="View profile">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>
                  </button>
                  <button type="button" class="vm-icon-btn del" data-del-vol="${escapeHTML(v.id)}" aria-label="Remove ${escapeHTML(v.name)}" title="Remove volunteer">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/></svg>
                  </button>
                </div>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  function renderAll() {
    populateCampaignSelects();
    updateKPIs();
    renderTable();
  }

  // Modal helpers
  function openModal(modal) {
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeAllModals() {
    addVolModal.hidden = true;
    assignTaskModal.hidden = true;
    detailModal.hidden = true;
    avError.hidden = true;
    atError.hidden = true;
    document.body.style.overflow = '';
    activeDetailVolId = null;
  }

  function openAssignModal(vol) {
    document.getElementById('at-vol-id').value = vol.id;
    document.getElementById('assign-target-label').textContent = `Assigning to: ${vol.name}`;
    const campSel = document.getElementById('at-campaign');
    if (Array.from(campSel.options).some((o) => o.value === vol.campaign)) {
      campSel.value = vol.campaign;
    }
    document.getElementById('at-title').value = '';
    openModal(assignTaskModal);
    setTimeout(() => document.getElementById('at-title').focus(), 40);
  }

  function openDetailModal(vol) {
    activeDetailVolId = vol.id;
    document.getElementById('vd-avatar').textContent = makeInitials(vol.name);
    document.getElementById('vd-name').textContent = vol.name;
    document.getElementById('vd-availability').textContent = vol.availability;
    document.getElementById('vd-email').textContent = vol.email;
    document.getElementById('vd-phone').textContent = vol.phone;
    document.getElementById('vd-address').textContent = vol.address;
    document.getElementById('vd-campaign').textContent = vol.campaign;

    const listEl = document.getElementById('vd-task-list');
    const vTasks = getVolunteerTasks(vol);
    if (vTasks.length === 0) {
      listEl.innerHTML = '<li><span>No tasks assigned yet.</span><span class="vm-no-tasks">Unassigned</span></li>';
    } else {
      listEl.innerHTML = vTasks
        .map(
          (t) => `
          <li>
            <span>${t.done ? '✓ ' : '○ '}${escapeHTML(t.title)}</span>
            <span class="badge ${t.done ? 'badge-soft' : 'badge-white'}">${t.done ? 'Done' : escapeHTML(t.priority)}</span>
          </li>
        `
        )
        .join('');
    }
    openModal(detailModal);
  }

  // Table delegation
  tbody.addEventListener('click', (e) => {
    const toggleBtn = e.target.closest('[data-toggle-task]');
    if (toggleBtn) {
      const task = tasks.find((t) => t.id === toggleBtn.dataset.toggleTask);
      if (!task) return;
      task.done = !task.done;
      saveJSON(TASKS_KEY, tasks);
      updateKPIs();
      renderTable();
      showToast(task.done ? `Marked "${task.title}" as completed.` : `Reopened "${task.title}".`);
      return;
    }

    const assignBtn = e.target.closest('[data-assign-vol]');
    if (assignBtn) {
      const vol = volunteers.find((v) => v.id === assignBtn.dataset.assignVol);
      if (vol) openAssignModal(vol);
      return;
    }

    const detailBtn = e.target.closest('[data-detail-vol]');
    if (detailBtn) {
      const vol = volunteers.find((v) => v.id === detailBtn.dataset.detailVol);
      if (vol) openDetailModal(vol);
      return;
    }

    const delBtn = e.target.closest('[data-del-vol]');
    if (delBtn) {
      const vol = volunteers.find((v) => v.id === delBtn.dataset.delVol);
      volunteers = volunteers.filter((v) => v.id !== delBtn.dataset.delVol);
      saveJSON(VOLUNTEERS_KEY, volunteers);
      renderAll();
      if (vol) showToast(`Removed ${vol.name} from the roster.`);
    }
  });

  // Modal triggers
  document.getElementById('open-add-vol-btn').addEventListener('click', () => {
    addVolForm.reset();
    openModal(addVolModal);
    setTimeout(() => document.getElementById('av-name').focus(), 40);
  });

  document.getElementById('vd-assign-btn').addEventListener('click', () => {
    const vol = volunteers.find((v) => v.id === activeDetailVolId);
    closeAllModals();
    if (vol) openAssignModal(vol);
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeAllModals);
  });
  [addVolModal, assignTaskModal, detailModal].forEach((m) => {
    m.addEventListener('click', (e) => {
      if (e.target === m) closeAllModals();
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllModals();
  });

  // Add Volunteer submit
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  addVolForm.addEventListener('submit', (e) => {
    e.preventDefault();
    avError.hidden = true;

    const name = document.getElementById('av-name').value.trim();
    const email = document.getElementById('av-email').value.trim().toLowerCase();
    const phone = document.getElementById('av-phone').value.trim();
    const address = document.getElementById('av-address').value.trim();
    const campaign = document.getElementById('av-campaign').value;
    const availability = document.getElementById('av-availability').value;

    if (name.length < 2 || !emailRegex.test(email) || phone.replace(/\D/g, '').length < 7 || address.length < 5) {
      avError.textContent = 'Please provide a valid name, email, phone number (7+ digits), and address.';
      avError.hidden = false;
      return;
    }

    volunteers.unshift({
      id: `v-${Date.now()}`,
      name,
      email,
      phone,
      address,
      campaign,
      availability,
      timeAgo: 'Just now',
    });
    saveJSON(VOLUNTEERS_KEY, volunteers);
    closeAllModals();
    renderAll();
    showToast(`Added ${name} to volunteer directory!`);
  });

  // Assign Task submit
  assignTaskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    atError.hidden = true;

    const volId = document.getElementById('at-vol-id').value;
    const vol = volunteers.find((v) => v.id === volId);
    const title = document.getElementById('at-title').value.trim();
    const campaign = document.getElementById('at-campaign').value;
    const due = document.getElementById('at-due').value.trim() || 'Upcoming';
    const priority = document.getElementById('at-priority').value;

    if (!vol || title.length < 3) {
      atError.textContent = 'Please enter a clear task description (at least 3 characters).';
      atError.hidden = false;
      return;
    }

    tasks.unshift({
      id: `t-${Date.now()}`,
      title,
      campaign,
      assignee: vol.name,
      due,
      priority,
      done: false,
    });
    saveJSON(TASKS_KEY, tasks);
    closeAllModals();
    updateKPIs();
    renderTable();
    showToast(`Assigned "${title}" to ${vol.name}.`);
  });

  // Filters & search
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      statusFilter = btn.dataset.volFilter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderTable();
    });
  });

  campFilterEl.addEventListener('change', (e) => {
    campaignFilter = e.target.value;
    renderTable();
  });

  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderTable();
  });

  // CSV Export
  document.getElementById('export-csv-btn').addEventListener('click', () => {
    const csvEscape = (val) => `"${String(val || '').replace(/"/g, '""')}"`;
    const header = ['Name', 'Email', 'Phone', 'Address', 'Campaign', 'Availability', 'Assigned Tasks'];
    const rows = volunteers.map((v) => {
      const taskSummary = getVolunteerTasks(v)
        .map((t) => `${t.title} [${t.done ? 'Done' : 'Pending'}]`)
        .join('; ');
      return [v.name, v.email, v.phone, v.address, v.campaign, v.availability, taskSummary].map(csvEscape).join(',');
    });
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cleana-volunteers.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Exported volunteer contact sheet as CSV.');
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
