(() => {
  'use strict';

  const currentPage = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();

  // Compute live unread notifications count for global bell badge
  function getUnreadCount() {
    try {
      const raw = localStorage.getItem('cleana_notifications_v1');
      if (!raw) return 3;
      const list = JSON.parse(raw);
      return Array.isArray(list) ? list.filter((n) => n.unread).length : 0;
    } catch {
      return 0;
    }
  }

  // 1. Standardize public header: inject Notification Bell + App Hub icon + Mobile Drawer
  const header = document.querySelector('.site-header');
  const navInner = header && header.querySelector('.nav-inner');
  const navLinks = header && header.querySelector('.nav-links');
  const navActions = header && header.querySelector('.nav-actions');
  const hasExistingToggle = Boolean(document.getElementById('menu-toggle'));

  if (navActions && !navActions.querySelector('.r-bell-link')) {
    const unread = getUnreadCount();
    const hubLink = document.createElement('a');
    hubLink.href = 'sitemap.html';
    hubLink.className = 'r-nav-icon-btn';
    hubLink.setAttribute('aria-label', 'All Cleana pages');
    hubLink.title = 'App Hub (All pages)';
    hubLink.innerHTML = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="7" height="7" x="3" y="3" rx="1.2"/><rect width="7" height="7" x="14" y="3" rx="1.2"/><rect width="7" height="7" x="3" y="14" rx="1.2"/><rect width="7" height="7" x="14" y="14" rx="1.2"/></svg>';

    const bellLink = document.createElement('a');
    bellLink.href = 'notifications.html';
    bellLink.className = 'r-nav-icon-btn r-bell-link';
    bellLink.setAttribute('aria-label', `Notifications (${unread} unread)`);
    bellLink.title = 'Notifications';
    bellLink.innerHTML = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>${unread > 0 ? `<span class="r-bell-badge">${unread > 9 ? '9+' : unread}</span>` : ''}`;

    navActions.insertBefore(bellLink, navActions.firstChild);
    navActions.insertBefore(hubLink, navActions.firstChild);
  }

  // Mobile drawer injection for public pages without their own #menu-toggle
  if (header && navInner && navLinks && !hasExistingToggle) {
    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'r-menu-btn';
    toggleBtn.setAttribute('aria-label', 'Toggle navigation menu');
    toggleBtn.setAttribute('aria-expanded', 'false');
    toggleBtn.setAttribute('aria-controls', 'r-mobile-drawer');
    toggleBtn.innerHTML = '<span></span><span></span><span></span>';

    const drawer = document.createElement('div');
    drawer.id = 'r-mobile-drawer';
    drawer.className = 'r-mobile-drawer';
    drawer.hidden = true;

    navLinks.querySelectorAll('a').forEach((a) => {
      drawer.appendChild(a.cloneNode(true));
    });

    // Ensure key connected screens are always accessible on mobile
    const extras = [
      ['notifications.html', 'Notifications'],
      ['sitemap.html', 'All Cleana Pages'],
    ];
    extras.forEach(([href, label]) => {
      if (!drawer.querySelector(`a[href="${href}"]`)) {
        const extra = document.createElement('a');
        extra.href = href;
        extra.textContent = label;
        drawer.appendChild(extra);
      }
    });

    const ctaWrap = document.createElement('div');
    ctaWrap.className = 'r-drawer-cta';
    const existingAuth = header.querySelector('.nav-actions a:not(.r-nav-icon-btn)');
    const authHref = (existingAuth && existingAuth.getAttribute('href')) || 'auth.html';
    const authText = (existingAuth && existingAuth.textContent.trim()) || 'Log in';
    ctaWrap.innerHTML = `
      <a href="${authHref}" class="btn btn-outline btn-sm">${authText}</a>
      <a href="register-campaign.html" class="btn btn-primary btn-sm">Start drive</a>
    `;
    drawer.appendChild(ctaWrap);

    navInner.appendChild(toggleBtn);
    header.appendChild(drawer);

    toggleBtn.addEventListener('click', () => {
      const open = toggleBtn.getAttribute('aria-expanded') === 'true';
      toggleBtn.setAttribute('aria-expanded', String(!open));
      drawer.hidden = open;
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        toggleBtn.setAttribute('aria-expanded', 'false');
        drawer.hidden = true;
      });
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 768 && !drawer.hidden) {
        toggleBtn.setAttribute('aria-expanded', 'false');
        drawer.hidden = true;
      }
    });
  }

  // 2. Ensure every dashboard sidebar links cleanly to the complete App Hub, Admin, and Report
  const sidebarNav = document.querySelector('.dash-sidebar .sidebar-nav');
  if (sidebarNav) {
    const quickLinks = [
      {
        href: 'sitemap.html',
        label: 'App Hub',
        icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="7" height="7" x="3" y="3" rx="1.2"/><rect width="7" height="7" x="14" y="3" rx="1.2"/><rect width="7" height="7" x="3" y="14" rx="1.2"/><rect width="7" height="7" x="14" y="14" rx="1.2"/></svg>',
      },
      {
        href: 'admin.html',
        label: 'Admin Console',
        icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
      },
      {
        href: 'campaign-report.html',
        label: 'Campaign Report',
        icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/></svg>',
      },
      {
        href: 'notifications.html',
        label: 'Notifications',
        icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
      },
    ];
    quickLinks.forEach((item) => {
      if (!sidebarNav.querySelector(`a[href="${item.href}"]`)) {
        const a = document.createElement('a');
        a.href = item.href;
        a.className = `side-link${currentPage === item.href ? ' active' : ''}`;
        a.innerHTML = `${item.icon}${item.label}`;
        sidebarNav.appendChild(a);
      }
    });
  }

  // 3. Inject smooth sticky Bottom Navigation Bar on smartphones (<= 768px)
  if (currentPage !== 'auth.html' && !document.querySelector('.r-bottom-nav')) {
    const items = [
      {
        href: 'index.html',
        label: 'Home',
        match: ['index.html', ''],
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
      },
      {
        href: 'campaigns.html',
        label: 'Drives',
        match: ['campaigns.html', 'campaign-details.html', 'search.html', 'gallery.html'],
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
      },
      {
        href: 'schedule.html',
        label: 'Schedule',
        match: ['schedule.html', 'announcements.html', 'recycling.html'],
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>',
      },
      {
        href: 'report.html',
        label: 'Report',
        match: ['report.html', 'feedback.html', 'register-volunteer.html', 'register-campaign.html'],
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/></svg>',
      },
      {
        href: 'dashboard.html',
        label: 'Dashboard',
        match: ['dashboard.html', 'admin.html', 'volunteers.html', 'tasks.html', 'attendance.html', 'checklist.html', 'waste-tracker.html', 'progress.html', 'notifications.html', 'campaign-report.html', 'sitemap.html'],
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="7" height="9" x="3" y="3" rx="1.5"/><rect width="7" height="5" x="14" y="3" rx="1.5"/><rect width="7" height="9" x="14" y="12" rx="1.5"/><rect width="7" height="5" x="3" y="16" rx="1.5"/></svg>',
      },
    ];

    const nav = document.createElement('nav');
    nav.className = 'r-bottom-nav';
    nav.setAttribute('aria-label', 'Mobile quick navigation');
    nav.innerHTML = items
      .map((item) => {
        const active = item.match.includes(currentPage);
        return `<a class="rbn-item ${active ? 'active' : ''}" href="${item.href}" ${active ? 'aria-current="page"' : ''}>${item.icon}<span>${item.label}</span></a>`;
      })
      .join('');

    document.body.appendChild(nav);
    document.body.classList.add('has-bottom-nav');
  }
})();
