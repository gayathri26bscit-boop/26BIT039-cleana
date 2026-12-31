(() => {
  'use strict';

  const NSS_KEY = 'cleana_nss_volunteers_v1';
  const VOLUNTEERS_KEY = 'cleana_volunteers_v1';
  const CAMPAIGNS_KEY = 'cleana_campaigns_v1';
  const SESSION_KEY = 'cleana_session_v1';

  // Exact same Coimbatore Colleges Directory as colleges.js — KPRCAS proudly FIRST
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
    { id: 'camp-riverfront', title: 'Greenbelt Riverfront Drive', dateLabel: 'Sat, Jan 16', location: 'Greenbelt River Steps', joined: 34, goal: 40 },
    { id: 'camp-beach', title: 'Marina Shore Dawn Cleanup', dateLabel: 'Sun, Jan 24', location: 'Marina Shore Promenade', joined: 26, goal: 45 },
    { id: 'camp-park', title: 'Maplewood Park Restoration', dateLabel: 'Sat, Jan 30', location: 'Maplewood East Lawn', joined: 19, goal: 30 },
    { id: 'camp-street', title: 'Oakwood Market Lane Sweep', dateLabel: 'Sun, Feb 07', location: 'Oakwood Market Square', joined: 14, goal: 25 },
    { id: 'camp-creek', title: 'Willow Creek Bank Clear-Up', dateLabel: 'Sat, Feb 13', location: 'Willow Creek North Bridge', joined: 22, goal: 35 },
    { id: 'camp-meadow', title: 'Banyan Grove Family Cleanup', dateLabel: 'Sun, Feb 21', location: 'Banyan Grove Park', joined: 11, goal: 24 },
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

  // Resolve ?college=<id>, defaulting to KPRCAS
  const params = new URLSearchParams(window.location.search);
  const initialParam = (params.get('college') || 'kprcas').toLowerCase();
  let activeCollegeId = COLLEGES.some((c) => c.id === initialParam) ? initialParam : 'kprcas';
  let searchQuery = '';
  let unitFilter = 'all';

  // DOM References
  const sidebar = document.getElementById('dash-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  const sidebarToggle = document.getElementById('sidebar-toggle');
  const sidebarClose = document.getElementById('sidebar-close');
  const collegeSelect = document.getElementById('cd-college-select');
  const sideSwitch = document.getElementById('cd-side-switch');
  const sideActiveCollege = document.getElementById('side-active-college');
  const sideCollegeVols = document.getElementById('side-college-vols');

  const topbarTitle = document.getElementById('cd-topbar-title');
  const topbarSub = document.getElementById('cd-topbar-sub');
  const heroCode = document.getElementById('cd-hero-code');
  const heroRank = document.getElementById('cd-hero-rank');
  const heroType = document.getElementById('cd-hero-type');
  const heroName = document.getElementById('cd-hero-name');
  const heroArea = document.getElementById('cd-hero-area');

  const kpiVols = document.getElementById('cd-kpi-vols');
  const kpiVolsSub = document.getElementById('cd-kpi-vols-sub');
  const kpiDrives = document.getElementById('cd-kpi-drives');
  const kpiDrivesSub = document.getElementById('cd-kpi-drives-sub');
  const kpiHours = document.getElementById('cd-kpi-hours');
  const kpiHoursSub = document.getElementById('cd-kpi-hours-sub');
  const kpiUnits = document.getElementById('cd-kpi-units');
  const kpiUnitsSub = document.getElementById('cd-kpi-units-sub');

  const rosterHeading = document.getElementById('cd-roster-heading');
  const rosterBody = document.getElementById('cd-roster-body');
  const rosterEmpty = document.getElementById('cd-roster-empty');
  const rosterEmptyMsg = document.getElementById('cd-roster-empty-msg');
  const searchInput = document.getElementById('cd-search');
  const unitSelect = document.getElementById('cd-unit-filter');
  const campListEl = document.getElementById('cd-camp-list');
  const boardEl = document.getElementById('cd-board');
  const toastRegion = document.getElementById('toast-region');

  // Modal
  const modal = document.getElementById('cd-modal');
  const regForm = document.getElementById('cd-reg-form');
  const fCollege = document.getElementById('cd-f-college');
  const fName = document.getElementById('cd-f-name');
  const fRoll = document.getElementById('cd-f-roll');
  const fDept = document.getElementById('cd-f-dept');
  const fUnit = document.getElementById('cd-f-unit');
  const fEmail = document.getElementById('cd-f-email');
  const fPhone = document.getElementById('cd-f-phone');
  const fCampaign = document.getElementById('cd-f-campaign');
  const fError = document.getElementById('cd-f-error');

  // Sync logged-in profile chip
  const session = loadJSON(SESSION_KEY, null);
  const profileAvatar = document.getElementById('profile-avatar');
  const profileName = document.getElementById('profile-name');
  const profileSub = document.getElementById('profile-sub');
  if (session && session.username) {
    profileName.textContent = session.username;
    profileSub.textContent = session.email || 'Signed in';
    profileAvatar.textContent = session.username.slice(0, 2).toUpperCase();
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getInitials(name) {
    const parts = String(name || 'NS').trim().split(/\s+/);
    return parts.slice(0, 2).map((p) => p[0] || '').join('').toUpperCase() || 'NS';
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

  function collegeById(id) {
    return COLLEGES.find((c) => c.id === id) || COLLEGES[0];
  }

  function statsForCollege(id) {
    const students = nssVolunteers.filter((v) => v.collegeId === id);
    const drives = new Set(students.map((s) => s.campaign)).size;
    const hours = students.reduce((sum, v) => sum + Number(v.hours || 0), 0);
    const activeUnits = new Set(students.map((s) => s.unit)).size;
    return { students, vols: students.length, drives, hours, activeUnits };
  }

  // Populate dropdowns once (KPRCAS always #1)
  const collegeOptionsHTML = COLLEGES.map(
    (c, i) => `<option value="${c.id}">${i === 0 ? '★ ' : ''}${escapeHTML(c.code)} — ${escapeHTML(c.name)}</option>`
  ).join('');
  collegeSelect.innerHTML = collegeOptionsHTML;
  fCollege.innerHTML = collegeOptionsHTML;

  function populateCampaignSelect() {
    fCampaign.innerHTML = campaigns
      .map((c) => `<option value="${escapeHTML(c.title)}">${escapeHTML(c.title)}</option>`)
      .join('');
  }
  populateCampaignSelect();

  function setActiveCollege(collegeId) {
    if (!COLLEGES.some((c) => c.id === collegeId)) return;
    activeCollegeId = collegeId;
    searchQuery = '';
    unitFilter = 'all';
    searchInput.value = '';
    unitSelect.value = 'all';

    // Keep URL synchronized without reloading
    try {
      const nextUrl = `${window.location.pathname}?college=${encodeURIComponent(collegeId)}`;
      window.history.replaceState({}, '', nextUrl);
    } catch {
      // Ignore file:// history limits
    }
    renderAll();
  }

  function renderSidebarQuickSwitch() {
    const topFive = COLLEGES.slice(0, 6);
    sideSwitch.innerHTML = topFive
      .map((c) => {
        const count = nssVolunteers.filter((v) => v.collegeId === c.id).length;
        const active = c.id === activeCollegeId;
        return `
          <a href="college-dashboard.html?college=${encodeURIComponent(c.id)}" class="cd-sw-link ${active ? 'active' : ''}" data-switch-college="${c.id}">
            <span>${c.featured ? '★ ' : ''}${escapeHTML(c.code)}</span>
            <span class="cd-sw-badge">${count}</span>
          </a>
        `;
      })
      .join('');
  }

  function renderHeaderAndKPIs() {
    const col = collegeById(activeCollegeId);
    const rank = COLLEGES.findIndex((c) => c.id === col.id) + 1;
    const st = statsForCollege(col.id);

    document.title = `${col.code} NSS Dashboard — Cleana`;
    collegeSelect.value = col.id;
    sideActiveCollege.href = `college-dashboard.html?college=${encodeURIComponent(col.id)}`;
    sideCollegeVols.textContent = String(st.vols);

    topbarTitle.textContent = `${col.code} NSS Dashboard`;
    topbarSub.textContent = `${col.area} · ${st.vols} registered student volunteer${st.vols === 1 ? '' : 's'}`;

    heroCode.textContent = col.code;
    heroRank.innerHTML = `<span class="live-dot" aria-hidden="true"></span>#${rank}${col.featured ? ' Lead Institution' : ' Coimbatore Chapter'}`;
    heroType.textContent = col.type;
    heroName.textContent = col.name;
    heroArea.textContent = `${col.area} · ${col.units} campus NSS units partnering with Cleana cleanup campaigns.`;

    kpiVols.textContent = String(st.vols);
    kpiVolsSub.textContent = `${col.code} student volunteers enrolled`;
    kpiDrives.textContent = String(st.drives);
    kpiDrivesSub.textContent = `Out of ${campaigns.length} active Cleana drives`;
    kpiHours.textContent = String(st.hours);
    const avg = st.vols > 0 ? (st.hours / st.vols).toFixed(1) : '0';
    kpiHoursSub.textContent = `Avg ${avg} hrs per volunteer`;
    kpiUnits.textContent = `${st.activeUnits}/${col.units}`;
    kpiUnitsSub.textContent = `${col.units} registered NSS units on campus`;

    rosterHeading.textContent = `${col.code} NSS Volunteers (${st.vols})`;
  }

  function renderRoster() {
    const col = collegeById(activeCollegeId);
    const q = searchQuery.trim().toLowerCase();
    const list = nssVolunteers.filter((v) => {
      if (v.collegeId !== activeCollegeId) return false;
      const unitOk = unitFilter === 'all' || v.unit === unitFilter;
      const textOk =
        !q ||
        v.name.toLowerCase().includes(q) ||
        v.roll.toLowerCase().includes(q) ||
        v.dept.toLowerCase().includes(q) ||
        v.email.toLowerCase().includes(q) ||
        v.campaign.toLowerCase().includes(q);
      return unitOk && textOk;
    });

    if (list.length === 0) {
      rosterBody.innerHTML = '';
      rosterEmpty.hidden = false;
      rosterEmptyMsg.textContent =
        q || unitFilter !== 'all'
          ? 'No students match your current search or NSS unit filter.'
          : `No NSS volunteers registered yet for ${col.code}. Enroll the first student to start tracking cleanup hours.`;
      return;
    }

    rosterEmpty.hidden = true;
    rosterBody.innerHTML = list
      .map(
        (v) => `
        <tr>
          <td>
            <div class="cd-student-cell">
              <span class="cd-avatar" aria-hidden="true">${escapeHTML(getInitials(v.name))}</span>
              <div>
                <strong>${escapeHTML(v.name)}</strong>
                <span class="cd-roll">${escapeHTML(v.roll)}</span>
              </div>
            </div>
          </td>
          <td>${escapeHTML(v.dept)}</td>
          <td><span class="cd-unit-pill">${escapeHTML(v.unit)}</span></td>
          <td>
            <div class="cd-contact-cell">
              <a href="mailto:${escapeHTML(v.email)}">${escapeHTML(v.email)}</a>
              <span>${escapeHTML(v.phone)}</span>
            </div>
          </td>
          <td><span class="cd-camp-tag">${escapeHTML(v.campaign)}</span></td>
          <td><span class="cd-hours-val">${Number(v.hours || 0)} hrs</span></td>
          <td>
            <div class="cd-row-actions">
              <button type="button" class="cd-hr-btn" data-add-hrs="${escapeHTML(v.id)}" title="Log +2 NSS service hours">+2 hrs</button>
              <button type="button" class="cd-del-btn" data-del-nss="${escapeHTML(v.id)}" aria-label="Remove ${escapeHTML(v.name)}" title="Remove volunteer">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
            </div>
          </td>
        </tr>
      `
      )
      .join('');
  }

  function renderCampaigns() {
    const col = collegeById(activeCollegeId);
    const collegeVols = nssVolunteers.filter((v) => v.collegeId === activeCollegeId);

    campListEl.innerHTML = campaigns
      .map((c) => {
        const teamCount = collegeVols.filter((v) => v.campaign === c.title).length;
        const joined = Number(c.joined || 0);
        const goal = Math.max(1, Number(c.goal || 40));
        const pct = Math.min(100, Math.round((joined / goal) * 100));
        return `
          <article class="cd-camp-card ${teamCount > 0 ? 'has-team' : ''}">
            <div class="cd-camp-top">
              <h3>${escapeHTML(c.title)}</h3>
              <span class="cd-team-pill ${teamCount > 0 ? '' : 'muted'}">
                ${teamCount > 0 ? `${teamCount} ${escapeHTML(col.code)}` : '0 joined'}
              </span>
            </div>
            <p class="cd-camp-meta">
              ${c.dateLabel ? `${escapeHTML(c.dateLabel)} · ` : ''}${joined}/${goal} total volunteers${c.location ? ` · ${escapeHTML(c.location)}` : ''}
            </p>
            <div class="cd-camp-progress" aria-label="${pct}% filled">
              <span style="width:${pct}%"></span>
            </div>
            <div class="cd-camp-actions">
              <button type="button" class="btn btn-primary btn-sm" data-join-drive="${escapeHTML(c.title)}">Join drive</button>
              <a href="campaign-details.html?id=${encodeURIComponent(c.id)}" class="btn btn-outline btn-sm">Details</a>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderLeaderboard() {
    const rows = COLLEGES.map((c, idx) => {
      const st = statsForCollege(c.id);
      return { college: c, rank: idx + 1, ...st };
    });
    const maxVols = Math.max(1, ...rows.map((r) => r.vols));

    boardEl.innerHTML = rows
      .map((r) => {
        const pct = Math.round((r.vols / maxVols) * 100);
        const active = r.college.id === activeCollegeId;
        return `
          <a href="college-dashboard.html?college=${encodeURIComponent(r.college.id)}" class="cd-board-row ${active ? 'active' : ''}" data-switch-college="${r.college.id}">
            <div class="cd-br-top">
              <span class="cd-br-name">
                <span class="cd-br-rank">#${r.rank}</span>
                <span>${r.college.featured ? '★ ' : ''}${escapeHTML(r.college.code)}</span>
              </span>
              <span class="cd-br-stats">${r.vols} vols · ${r.hours} hrs</span>
            </div>
            <div class="cd-br-bar"><span style="width:${pct}%"></span></div>
          </a>
        `;
      })
      .join('');
  }

  function renderAll() {
    renderSidebarQuickSwitch();
    renderHeaderAndKPIs();
    renderRoster();
    renderCampaigns();
    renderLeaderboard();
  }

  // Modal controls
  function openModal(presetCampaign = '') {
    regForm.reset();
    fError.hidden = true;
    fCollege.value = activeCollegeId;
    if (presetCampaign && campaigns.some((c) => c.title === presetCampaign)) {
      fCampaign.value = presetCampaign;
    }
    if (session && session.username) fName.value = session.username;
    if (session && session.email) fEmail.value = session.email;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => fName.focus(), 40);
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  document.getElementById('cd-open-reg').addEventListener('click', () => openModal());
  document.getElementById('cd-hero-reg-btn').addEventListener('click', () => openModal());
  document.getElementById('cd-empty-reg-btn').addEventListener('click', () => openModal());
  document.getElementById('cd-modal-close').addEventListener('click', closeModal);
  document.getElementById('cd-modal-cancel').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });

  // Register student form submit
  regForm.addEventListener('submit', (e) => {
    e.preventDefault();
    fError.hidden = true;

    const collegeId = fCollege.value;
    const col = collegeById(collegeId);
    const name = fName.value.trim();
    const roll = fRoll.value.trim().toUpperCase();
    const dept = fDept.value.trim();
    const unit = fUnit.value;
    const email = fEmail.value.trim().toLowerCase();
    const phone = fPhone.value.trim();
    const campaign = fCampaign.value;

    if (
      name.length < 2 ||
      roll.length < 3 ||
      dept.length < 2 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      phone.replace(/\D/g, '').length < 7
    ) {
      fError.textContent = 'Please complete student name, roll number, department, valid email, and phone number.';
      fError.hidden = false;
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

    // Sync into general Cleana volunteers roster
    const generalVols = loadJSON(VOLUNTEERS_KEY, []);
    if (Array.isArray(generalVols)) {
      generalVols.unshift({
        id: record.id,
        name: `${name} (${col.code})`,
        email,
        phone,
        address: `${col.name} · ${unit}`,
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
    if (collegeId !== activeCollegeId) {
      activeCollegeId = collegeId;
    }
    renderAll();
    showToast(`Added ${name} (${col.code} NSS) to ${campaign}!`);
  });

  // Delegated actions: +2 hrs, remove volunteer, join drive, quick switch college
  document.body.addEventListener('click', (e) => {
    const addBtn = e.target.closest('[data-add-hrs]');
    if (addBtn) {
      const target = nssVolunteers.find((v) => v.id === addBtn.dataset.addHrs);
      if (target) {
        target.hours = Number(target.hours || 0) + 2;
        saveJSON(NSS_KEY, nssVolunteers);
        renderAll();
        showToast(`Logged +2 service hours for ${target.name} (${target.hours} hrs total).`);
      }
      return;
    }

    const delBtn = e.target.closest('[data-del-nss]');
    if (delBtn) {
      const idx = nssVolunteers.findIndex((v) => v.id === delBtn.dataset.delNss);
      if (idx !== -1) {
        const [removed] = nssVolunteers.splice(idx, 1);
        saveJSON(NSS_KEY, nssVolunteers);
        renderAll();
        showToast(`Removed ${removed.name} from the NSS roster.`);
      }
      return;
    }

    const joinBtn = e.target.closest('[data-join-drive]');
    if (joinBtn) {
      openModal(joinBtn.dataset.joinDrive);
      return;
    }

    const swLink = e.target.closest('[data-switch-college]');
    if (swLink) {
      e.preventDefault();
      setActiveCollege(swLink.dataset.switchCollege);
      if (sidebar.classList.contains('open')) closeSidebar();
    }
  });

  // Dropdown switch, search, and unit filter
  collegeSelect.addEventListener('change', (e) => setActiveCollege(e.target.value));
  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderRoster();
  });
  unitSelect.addEventListener('change', (e) => {
    unitFilter = e.target.value;
    renderRoster();
  });

  // CSV Export for active college
  document.getElementById('cd-export-btn').addEventListener('click', () => {
    const col = collegeById(activeCollegeId);
    const list = nssVolunteers.filter((v) => v.collegeId === activeCollegeId);
    const csvCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const header = ['College', 'Student Name', 'Roll No', 'Department', 'NSS Unit', 'Email', 'Phone', 'Campaign', 'Service Hours'];
    const rows = list.map((v) => [col.name, v.name, v.roll, v.dept, v.unit, v.email, v.phone, v.campaign, v.hours]);
    const csv = [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cleana-${col.id}-nss-volunteers.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${list.length} ${col.code} NSS record${list.length === 1 ? '' : 's'} to CSV.`);
  });

  // Mobile sidebar drawer
  function openSidebar() {
    sidebar.classList.add('open');
    backdrop.hidden = false;
  }
  function closeSidebar() {
    sidebar.classList.remove('open');
    backdrop.hidden = true;
  }
  sidebarToggle.addEventListener('click', openSidebar);
  sidebarClose.addEventListener('click', closeSidebar);
  backdrop.addEventListener('click', closeSidebar);

  renderAll();
})();
