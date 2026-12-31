(() => {
  'use strict';

  const CAMPAIGNS_KEY = 'cleana_campaigns_v1';
  const VOLUNTEERS_KEY = 'cleana_volunteers_v1';
  const COMPLAINTS_KEY = 'cleana_complaints_v1';
  const WASTE_KEY = 'cleana_waste_logs_v1';
  const TASKS_KEY = 'cleana_tasks_v1';
  const SESSION_KEY = 'cleana_session_v1';

  const DEFAULT_CAMPAIGNS = [
    { id: 'camp-riverfront', title: 'Greenbelt Riverfront Drive', category: 'Rivers', dateLabel: 'Jan 2 · 7:30 AM', location: 'West Bend Trailhead', joined: 34, goal: 40, targetBags: 55 },
    { id: 'camp-beach', title: 'Marina Shore Dawn Cleanup', category: 'Beaches', dateLabel: 'Jan 3 · 6:45 AM', location: 'North Pier Entrance', joined: 26, goal: 45, targetBags: 70 },
    { id: 'camp-park', title: 'Maplewood Park Restoration', category: 'Parks', dateLabel: 'Jan 9 · 8:00 AM', location: 'East Gate Pavilion', joined: 19, goal: 30, targetBags: 35 },
    { id: 'camp-street', title: 'Oakwood Market Lane Sweep', category: 'Streets', dateLabel: 'Jan 16 · 7:30 AM', location: 'Clocktower Plaza', joined: 14, goal: 25, targetBags: 30 },
  ];

  const DEFAULT_VOLUNTEERS = [
    { id: 'v-kavya', name: 'Kavya Nair', email: 'kavya.nair@example.com', phone: '+91 98401 22418', address: '14 Riverbend Lane, Greenbelt', campaign: 'Greenbelt Riverfront Drive', availability: 'Weekends' },
    { id: 'v-rohan', name: 'Rohan Menon', email: 'rohan.menon@example.com', phone: '+91 98842 71054', address: '27 Sea Breeze Ave, Marina Shore', campaign: 'Marina Shore Dawn Cleanup', availability: 'Early mornings' },
    { id: 'v-priya', name: 'Priya Sharma', email: 'priya.sharma@example.com', phone: '+91 97910 38291', address: '88 Parkview Residency, Maplewood', campaign: 'Greenbelt Riverfront Drive', availability: 'Flexible' },
    { id: 'v-devika', name: 'Devika Rao', email: 'devika.rao@example.com', phone: '+91 94440 65120', address: '9 Elm Street, Oakwood', campaign: 'Maplewood Park Restoration', availability: 'Weekends' },
  ];

  const DEFAULT_COMPLAINTS = [
    { id: 'CLN-1042', title: 'Plastic waste pile near West Bridge steps', category: 'Park / river waste', severity: 'High', location: 'West Bend Trailhead, Greenbelt', status: 'In Review', votes: 14 },
    { id: 'CLN-1041', title: 'Overflowing market bins on corner lane', category: 'Overflowing bins', severity: 'Medium', location: 'Clocktower Plaza, Oakwood', status: 'Submitted', votes: 9 },
    { id: 'CLN-1039', title: 'Blocked stormwater grate after rain', category: 'Blocked drain', severity: 'High', location: 'East Gate Road, Maplewood', status: 'Resolved', votes: 18 },
  ];

  const DEFAULT_WASTE = [
    { id: 'wl1', date: '2026-12-28', campaign: 'Greenbelt Riverfront Drive', stream: 'Plastic', bags: 18, weightKg: 46.5, loggedBy: 'Kavya Nair' },
    { id: 'wl2', date: '2026-12-29', campaign: 'Marina Shore Dawn Cleanup', stream: 'Plastic', bags: 22, weightKg: 58.0, loggedBy: 'Rohan Menon' },
    { id: 'wl3', date: '2026-12-30', campaign: 'Maplewood Park Restoration', stream: 'Organic', bags: 12, weightKg: 39.0, loggedBy: 'Priya Sharma' },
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
      // Ignore quota issues
    }
  };

  let campaigns = loadJSON(CAMPAIGNS_KEY, DEFAULT_CAMPAIGNS);
  if (!Array.isArray(campaigns) || campaigns.length === 0) campaigns = [...DEFAULT_CAMPAIGNS];

  let volunteers = loadJSON(VOLUNTEERS_KEY, DEFAULT_VOLUNTEERS);
  if (!Array.isArray(volunteers) || volunteers.length === 0) volunteers = [...DEFAULT_VOLUNTEERS];

  let complaints = loadJSON(COMPLAINTS_KEY, DEFAULT_COMPLAINTS);
  if (!Array.isArray(complaints) || complaints.length === 0) complaints = [...DEFAULT_COMPLAINTS];

  let wasteLogs = loadJSON(WASTE_KEY, DEFAULT_WASTE);
  if (!Array.isArray(wasteLogs)) wasteLogs = [...DEFAULT_WASTE];

  let tasks = loadJSON(TASKS_KEY, []);
  if (!Array.isArray(tasks)) tasks = [];

  let activeTab = 'campaigns';
  let searchQuery = '';

  // DOM References
  const tabBtns = document.querySelectorAll('[data-tab]');
  const panes = {
    campaigns: document.getElementById('pane-campaigns'),
    volunteers: document.getElementById('pane-volunteers'),
    complaints: document.getElementById('pane-complaints'),
    reports: document.getElementById('pane-reports'),
  };
  const searchInput = document.getElementById('adm-search');
  const searchWrap = document.getElementById('adm-search-wrap');
  const toastRegion = document.getElementById('toast-region');

  // Mobile sidebar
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
    document.getElementById('profile-sub').textContent = session.email || 'Admin';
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

  function updateKPIs() {
    const openComplaints = complaints.filter((c) => c.status !== 'Resolved').length;
    const resolvedComplaints = complaints.length - openComplaints;
    const totalKg = wasteLogs.reduce((s, l) => s + Number(l.weightKg || 0), 0);

    document.getElementById('adm-kpi-camps').textContent = String(campaigns.length);
    document.getElementById('adm-kpi-camps-pill').textContent = `${new Set(campaigns.map((c) => c.category)).size} categories`;

    document.getElementById('adm-kpi-vols').textContent = String(volunteers.length);
    document.getElementById('adm-kpi-vols-pill').textContent = `${tasks.filter((t) => !t.done).length} pending tasks`;

    document.getElementById('adm-kpi-complaints').textContent = String(openComplaints);
    document.getElementById('adm-kpi-comp-pill').textContent = `${resolvedComplaints} resolved`;

    document.getElementById('adm-kpi-waste').textContent = `${totalKg.toFixed(1)} kg`;
    document.getElementById('adm-kpi-waste-pill').textContent = `${wasteLogs.length} logs recorded`;
  }

  function renderCampaigns() {
    const q = searchQuery.trim().toLowerCase();
    const list = campaigns.filter((c) => !q || c.title.toLowerCase().includes(q) || (c.location || '').toLowerCase().includes(q) || (c.category || '').toLowerCase().includes(q));
    document.getElementById('adm-camps-tbody').innerHTML = list
      .map((c) => {
        const left = Math.max(0, Number(c.goal || 30) - Number(c.joined || 0));
        const stCls = left === 0 ? 'st-full' : left <= 8 ? 'st-fast' : 'st-open';
        const stTxt = left === 0 ? 'Full' : left <= 8 ? 'Filling fast' : 'Open';
        return `
          <tr>
            <td>
              <a class="tbl-camp-name" href="campaign-details.html?id=${encodeURIComponent(c.id)}">${escapeHTML(c.title)}</a>
              <span class="tbl-camp-loc">${escapeHTML(c.location || '')}</span>
            </td>
            <td><span class="badge badge-soft">${escapeHTML(c.category)}</span></td>
            <td>${escapeHTML(c.dateLabel || 'Upcoming')}</td>
            <td><strong>${Number(c.joined || 0)}</strong> / ${Number(c.goal || 30)}</td>
            <td><span class="status-chip ${stCls}">${stTxt}</span></td>
            <td class="td-right">
              <div class="adm-row-actions">
                <a class="tbl-btn" href="campaign-details.html?id=${encodeURIComponent(c.id)}">View</a>
                <button type="button" class="task-del" data-del-camp="${escapeHTML(c.id)}" aria-label="Delete campaign">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/></svg>
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  function renderVolunteers() {
    const q = searchQuery.trim().toLowerCase();
    const list = volunteers.filter((v) => !q || v.name.toLowerCase().includes(q) || (v.email || '').toLowerCase().includes(q) || (v.campaign || '').toLowerCase().includes(q));
    document.getElementById('adm-vols-tbody').innerHTML = list
      .map((v) => {
        const tCount = tasks.filter((t) => String(t.assignee || '').toLowerCase().includes(v.name.toLowerCase().split(' ')[0])).length;
        return `
          <tr>
            <td><strong>${escapeHTML(v.name)}</strong></td>
            <td>${escapeHTML(v.email || '—')}</td>
            <td>${escapeHTML(v.phone || '—')}</td>
            <td>${escapeHTML(v.campaign || '—')}</td>
            <td><span class="badge badge-soft">${tCount} assigned</span></td>
            <td class="td-right">
              <button type="button" class="task-del" data-del-vol="${escapeHTML(v.id)}" aria-label="Remove volunteer">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/></svg>
              </button>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  function renderComplaints() {
    const q = searchQuery.trim().toLowerCase();
    const list = complaints.filter((c) => !q || c.title.toLowerCase().includes(q) || (c.location || '').toLowerCase().includes(q) || c.id.toLowerCase().includes(q));
    document.getElementById('adm-comp-tbody').innerHTML = list
      .map((c) => {
        const sevCls = c.severity === 'High' ? 'sev-high' : c.severity === 'Low' ? 'sev-low' : 'sev-medium';
        return `
          <tr>
            <td><strong>${escapeHTML(c.id)}</strong></td>
            <td>
              <span class="tbl-camp-name">${escapeHTML(c.title)}</span>
              <span class="tbl-camp-loc">${escapeHTML(c.location || '')}</span>
            </td>
            <td><span class="sev-pill ${sevCls}">${escapeHTML(c.severity || 'Medium')}</span></td>
            <td><strong>${Number(c.votes || 0)}</strong></td>
            <td>
              <select class="adm-status-sel" data-comp-status="${escapeHTML(c.id)}" aria-label="Change complaint status">
                <option value="Submitted" ${c.status === 'Submitted' ? 'selected' : ''}>Submitted</option>
                <option value="In Review" ${c.status === 'In Review' ? 'selected' : ''}>In Review</option>
                <option value="Resolved" ${c.status === 'Resolved' ? 'selected' : ''}>Resolved</option>
              </select>
            </td>
            <td class="td-right">
              <button type="button" class="task-del" data-del-comp="${escapeHTML(c.id)}" aria-label="Delete complaint">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/></svg>
              </button>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  function renderReportsMetrics() {
    const volJ = campaigns.reduce((s, c) => s + Number(c.joined || 0), 0);
    const volG = campaigns.reduce((s, c) => s + Number(c.goal || 30), 0);
    const volPct = volG ? Math.min(100, Math.round((volJ / volG) * 100)) : 0;

    const compResolved = complaints.filter((c) => c.status === 'Resolved').length;
    const compPct = complaints.length ? Math.round((compResolved / complaints.length) * 100) : 0;

    const taskDone = tasks.filter((t) => t.done).length;
    const taskPct = tasks.length ? Math.round((taskDone / tasks.length) * 100) : 0;

    const divertedKg = wasteLogs.filter((l) => l.stream !== 'General').reduce((s, l) => s + Number(l.weightKg || 0), 0);
    const totalKg = wasteLogs.reduce((s, l) => s + Number(l.weightKg || 0), 0);
    const divPct = totalKg ? Math.round((divertedKg / totalKg) * 100) : 0;

    document.getElementById('adm-report-metrics').innerHTML = `
      <div class="rm-card"><div class="rm-top"><span>Volunteer Capacity</span><strong>${volPct}%</strong></div><div class="progress-track"><span class="progress-fill" style="width:${volPct}%;"></span></div></div>
      <div class="rm-card"><div class="rm-top"><span>Complaint Resolution</span><strong>${compPct}%</strong></div><div class="progress-track"><span class="progress-fill" style="width:${compPct}%;"></span></div></div>
      <div class="rm-card"><div class="rm-top"><span>Task Completion</span><strong>${taskPct}%</strong></div><div class="progress-track"><span class="progress-fill" style="width:${taskPct}%;"></span></div></div>
      <div class="rm-card"><div class="rm-top"><span>Waste Diversion</span><strong>${divPct}%</strong></div><div class="progress-track"><span class="progress-fill" style="width:${divPct}%;"></span></div></div>
    `;
  }

  function renderAll() {
    updateKPIs();
    renderCampaigns();
    renderVolunteers();
    renderComplaints();
    renderReportsMetrics();
  }

  // Tab switching
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.tab;
      tabBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      Object.entries(panes).forEach(([key, el]) => {
        el.hidden = key !== activeTab;
      });
      searchWrap.hidden = activeTab === 'reports';
    });
  });

  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderCampaigns();
    renderVolunteers();
    renderComplaints();
  });

  // Delegated mutations
  document.getElementById('adm-camps-tbody').addEventListener('click', (e) => {
    const del = e.target.closest('[data-del-camp]');
    if (!del) return;
    campaigns = campaigns.filter((c) => c.id !== del.dataset.delCamp);
    saveJSON(CAMPAIGNS_KEY, campaigns);
    renderAll();
    showToast('Campaign removed.');
  });

  document.getElementById('adm-vols-tbody').addEventListener('click', (e) => {
    const del = e.target.closest('[data-del-vol]');
    if (!del) return;
    volunteers = volunteers.filter((v) => v.id !== del.dataset.delVol);
    saveJSON(VOLUNTEERS_KEY, volunteers);
    renderAll();
    showToast('Volunteer removed from roster.');
  });

  document.getElementById('adm-comp-tbody').addEventListener('change', (e) => {
    const sel = e.target.closest('[data-comp-status]');
    if (!sel) return;
    const item = complaints.find((c) => c.id === sel.dataset.compStatus);
    if (!item) return;
    item.status = sel.value;
    saveJSON(COMPLAINTS_KEY, complaints);
    updateKPIs();
    renderReportsMetrics();
    showToast(`Complaint ${item.id} updated to ${sel.value}.`);
  });

  document.getElementById('adm-comp-tbody').addEventListener('click', (e) => {
    const del = e.target.closest('[data-del-comp]');
    if (!del) return;
    complaints = complaints.filter((c) => c.id !== del.dataset.delComp);
    saveJSON(COMPLAINTS_KEY, complaints);
    renderAll();
    showToast('Complaint record removed.');
  });

  // CSV Exports
  function downloadCSV(filename, headers, rows) {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [headers.join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${filename}`);
  }

  document.getElementById('pane-reports').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-export]');
    if (!btn) return;
    const type = btn.dataset.export;
    if (type === 'campaigns') {
      downloadCSV('cleana-campaigns-report.csv', ['ID', 'Title', 'Category', 'Date', 'Location', 'Joined', 'Goal', 'Bag Target'], campaigns.map((c) => [c.id, c.title, c.category, c.dateLabel, c.location, c.joined, c.goal, c.targetBags]));
    } else if (type === 'volunteers') {
      downloadCSV('cleana-volunteers-report.csv', ['Name', 'Email', 'Phone', 'Address', 'Campaign', 'Availability'], volunteers.map((v) => [v.name, v.email, v.phone, v.address, v.campaign, v.availability]));
    } else if (type === 'complaints') {
      downloadCSV('cleana-complaints-report.csv', ['Ref ID', 'Title', 'Category', 'Severity', 'Location', 'Votes', 'Status'], complaints.map((c) => [c.id, c.title, c.category, c.severity, c.location, c.votes, c.status]));
    } else if (type === 'waste') {
      downloadCSV('cleana-waste-report.csv', ['Date', 'Campaign', 'Stream', 'Bags', 'Weight (kg)', 'Logged By'], wasteLogs.map((l) => [l.date, l.campaign, l.stream, l.bags, l.weightKg, l.loggedBy]));
    }
  });

  document.getElementById('adm-print-btn').addEventListener('click', () => window.print());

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
