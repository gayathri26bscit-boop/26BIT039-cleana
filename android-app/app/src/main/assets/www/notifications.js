(() => {
  'use strict';

  const NOTIFS_KEY = 'cleana_notifications_v1';
  const SESSION_KEY = 'cleana_session_v1';

  const DEFAULT_NOTIFS = [
    {
      id: 'n1',
      type: 'urgent',
      title: 'Check-in time updated for Greenbelt Riverfront Drive',
      message: 'Municipal recycling pickup is locked for 10:00 AM. Volunteers are encouraged to arrive by 7:15 AM for glove and bag distribution.',
      campaign: 'Greenbelt Riverfront Drive',
      link: 'campaign-details.html?id=camp-riverfront',
      time: '18 mins ago',
      unread: true,
    },
    {
      id: 'n2',
      type: 'campaign',
      title: 'New campaign launched: Banyan Grove Family Cleanup',
      message: 'Green Roots Youth just opened 24 family-friendly volunteer spots for Jan 30. Gloves and sorting guides will be provided on the main lawn.',
      campaign: 'Banyan Grove Family Cleanup',
      link: 'campaign-details.html?id=camp-meadow',
      time: '2 hours ago',
      unread: true,
    },
    {
      id: 'n3',
      type: 'task',
      title: 'High-priority task awaiting pickup confirmation',
      message: '18 long-reach litter grabbers for Marina Shore Dawn Cleanup still need confirmation from the civic center supply desk.',
      campaign: 'Marina Shore Dawn Cleanup',
      link: 'tasks.html',
      time: '5 hours ago',
      unread: true,
    },
    {
      id: 'n4',
      type: 'campaign',
      title: 'Marina Shore Dawn Cleanup reached 58% capacity',
      message: '26 volunteers have already confirmed! Share the campaign link to fill the remaining 19 coastal cleanup spots before Sunday.',
      campaign: 'Marina Shore Dawn Cleanup',
      link: 'campaigns.html',
      time: 'Yesterday',
      unread: false,
    },
    {
      id: 'n5',
      type: 'urgent',
      title: 'Sunny morning forecast confirmed for weekend drives',
      message: 'Clear skies and mild breeze expected across Greenbelt and Marina Shore. Please remind teams to carry refillable water bottles.',
      campaign: 'All campaigns',
      link: 'schedule.html',
      time: '2 days ago',
      unread: false,
    },
    {
      id: 'n6',
      type: 'task',
      title: 'Waste bag inventory verified (120 sorting bags)',
      message: 'Priya Sharma completed the biodegradable and 3-color recycling bag check for Zone A storage shed.',
      campaign: 'Greenbelt Riverfront Drive',
      link: 'volunteers.html',
      time: '3 days ago',
      unread: false,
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

  let notifications = loadJSON(NOTIFS_KEY, DEFAULT_NOTIFS);
  if (!Array.isArray(notifications)) notifications = [...DEFAULT_NOTIFS];

  let activeFilter = 'all';

  // DOM References
  const listEl = document.getElementById('notif-list');
  const emptyEl = document.getElementById('notif-empty');
  const feedSummary = document.getElementById('feed-summary');
  const sideUnreadCount = document.getElementById('side-unread-count');
  const nsUnread = document.getElementById('ns-unread');
  const nsImportant = document.getElementById('ns-important');
  const nsTotal = document.getElementById('ns-total');
  const filterBtns = document.querySelectorAll('[data-n-filter]');
  const markAllBtn = document.getElementById('mark-all-btn');
  const toastRegion = document.getElementById('toast-region');

  // Preferences
  const prefCampaigns = document.getElementById('pref-campaigns');
  const prefUrgent = document.getElementById('pref-urgent');
  const prefTasks = document.getElementById('pref-tasks');

  // Announce Modal
  const announceModal = document.getElementById('announce-modal');
  const openAnnounceBtn = document.getElementById('open-announce-btn');
  const closeAnnounceBtn = document.getElementById('close-announce-modal');
  const cancelAnnounceBtn = document.getElementById('cancel-announce-modal');
  const announceForm = document.getElementById('announce-form');
  const anError = document.getElementById('an-error');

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

  function iconSVG(type) {
    if (type === 'urgent') {
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';
    }
    if (type === 'task') {
      return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>';
    }
    return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>';
  }

  function typeLabel(type) {
    if (type === 'urgent') return 'Important';
    if (type === 'task') return 'Task';
    return 'Campaign';
  }

  function updateCounts() {
    const unread = notifications.filter((n) => n.unread).length;
    const important = notifications.filter((n) => n.type === 'urgent').length;
    feedSummary.textContent = unread === 0 ? 'All notifications read' : `${unread} unread notification${unread === 1 ? '' : 's'}`;
    sideUnreadCount.textContent = String(unread);
    nsUnread.textContent = String(unread);
    nsImportant.textContent = String(important);
    nsTotal.textContent = String(notifications.length);
  }

  function renderFeed() {
    const allowed = {
      campaign: prefCampaigns.checked,
      urgent: prefUrgent.checked,
      task: prefTasks.checked,
    };

    const filtered = notifications.filter((n) => {
      if (!allowed[n.type]) return false;
      if (activeFilter === 'all') return true;
      if (activeFilter === 'unread') return n.unread;
      return n.type === activeFilter;
    });

    if (filtered.length === 0) {
      listEl.innerHTML = '';
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;
    listEl.innerHTML = filtered
      .map((n) => {
        const tCls = n.type === 'urgent' ? 'urgent' : n.type === 'task' ? 'task' : 'campaign';
        return `
          <li class="notif-item ${n.unread ? 'unread' : ''}">
            <span class="n-icon type-${tCls}" aria-hidden="true">${iconSVG(n.type)}</span>
            <div class="n-body">
              <div class="n-top-row">
                <span class="n-tag tag-${tCls}">${typeLabel(n.type)}</span>
                <span class="n-time">${escapeHTML(n.time)}</span>
                ${n.unread ? '<span class="n-unread-dot" aria-label="Unread"></span>' : ''}
              </div>
              <h3 class="n-title">${escapeHTML(n.title)}</h3>
              <p class="n-msg">${escapeHTML(n.message)}</p>
              <div class="n-foot">
                <span class="n-camp-label">${escapeHTML(n.campaign)}</span>
                <a class="n-action-link" href="${escapeHTML(n.link || 'campaigns.html')}">Open details</a>
              </div>
            </div>
            <div class="n-controls">
              <button type="button" class="n-ctrl-btn" data-toggle-read="${escapeHTML(n.id)}" title="${n.unread ? 'Mark as read' : 'Mark as unread'}" aria-label="${n.unread ? 'Mark as read' : 'Mark as unread'}">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
              </button>
              <button type="button" class="n-ctrl-btn del" data-del-notif="${escapeHTML(n.id)}" title="Dismiss" aria-label="Dismiss notification">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>
          </li>
        `;
      })
      .join('');
  }

  function renderAll() {
    updateCounts();
    renderFeed();
  }

  // Feed actions
  listEl.addEventListener('click', (e) => {
    const readBtn = e.target.closest('[data-toggle-read]');
    if (readBtn) {
      const item = notifications.find((n) => n.id === readBtn.dataset.toggleRead);
      if (!item) return;
      item.unread = !item.unread;
      saveJSON(NOTIFS_KEY, notifications);
      renderAll();
      return;
    }
    const delBtn = e.target.closest('[data-del-notif]');
    if (delBtn) {
      notifications = notifications.filter((n) => n.id !== delBtn.dataset.delNotif);
      saveJSON(NOTIFS_KEY, notifications);
      renderAll();
      showToast('Notification dismissed.');
    }
  });

  // Mark all read
  markAllBtn.addEventListener('click', () => {
    notifications.forEach((n) => {
      n.unread = false;
    });
    saveJSON(NOTIFS_KEY, notifications);
    renderAll();
    showToast('All notifications marked as read.');
  });

  // Filter chips
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.nFilter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderFeed();
    });
  });

  [prefCampaigns, prefUrgent, prefTasks].forEach((el) => {
    el.addEventListener('change', renderFeed);
  });

  // Announce Modal
  function openModal() {
    announceForm.reset();
    anError.hidden = true;
    announceModal.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => document.getElementById('an-title').focus(), 40);
  }
  function closeModal() {
    announceModal.hidden = true;
    document.body.style.overflow = '';
  }

  openAnnounceBtn.addEventListener('click', openModal);
  closeAnnounceBtn.addEventListener('click', closeModal);
  cancelAnnounceBtn.addEventListener('click', closeModal);
  announceModal.addEventListener('click', (e) => {
    if (e.target === announceModal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !announceModal.hidden) closeModal();
  });

  announceForm.addEventListener('submit', (e) => {
    e.preventDefault();
    anError.hidden = true;
    const title = document.getElementById('an-title').value.trim();
    const type = document.getElementById('an-type').value;
    const campaign = document.getElementById('an-campaign').value;
    const message = document.getElementById('an-message').value.trim();

    if (title.length < 4 || message.length < 8) {
      anError.textContent = 'Please add both a headline and a short message for volunteers.';
      anError.hidden = false;
      return;
    }

    notifications.unshift({
      id: `n-${Date.now()}`,
      type,
      title,
      message,
      campaign,
      link: type === 'task' ? 'tasks.html' : 'campaigns.html',
      time: 'Just now',
      unread: true,
    });
    saveJSON(NOTIFS_KEY, notifications);
    closeModal();
    renderAll();
    showToast(`Published announcement: "${title}"`);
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
