(() => {
  'use strict';

  const currentPage = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();

  // 1. Inject responsive hamburger menu & slide-down drawer on public header pages
  //    (index.html already has its own #menu-toggle / #mobile-menu)
  const header = document.querySelector('.site-header');
  const navInner = header && header.querySelector('.nav-inner');
  const navLinks = header && header.querySelector('.nav-links');
  const hasExistingToggle = Boolean(document.getElementById('menu-toggle'));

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

    // Clone top-level nav links into mobile drawer
    navLinks.querySelectorAll('a').forEach((a) => {
      const clone = a.cloneNode(true);
      drawer.appendChild(clone);
    });

    // Add quick primary actions at the bottom of the drawer
    const ctaWrap = document.createElement('div');
    ctaWrap.className = 'r-drawer-cta';
    const existingAuth = header.querySelector('.nav-actions a');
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

    // Close drawer cleanly when resizing up to laptop/tablet landscape
    window.addEventListener('resize', () => {
      if (window.innerWidth > 768 && !drawer.hidden) {
        toggleBtn.setAttribute('aria-expanded', 'false');
        drawer.hidden = true;
      }
    });
  }

  // 2. Inject smooth sticky Bottom Navigation Bar on smartphones (<= 768px)
  //    Skip on auth.html so login/signup stays completely focused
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
        match: ['dashboard.html', 'admin.html', 'volunteers.html', 'tasks.html', 'attendance.html', 'checklist.html', 'waste-tracker.html', 'progress.html', 'notifications.html', 'campaign-report.html'],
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
