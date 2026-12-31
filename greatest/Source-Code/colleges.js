(() => {
  'use strict';

  const NSS_KEY = 'cleana_nss_volunteers_v1';
  const VOLUNTEERS_KEY = 'cleana_volunteers_v1';
  const CAMPAIGNS_KEY = 'cleana_campaigns_v1';
  const SESSION_KEY = 'cleana_session_v1';

  // Coimbatore Colleges Directory — KPRCAS proudly FIRST
  const COLLEGES = [
    { id: 'kprcas', code: 'KPRCAS', name: 'KPR College of Arts Science and Research', area: 'Uthupalayam, Avinashi Road', type: 'Arts & Science', units: 3, featured: true },
    { id: 'psgtech', code: 'PSG TECH', name: 'PSG College of Technology', area: 'Peelamedu, Coimbatore', type: 'Engineering', units: 4 },
    { id: 'psgcas', code: 'PSGCAS', name: 'PSG College of Arts & Science', area: 'Civil Aerodrome, Coimbatore', type: 'Arts & Science', units: 4 },
    { id: 'cit', code: 'CIT', name: 'Coimbatore Institute of Technology', area: 'Avinashi Road, Coimbatore', type: 'Engineering', units: 3 },
    { id: 'kct', code: 'KCT', name: 'Kumaraguru College of Technology', area: 'Saravanampatti, Coimbatore', type: 'Engineering', units: 3 },
    { id: 'skcet', code: 'SKCET', name: 'Sri Krishna College of Engineering & Technology', area: 'Kuniamuthur, Coimbatore', type: 'Engineering', units: 3 },
    { id: 'skasc', code: 'SKASC', name: 'Sri Krishna Arts and Science College', area: 'Kuniamuthur, Coimbatore', type: 'Arts & Science', units: 3 },
    { id: 'gct', code: 'GCT', name: 'Government College of Technology', area: 'Thadagam Road, Coimbatore', type: 'Engineering', units: 3 },
    { id: 'amrita', code: 'AMRITA', name: 'Amrita Vishwa Vidyapeetham', area: 'Ettimadai, Coimbatore', type: 'University', units: 4 },
    { id: 'bu', code: 'BU', name: 'Bharathiar University', area: 'Marudhamalai Road, Coimbatore', type: 'University', units: 4 },
    { id: 'kasc', code: 'KASC', name: 'Kongunadu Arts and Science College', area: 'G.N. Mills, Coimbatore', type: 'Arts & Science', units: 3 },
    { id: 'snsct', code: 'SNSCT', name: 'SNS College of Technology', area: 'Saravanampatti, Coimbatore', type: 'Engineering', units: 2 },
    { id: 'hicas', code: 'HICAS', name: 'Hindusthan College of Arts & Science', area: 'Nava India, Coimbatore', type: 'Arts & Science', units: 3 },
    { id: 'rcas', code: 'RCAS', name: 'Rathinam College of Arts & Science', area: 'Eachanari, Coimbatore', type: 'Arts & Science', units: 2 },
    { id: 'drngp', code: 'Dr. NGP', name: 'Dr. N.G.P. Arts and Science College', area: 'Kalapatti, Coimbatore', type: 'Arts & Science', units: 3 },
    { id: 'srcas', code: 'SRCAS', name: 'Sri Ramakrishna College of Arts & Science', area: 'Nava India, Coimbatore', type: 'Arts & Science', units: 3 },
  ];

  const DEFAULT_CAMPAIGNS = [
    { id: 'camp-riverfront', title: 'Greenbelt Riverfront Drive', joined: 34, goal: 40 },
    { id: 'camp-beach', title: 'Marina Shore Dawn Cleanup', joined: 26, goal: 45 },
    { id: 'camp-park', title: 'Maplewood Park Restoration', joined: 19, goal: 30 },
    { id: 'camp-street', title: 'Oakwood Market Lane Sweep', joined: 14, goal: 25 },
    { id: 'camp-creek', title: 'Willow Creek Bank Clear-Up', joined: 22, goal: 35 },
    { id: 'camp-meadow', title: 'Banyan Grove Family Cleanup', joined: 11, goal: 24 },
  ];

  const DEFAULT_NSS = [
    { id: 'nss-1', collegeId: 'kprcas', name: 'Gayathri S.', roll: '26BIT039', dept: 'B.Sc IT · I Year', unit: 'Unit 1', email: 'gayathri.s@kprcas.ac.in', phone: '+91 98401 26039', campaign: 'Greenbelt Riverfront Drive', hours: 16 },
    { id: 'nss-2', collegeId: 'kprcas', name: 'Karthik M.', roll: '25BCS014', dept: 'B.Sc CS · II Year', unit: 'Unit 1', email: 'karthik.m@kprcas.ac.in', phone: '+91 98402 44120', campaign: 'Maplewood Park Restoration', hours: 14 },
    { id: 'nss-3', collegeId: 'kprcas', name: 'Harini R.', roll: '24BIT022', dept: 'B.Sc IT · III Year', unit: 'Unit 2', email: 'harini.r@kprcas.ac.in', phone: '+91 97890 12834', campaign: 'Greenbelt Riverfront Drive', hours: 22 },
    { id: 'nss-4', collegeId: 'kprcas', name: 'Vishnu P.', roll: '25BCM051', dept: 'B.Com · II Year', unit: 'Unit 3', email: 'vishnu.p@kprcas.ac.in', phone: '+91 99401 77211', campaign: 'Oakwood Market Lane Sweep', hours: 12 },
    { id: 'nss-5', collegeId: 'psgtech', name: 'Praveen K.', roll: '24PT102', dept: 'B.E. Civil · III Year', unit: 'Unit 1', email: 'praveen@psgtech.ac.in', phone: '+91 98422 10394', campaign: 'Marina Shore Dawn Cleanup', hours: 18 },
    { id: 'nss-6', collegeId: 'psgtech', name: 'Sneha V.', roll: '25PT218', dept: 'B.E. Mech · II Year', unit: 'Unit 2', email: 'sneha.v@psgtech.ac.in', phone: '+91 98422 88210', campaign: 'Greenbelt Riverfront Drive', hours: 14 },
    { id: 'nss-7', collegeId: 'psgcas', name: 'Deepak N.', roll: '24CAS077', dept: 'B.Sc Botany · III Year', unit: 'Unit 1', email: 'deepak@psgcas.ac.in', phone: '+91 97500 33192', campaign: 'Maplewood Park Restoration', hours: 15 },
    { id: 'nss-8', collegeId: 'cit', name: 'Divya L.', roll: '25CIT045', dept: 'B.Tech IT · II Year', unit: 'Unit 2', email: 'divya.l@cit.edu.in', phone: '+91 98940 62148', campaign: 'Willow Creek Bank Clear-Up', hours: 12 },
    { id: 'nss-9', collegeId: 'kct', name: 'Arvind B.', roll: '24KCT019', dept: 'B.E. EEE · III Year', unit: 'Unit 1', email: 'arvind@kct.ac.in', phone: '+91 94430 55102', campaign: 'Banyan Grove Family Cleanup', hours: 16 },
    { id: 'nss-10', collegeId: 'skcet', name: 'Nandhini G.', roll: '25SK088', dept: 'B.E. CSE · II Year', unit: 'Unit 1', email: 'nandhini@skcet.ac.in', phone: '+91 98431 44908', campaign: 'Oakwood Market Lane Sweep', hours: 10 },
    { id: 'nss-11', collegeId: 'amrita', name: 'Raghav T.', roll: '24AM311', dept: 'B.Tech AI · III Year', unit: 'Unit 2', email: 'raghav@amrita.edu', phone: '+91 96001 78234', campaign: 'Greenbelt Riverfront Drive', hours: 14 },
    { id: 'nss-12', collegeId: 'bu', name: 'Meena S.', roll: '24BU054', dept: 'M.Sc Env. Sci', unit: 'Unit 1', email: 'meena@b-u.ac.in', phone: '+91 94860 11923', campaign: 'Willow Creek Bank Clear-Up', hours: 20 },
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

  let nssVolunteers = loadJSON(NSS_KEY, DEFAULT_NSS);
  if (!Array.isArray(nssVolunteers) || nssVolunteers.length === 0) nssVolunteers = [...DEFAULT_NSS];

  let campaigns = loadJSON(CAMPAIGNS_KEY, DEFAULT_CAMPAIGNS);
  if (!Array.isArray(campaigns) || campaigns.length === 0) campaigns = [...DEFAULT_CAMPAIGNS];

  let activeFilter = 'all';
  let searchQuery = '';

  // DOM References
  const gridEl = document.getElementById('col-grid');
  const emptyEl = document.getElementById('col-empty');
  const searchInput = document.getElementById('col-search');
  const filterBtns = document.querySelectorAll('[data-col-filter]');
  const toastRegion = document.getElementById('toast-region');

  // Modal
  const nssModal = document.getElementById('nss-modal');
  const nssForm = document.getElementById('nss-form');
  const nssCollegeSel = document.getElementById('nss-college');
  const nssCampSel = document.getElementById('nss-campaign');
  const nssError = document.getElementById('nss-error');

  // Sync session user
  const session = loadJSON(SESSION_KEY, null);
  const authLink = document.getElementById('col-auth-link');
  if (session && session.username && authLink) {
    authLink.textContent = session.username;
  }

  // Populate modal dropdowns (KPRCAS always first)
  nssCollegeSel.innerHTML = COLLEGES.map(
    (c, i) => `<option value="${c.id}">${i === 0 ? '★ ' : ''}${c.code} — ${c.name}</option>`
  ).join('');
  nssCampSel.innerHTML = campaigns
    .map((c) => `<option value="${c.title.replace(/"/g, '&quot;')}">${c.title}</option>`)
    .join('');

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
    }, 3200);
  }

  function statsForCollege(collegeId) {
    const students = nssVolunteers.filter((v) => v.collegeId === collegeId);
    const drives = new Set(students.map((s) => s.campaign)).size;
    const hours = students.reduce((s, v) => s + Number(v.hours || 0), 0);
    return { vols: students.length, drives, hours };
  }

  function updateHeroStats() {
    document.getElementById('col-total-colleges').textContent = String(COLLEGES.length);
    document.getElementById('col-total-nss').textContent = String(nssVolunteers.length);
    document.getElementById('col-total-hours').textContent = String(
      nssVolunteers.reduce((s, v) => s + Number(v.hours || 0), 0)
    );

    const kpr = statsForCollege('kprcas');
    document.getElementById('kpr-vol-count').textContent = String(kpr.vols);
    document.getElementById('kpr-camp-count').textContent = String(kpr.drives);
    document.getElementById('kpr-hr-count').textContent = String(kpr.hours);
  }

  function renderGrid() {
    const q = searchQuery.trim().toLowerCase();
    const list = COLLEGES.filter((c) => {
      const typeOk = activeFilter === 'all' || c.type === activeFilter;
      const textOk =
        !q ||
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.area.toLowerCase().includes(q);
      return typeOk && textOk;
    });

    if (list.length === 0) {
      gridEl.innerHTML = '';
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;
    gridEl.innerHTML = list
      .map((c) => {
        const idx = COLLEGES.findIndex((x) => x.id === c.id) + 1;
        const st = statsForCollege(c.id);
        return `
          <article class="col-card ${c.featured ? 'is-featured' : ''}">
            <div class="cc-top">
              <div class="cc-rank">
                <span class="cc-code ${c.featured ? '' : 'alt'}">${escapeHTML(c.code)}</span>
                <span class="cc-num">#${idx}${c.featured ? ' · Lead' : ''}</span>
              </div>
              <span class="badge badge-soft">${escapeHTML(c.type)}</span>
            </div>
            <div>
              <h3>${escapeHTML(c.name)}</h3>
              <p class="cc-area">📍 ${escapeHTML(c.area)}</p>
            </div>
            <div class="cc-stats">
              <div><strong>${st.vols}</strong><span>NSS Vols</span></div>
              <div><strong>${st.drives}</strong><span>Drives</span></div>
              <div><strong>${st.hours}</strong><span>Hours</span></div>
            </div>
            <div class="cc-actions">
              <a class="btn btn-primary btn-sm" href="college-dashboard.html?college=${encodeURIComponent(c.id)}">Open dashboard</a>
              <button type="button" class="btn btn-outline btn-sm" data-reg-college="${escapeHTML(c.id)}">+ Register</button>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function openModal(collegeId = 'kprcas') {
    nssForm.reset();
    nssError.hidden = true;
    nssCollegeSel.value = COLLEGES.some((c) => c.id === collegeId) ? collegeId : 'kprcas';
    if (session && session.username) document.getElementById('nss-name').value = session.username;
    if (session && session.email) document.getElementById('nss-email').value = session.email;
    nssModal.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => document.getElementById('nss-name').focus(), 40);
  }

  function closeModal() {
    nssModal.hidden = true;
    document.body.style.overflow = '';
  }

  document.getElementById('hero-register-nss').addEventListener('click', () => openModal('kprcas'));
  document.getElementById('nss-close').addEventListener('click', closeModal);
  document.getElementById('nss-cancel').addEventListener('click', closeModal);
  nssModal.addEventListener('click', (e) => {
    if (e.target === nssModal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !nssModal.hidden) closeModal();
  });

  // Delegated "+ Register" buttons
  document.body.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-reg-college]');
    if (!btn) return;
    openModal(btn.dataset.regCollege);
  });

  // Form submit — saves to NSS list + general Cleana volunteers + increments campaign count
  nssForm.addEventListener('submit', (e) => {
    e.preventDefault();
    nssError.hidden = true;

    const collegeId = nssCollegeSel.value;
    const collegeObj = COLLEGES.find((c) => c.id === collegeId);
    const name = document.getElementById('nss-name').value.trim();
    const roll = document.getElementById('nss-roll').value.trim().toUpperCase();
    const dept = document.getElementById('nss-dept').value.trim();
    const unit = document.getElementById('nss-unit').value;
    const email = document.getElementById('nss-email').value.trim().toLowerCase();
    const phone = document.getElementById('nss-phone').value.trim();
    const campaign = nssCampSel.value;

    if (name.length < 2 || roll.length < 3 || dept.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || phone.replace(/\D/g, '').length < 7) {
      nssError.textContent = 'Please complete student name, roll number, department, valid email, and phone number.';
      nssError.hidden = false;
      return;
    }

    const record = {
      id: `nss-${Date.now()}`,
      collegeId,
      name,
      roll,
      dept,
      unit,
      email,
      phone,
      campaign,
      hours: 4,
    };

    nssVolunteers.unshift(record);
    saveJSON(NSS_KEY, nssVolunteers);

    // Sync into main Cleana volunteers roster
    const generalVols = loadJSON(VOLUNTEERS_KEY, []);
    if (Array.isArray(generalVols)) {
      generalVols.unshift({
        id: record.id,
        name: `${name} (${collegeObj ? collegeObj.code : 'NSS'})`,
        email,
        phone,
        address: `${collegeObj ? collegeObj.name : 'Coimbatore'} · ${unit}`,
        campaign,
        availability: 'Weekends',
        timeAgo: 'Just now',
      });
      saveJSON(VOLUNTEERS_KEY, generalVols);
    }

    // Increment joined count on the chosen campaign
    const campObj = campaigns.find((c) => c.title === campaign);
    if (campObj && Number(campObj.joined || 0) < Number(campObj.goal || 40)) {
      campObj.joined = Number(campObj.joined || 0) + 1;
      saveJSON(CAMPAIGNS_KEY, campaigns);
    }

    closeModal();
    updateHeroStats();
    renderGrid();
    showToast(`Registered ${name} (${collegeObj ? collegeObj.code : ''} NSS) for ${campaign}!`);
  });

  // Filters & search
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.colFilter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderGrid();
    });
  });

  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderGrid();
  });

  updateHeroStats();
  renderGrid();
})();
