(() => {
  'use strict';

  const VOLUNTEERS_KEY = 'cleana_volunteers_v1';
  const CAMPAIGNS_KEY = 'cleana_campaigns_v1';
  const ATTENDANCE_KEY = 'cleana_attendance_v1';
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
    { id: 'v-kavya', name: 'Kavya Nair', phone: '+91 98401 22418', campaign: 'Greenbelt Riverfront Drive', availability: 'Weekends' },
    { id: 'v-rohan', name: 'Rohan Menon', phone: '+91 98842 71054', campaign: 'Greenbelt Riverfront Drive', availability: 'Early mornings' },
    { id: 'v-priya', name: 'Priya Sharma', phone: '+91 97910 38291', campaign: 'Greenbelt Riverfront Drive', availability: 'Flexible' },
    { id: 'v-devika', name: 'Devika Rao', phone: '+91 94440 65120', campaign: 'Maplewood Park Restoration', availability: 'Weekends' },
    { id: 'v-jonas', name: 'Jonas Silva', phone: '+91 98409 44102', campaign: 'Oakwood Market Lane Sweep', availability: 'Early mornings' },
    { id: 'v-arjun', name: 'Arjun Verma', phone: '+91 99620 83145', campaign: 'Willow Creek Bank Clear-Up', availability: 'Flexible' },
    { id: 'v-maya', name: 'Maya Thomas', phone: '+91 98412 55091', campaign: 'Marina Shore Dawn Cleanup', availability: 'Weekends' },
    { id: 'v-ananya', name: 'Ananya Krishnan', phone: '+91 97890 14233', campaign: 'Greenbelt Riverfront Drive', availability: 'Early mornings' },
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

  let volunteers = loadJSON(VOLUNTEERS_KEY, DEFAULT_VOLUNTEERS);
  if (!Array.isArray(volunteers) || volunteers.length === 0) {
    volunteers = [...DEFAULT_VOLUNTEERS];
  } else {
    volunteers = volunteers.map((v, i) => ({
      id: v.id || `v-${i}`,
      name: v.name || 'Volunteer',
      phone: v.phone || 'Not provided',
      campaign: v.campaign || campaigns[0].title,
      availability: v.availability || 'Weekends',
    }));
  }

  // Attendance map keyed by `${campaign}__${date}` -> { [volId]: { status: 'present'|'absent', time: '07:32 AM' } }
  let records = loadJSON(ATTENDANCE_KEY, null);
  const todayISO = new Date().toISOString().split('T')[0];

  if (!records || typeof records !== 'object') {
    const seedKey = `${campaigns[0].title}__${todayISO}`;
    records = {
      [seedKey]: {},
    };
    volunteers.forEach((v, idx) => {
      if (idx < 5) records[seedKey][v.id] = { status: 'present', time: `07:${String(22 + idx * 4).padStart(2, '0')} AM` };
      else if (idx === 5) records[seedKey][v.id] = { status: 'absent', time: '—' };
    });
    saveJSON(ATTENDANCE_KEY, records);
  }

  let statusFilter = 'all';
  let searchQuery = '';

  // DOM References
  const campSelect = document.getElementById('att-campaign');
  const dateInput = document.getElementById('att-date');
  const tbody = document.getElementById('att-tbody');
  const emptyEl = document.getElementById('att-empty');
  const searchInput = document.getElementById('att-search');
  const filterBtns = document.querySelectorAll('[data-att-filter]');
  const sessionLabel = document.getElementById('att-session-label');
  const toastRegion = document.getElementById('toast-region');

  // KPIs
  const kpiTotal = document.getElementById('att-kpi-total');
  const kpiPresent = document.getElementById('att-kpi-present');
  const kpiPresentPct = document.getElementById('att-kpi-present-pct');
  const kpiAbsent = document.getElementById('att-kpi-absent');
  const kpiAbsentPct = document.getElementById('att-kpi-absent-pct');
  const kpiUnmarked = document.getElementById('att-kpi-unmarked');
  const sidePresentCount = document.getElementById('side-present-count');
  const rateLabel = document.getElementById('att-rate-label');
  const rateBar = document.getElementById('att-rate-bar');

  // Populate campaign selector & date
  campSelect.innerHTML = campaigns
    .map((c) => `<option value="${c.title.replace(/"/g, '&quot;')}">${c.title}</option>`)
    .join('');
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

  function currentKey() {
    return `${campSelect.value}__${dateInput.value || todayISO}`;
  }

  function currentMap() {
    const key = currentKey();
    if (!records[key]) records[key] = {};
    return records[key];
  }

  function nowTimeLabel() {
    return new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  }

  function updateKPIs() {
    const map = currentMap();
    const total = volunteers.length;
    let present = 0;
    let absent = 0;
    volunteers.forEach((v) => {
      const st = map[v.id] && map[v.id].status;
      if (st === 'present') present += 1;
      else if (st === 'absent') absent += 1;
    });
    const unmarked = Math.max(0, total - present - absent);
    const pPct = total ? Math.round((present / total) * 100) : 0;
    const aPct = total ? Math.round((absent / total) * 100) : 0;

    kpiTotal.textContent = String(total);
    kpiPresent.textContent = String(present);
    kpiPresentPct.textContent = `${pPct}% checked in`;
    kpiAbsent.textContent = String(absent);
    kpiAbsentPct.textContent = `${aPct}% absent`;
    kpiUnmarked.textContent = String(unmarked);
    sidePresentCount.textContent = String(present);

    rateLabel.textContent = `${pPct}%`;
    rateBar.style.width = `${pPct}%`;
    sessionLabel.textContent = `${campSelect.value} · ${dateInput.value || todayISO} — auto-saved locally.`;
  }

  function renderTable() {
    const map = currentMap();
    const q = searchQuery.trim().toLowerCase();

    const filtered = volunteers.filter((v) => {
      const entry = map[v.id];
      const st = (entry && entry.status) || 'unmarked';
      const stOk = statusFilter === 'all' || st === statusFilter;
      const qOk =
        !q ||
        v.name.toLowerCase().includes(q) ||
        (v.phone || '').toLowerCase().includes(q) ||
        (v.campaign || '').toLowerCase().includes(q);
      return stOk && qOk;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = '';
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;
    tbody.innerHTML = filtered
      .map((v, idx) => {
        const entry = map[v.id];
        const status = (entry && entry.status) || 'unmarked';
        const time = (entry && entry.time) || '—';
        const rowCls = status === 'present' ? 'att-row-present' : status === 'absent' ? 'att-row-absent' : '';
        const badgeCls = status === 'present' ? 'st-present' : status === 'absent' ? 'st-absent' : 'st-unmarked';
        const badgeLabel = status === 'present' ? 'Present' : status === 'absent' ? 'Absent' : 'Unmarked';

        return `
          <tr class="${rowCls}">
            <td>
              <div class="att-person">
                <span class="att-avatar ${idx % 2 === 1 ? 'alt' : ''}" aria-hidden="true">${escapeHTML(makeInitials(v.name))}</span>
                <div>
                  <span class="att-name">${escapeHTML(v.name)}</span>
                  <span class="att-role">${escapeHTML(v.availability)} · ${escapeHTML(v.campaign)}</span>
                </div>
              </div>
            </td>
            <td>${escapeHTML(v.phone)}</td>
            <td>
              <span class="att-status-badge ${badgeCls}"><i></i>${badgeLabel}</span>
            </td>
            <td class="att-time">${escapeHTML(time)}</td>
            <td>
              <div class="att-toggle-group" role="group" aria-label="Mark attendance for ${escapeHTML(v.name)}">
                <button type="button" class="att-btn btn-present ${status === 'present' ? 'active' : ''}" data-mark="present" data-vol-id="${escapeHTML(v.id)}" aria-pressed="${status === 'present'}">Present</button>
                <button type="button" class="att-btn btn-absent ${status === 'absent' ? 'active' : ''}" data-mark="absent" data-vol-id="${escapeHTML(v.id)}" aria-pressed="${status === 'absent'}">Absent</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  function renderAll() {
    updateKPIs();
    renderTable();
  }

  // Row Present / Absent toggle
  tbody.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-mark]');
    if (!btn) return;
    const volId = btn.dataset.volId;
    const nextStatus = btn.dataset.mark;
    const map = currentMap();
    map[volId] = {
      status: nextStatus,
      time: nextStatus === 'present' ? nowTimeLabel() : '—',
    };
    saveJSON(ATTENDANCE_KEY, records);
    renderAll();
  });

  // Bulk mark all present
  document.getElementById('att-mark-all-btn').addEventListener('click', () => {
    const map = currentMap();
    const stamp = nowTimeLabel();
    volunteers.forEach((v) => {
      map[v.id] = { status: 'present', time: (map[v.id] && map[v.id].status === 'present' && map[v.id].time) || stamp };
    });
    saveJSON(ATTENDANCE_KEY, records);
    renderAll();
    showToast(`Marked all ${volunteers.length} volunteers as Present.`);
  });

  // Clear statuses for current session
  document.getElementById('att-reset-btn').addEventListener('click', () => {
    records[currentKey()] = {};
    saveJSON(ATTENDANCE_KEY, records);
    renderAll();
    showToast('Cleared attendance statuses for this session.');
  });

  // Explicit save toast
  document.getElementById('att-save-btn').addEventListener('click', () => {
    saveJSON(ATTENDANCE_KEY, records);
    showToast(`Attendance saved for ${campSelect.value} (${dateInput.value}).`);
  });

  // Filters & selectors
  campSelect.addEventListener('change', renderAll);
  dateInput.addEventListener('change', renderAll);
  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderTable();
  });
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      statusFilter = btn.dataset.attFilter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderTable();
    });
  });

  // CSV export
  document.getElementById('att-export-btn').addEventListener('click', () => {
    const map = currentMap();
    const esc = (v) => `"${String(v || '').replace(/"/g, '""')}"`;
    const head = ['Campaign', 'Date', 'Volunteer Name', 'Phone', 'Status', 'Check-in Time'];
    const rows = volunteers.map((v) => {
      const entry = map[v.id];
      const st = entry ? (entry.status === 'present' ? 'Present' : 'Absent') : 'Unmarked';
      const tm = entry ? entry.time : '';
      return [campSelect.value, dateInput.value, v.name, v.phone, st, tm].map(esc).join(',');
    });
    const csv = [head.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cleana-attendance-${dateInput.value || todayISO}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Exported attendance sheet as CSV.');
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
