(() => {
  'use strict';

  const CHECKLIST_KEY = 'cleana_checklist_v1';
  const SESSION_KEY = 'cleana_session_v1';

  const PHASES = ['Pre-Drive Setup', 'Drive-Day Execution', 'Post-Drive Wrap-Up'];

  const DEFAULT_ITEMS = [
    { id: 'c1', title: 'Obtain park / municipal cleanup permission', phase: 'Pre-Drive Setup', priority: 'High', done: true },
    { id: 'c2', title: 'Pack 40 pairs of reusable work gloves', phase: 'Pre-Drive Setup', priority: 'High', done: true },
    { id: 'c3', title: 'Prepare color-coded sorting bags (plastic, paper, organic)', phase: 'Pre-Drive Setup', priority: 'High', done: true },
    { id: 'c4', title: 'Inspect long-reach litter grabbers (18 units)', phase: 'Pre-Drive Setup', priority: 'Normal', done: false },
    { id: 'c5', title: 'Restock first-aid kit & hi-vis safety vests', phase: 'Pre-Drive Setup', priority: 'High', done: false },

    { id: 'c6', title: 'Set up check-in table and drinking water station', phase: 'Drive-Day Execution', priority: 'High', done: true },
    { id: 'c7', title: 'Conduct 5-minute safety & waste-sorting briefing', phase: 'Drive-Day Execution', priority: 'Normal', done: true },
    { id: 'c8', title: 'Deploy volunteer teams across Zones A, B, and C', phase: 'Drive-Day Execution', priority: 'High', done: false },
    { id: 'c9', title: 'Monitor mid-drive hydration & glove replacements', phase: 'Drive-Day Execution', priority: 'Low', done: false },

    { id: 'c10', title: 'Weigh collected bags by recycling stream', phase: 'Post-Drive Wrap-Up', priority: 'High', done: false },
    { id: 'c11', title: 'Capture before-and-after transformation photos', phase: 'Post-Drive Wrap-Up', priority: 'Normal', done: false },
    { id: 'c12', title: 'Hand over sorted recyclables to pickup van', phase: 'Post-Drive Wrap-Up', priority: 'High', done: true },
    { id: 'c13', title: 'Thank volunteers & log totals in Waste Tracker', phase: 'Post-Drive Wrap-Up', priority: 'Low', done: false },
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

  let items = loadJSON(CHECKLIST_KEY, DEFAULT_ITEMS);
  if (!Array.isArray(items) || items.length === 0) items = DEFAULT_ITEMS.map((i) => ({ ...i }));

  let statusFilter = 'all';
  let phaseFilter = 'all';

  const RING_CIRC = 2 * Math.PI * 48; // 301.59

  // DOM References
  const ringArc = document.getElementById('chk-ring-arc');
  const ringPct = document.getElementById('chk-ring-pct');
  const ratioPill = document.getElementById('chk-ratio-pill');
  const barFill = document.getElementById('chk-bar-fill');
  const doneCountEl = document.getElementById('chk-done-count');
  const pendingCountEl = document.getElementById('chk-pending-count');
  const totalCountEl = document.getElementById('chk-total-count');
  const sidePendingCount = document.getElementById('side-pending-count');

  const addForm = document.getElementById('chk-add-form');
  const newTitle = document.getElementById('chk-new-title');
  const newPhase = document.getElementById('chk-new-phase');
  const newPrio = document.getElementById('chk-new-prio');
  const statusBtns = document.querySelectorAll('[data-chk-status]');
  const phaseBtns = document.querySelectorAll('[data-chk-phase]');
  const groupsEl = document.getElementById('chk-groups');
  const emptyEl = document.getElementById('chk-empty');
  const toastRegion = document.getElementById('toast-region');

  // Mobile sidebar
  const sidebar = document.getElementById('dash-sidebar');
  const sidebarBackdrop = document.getElementById('sidebar-backdrop');
  const sidebarToggle = document.getElementById('sidebar-toggle');
  const sidebarClose = document.getElementById('sidebar-close');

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

  function updateSummary() {
    const total = items.length;
    const done = items.filter((i) => i.done).length;
    const pending = total - done;
    const pct = total ? Math.round((done / total) * 100) : 0;

    ringArc.style.strokeDasharray = String(RING_CIRC);
    ringArc.style.strokeDashoffset = String(RING_CIRC * (1 - pct / 100));
    ringPct.textContent = `${pct}%`;
    ratioPill.textContent = `${done} / ${total} tasks`;
    barFill.style.width = `${pct}%`;

    doneCountEl.textContent = String(done);
    pendingCountEl.textContent = String(pending);
    totalCountEl.textContent = String(total);
    sidePendingCount.textContent = String(pending);
  }

  function renderGroups() {
    const visiblePhases = phaseFilter === 'all' ? PHASES : [phaseFilter];
    let renderedCount = 0;

    const html = visiblePhases
      .map((phase) => {
        const phaseAll = items.filter((i) => i.phase === phase);
        const phaseDone = phaseAll.filter((i) => i.done).length;
        const phasePct = phaseAll.length ? Math.round((phaseDone / phaseAll.length) * 100) : 0;

        const filtered = phaseAll.filter((i) => {
          if (statusFilter === 'completed') return i.done;
          if (statusFilter === 'pending') return !i.done;
          return true;
        });

        if (filtered.length === 0) return '';
        renderedCount += filtered.length;

        const rows = filtered
          .map((item) => {
            const prioCls = item.priority === 'High' ? 'prio-high' : item.priority === 'Low' ? 'prio-low' : 'prio-normal';
            return `
              <li class="chk-item ${item.done ? 'is-done' : ''}">
                <label class="chk-check-label">
                  <input type="checkbox" data-toggle-chk="${escapeHTML(item.id)}" ${item.done ? 'checked' : ''} />
                  <span class="chk-box" aria-hidden="true"></span>
                  <span class="chk-text">
                    <span class="chk-title">${escapeHTML(item.title)}</span>
                  </span>
                </label>
                <span class="priority-pill ${prioCls}">${escapeHTML(item.priority)}</span>
                <span class="chk-status-pill ${item.done ? 'pill-completed' : 'pill-pending-ind'}">
                  <i></i>${item.done ? 'Completed' : 'Pending'}
                </span>
                <button type="button" class="task-del" data-del-chk="${escapeHTML(item.id)}" aria-label="Remove activity" title="Delete item">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/></svg>
                </button>
              </li>
            `;
          })
          .join('');

        return `
          <section class="chk-group-card" aria-label="${escapeHTML(phase)} checklist">
            <div class="chk-group-head">
              <h3>${escapeHTML(phase)}</h3>
              <span class="chk-group-stats">${phaseDone} / ${phaseAll.length} done · ${phasePct}%</span>
            </div>
            <div class="progress-track chk-group-bar">
              <span class="progress-fill" style="width:${phasePct}%;"></span>
            </div>
            <ul class="chk-list">${rows}</ul>
          </section>
        `;
      })
      .join('');

    groupsEl.innerHTML = html;
    emptyEl.hidden = renderedCount > 0;
  }

  function renderAll() {
    updateSummary();
    renderGroups();
  }

  // Toggle completed / pending
  groupsEl.addEventListener('change', (e) => {
    const cb = e.target.closest('[data-toggle-chk]');
    if (!cb) return;
    const item = items.find((i) => i.id === cb.dataset.toggleChk);
    if (!item) return;
    item.done = cb.checked;
    saveJSON(CHECKLIST_KEY, items);
    renderAll();
    showToast(item.done ? `Completed: "${item.title}"` : `Moved back to Pending: "${item.title}"`);
  });

  // Delete item
  groupsEl.addEventListener('click', (e) => {
    const delBtn = e.target.closest('[data-del-chk]');
    if (!delBtn) return;
    const target = items.find((i) => i.id === delBtn.dataset.delChk);
    items = items.filter((i) => i.id !== delBtn.dataset.delChk);
    saveJSON(CHECKLIST_KEY, items);
    renderAll();
    if (target) showToast(`Removed "${target.title}".`);
  });

  // Add item
  addForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = newTitle.value.trim();
    if (title.length < 3) {
      newTitle.focus();
      showToast('Please enter a short activity description.');
      return;
    }
    items.push({
      id: `c-${Date.now()}`,
      title,
      phase: newPhase.value,
      priority: newPrio.value,
      done: false,
    });
    saveJSON(CHECKLIST_KEY, items);
    newTitle.value = '';
    if (statusFilter === 'completed') {
      statusFilter = 'all';
      statusBtns.forEach((b) => {
        const active = b.dataset.chkStatus === 'all';
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
    }
    renderAll();
    showToast(`Added "${title}" to ${newPhase.value}.`);
  });

  // Filters
  statusBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      statusFilter = btn.dataset.chkStatus;
      statusBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderGroups();
    });
  });

  phaseBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      phaseFilter = btn.dataset.chkPhase;
      phaseBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderGroups();
    });
  });

  // Bulk actions
  document.getElementById('chk-complete-all-btn').addEventListener('click', () => {
    items.forEach((i) => {
      i.done = true;
    });
    saveJSON(CHECKLIST_KEY, items);
    renderAll();
    showToast('All cleanup activities marked as Completed!');
  });

  document.getElementById('chk-reset-btn').addEventListener('click', () => {
    items = DEFAULT_ITEMS.map((i) => ({ ...i }));
    saveJSON(CHECKLIST_KEY, items);
    renderAll();
    showToast('Checklist restored to default activities.');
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
