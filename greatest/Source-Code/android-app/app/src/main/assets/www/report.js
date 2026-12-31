(() => {
  'use strict';

  const REPORTS_KEY = 'cleana_complaints_v1';
  const VOTES_KEY = 'cleana_complaint_votes_v1';
  const NOTIFS_KEY = 'cleana_notifications_v1';
  const SESSION_KEY = 'cleana_session_v1';

  const DEFAULT_REPORTS = [
    {
      id: 'CLN-1042',
      title: 'Plastic waste pile near West Bridge steps',
      category: 'Park / river waste',
      severity: 'High',
      location: 'West Bend Trailhead, Greenbelt',
      description: 'Around 15–20 bags of mixed plastic wrappers and bottles washed up beside the concrete steps leading down to the riverbank.',
      reporter: 'Ananya K.',
      status: 'In Review',
      votes: 14,
      timeAgo: '3h ago',
    },
    {
      id: 'CLN-1041',
      title: 'Overflowing market bins on corner lane',
      category: 'Overflowing bins',
      severity: 'Medium',
      location: 'Clocktower Plaza, Oakwood',
      description: 'Three public waste bins beside the fruit stalls are completely full and spilling onto the footpath.',
      reporter: 'Jonas S.',
      status: 'Submitted',
      votes: 9,
      timeAgo: '6h ago',
    },
    {
      id: 'CLN-1039',
      title: 'Blocked stormwater grate after rain',
      category: 'Blocked drain',
      severity: 'High',
      location: 'East Gate Road, Maplewood',
      description: 'Leaves and single-use cups clogged the roadside drain grate, causing standing water across the pedestrian crossing.',
      reporter: 'Devika R.',
      status: 'Resolved',
      votes: 18,
      timeAgo: '2d ago',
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

  let reports = loadJSON(REPORTS_KEY, DEFAULT_REPORTS);
  if (!Array.isArray(reports) || reports.length === 0) reports = [...DEFAULT_REPORTS];

  let votedIds = new Set(loadJSON(VOTES_KEY, []));
  let statusFilter = 'all';
  let attachedPhotoData = '';

  // DOM References
  const form = document.getElementById('rep-form');
  const alertBox = document.getElementById('rep-alert');
  const successBox = document.getElementById('rep-success');
  const refIdEl = document.getElementById('rep-ref-id');
  const successSummary = document.getElementById('rep-success-summary');
  const anotherBtn = document.getElementById('rep-another-btn');
  const toastRegion = document.getElementById('toast-region');

  const titleInput = document.getElementById('rep-title');
  const catSelect = document.getElementById('rep-category');
  const sevSelect = document.getElementById('rep-severity');
  const locInput = document.getElementById('rep-location');
  const descInput = document.getElementById('rep-description');
  const reporterInput = document.getElementById('rep-reporter');
  const contactInput = document.getElementById('rep-contact');
  const charCount = document.getElementById('rep-char-count');

  // Photo upload preview
  const photoInput = document.getElementById('rep-photo');
  const dzPlaceholder = document.getElementById('dz-placeholder');
  const dzPreview = document.getElementById('dz-preview');
  const dzPreviewImg = document.getElementById('dz-preview-img');
  const dzRemoveBtn = document.getElementById('dz-remove-btn');

  // Feed & stats
  const repList = document.getElementById('rep-list');
  const statusFilterEl = document.getElementById('rep-status-filter');
  const rsTotal = document.getElementById('rs-total');
  const rsReview = document.getElementById('rs-review');
  const rsResolved = document.getElementById('rs-resolved');

  // Session prefill
  const session = loadJSON(SESSION_KEY, null);
  const authLink = document.getElementById('rep-auth-link');
  if (session && session.username) {
    if (authLink) authLink.textContent = session.username;
    reporterInput.value = session.username;
    if (session.email) contactInput.value = session.email;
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
    }, 3200);
  }

  function resetPhoto() {
    attachedPhotoData = '';
    photoInput.value = '';
    dzPreview.hidden = true;
    dzPlaceholder.hidden = false;
    dzPreviewImg.src = '';
  }

  photoInput.addEventListener('change', () => {
    const file = photoInput.files && photoInput.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (PNG, JPG, or WEBP).');
      resetPhoto();
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      attachedPhotoData = String(reader.result || '');
      dzPreviewImg.src = attachedPhotoData;
      dzPlaceholder.hidden = true;
      dzPreview.hidden = false;
    };
    reader.readAsDataURL(file);
  });

  dzRemoveBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    resetPhoto();
  });

  descInput.addEventListener('input', () => {
    charCount.textContent = `${descInput.value.length} / 320`;
  });

  function updateStats() {
    rsTotal.textContent = String(reports.length);
    rsReview.textContent = String(reports.filter((r) => r.status === 'In Review').length);
    rsResolved.textContent = String(reports.filter((r) => r.status === 'Resolved').length);
  }

  function statusClass(status) {
    if (status === 'Resolved') return 'rs-resolved';
    if (status === 'In Review') return 'rs-review';
    return 'rs-submitted';
  }

  function renderFeed() {
    const filtered = reports.filter((r) => statusFilter === 'all' || r.status === statusFilter);
    if (filtered.length === 0) {
      repList.innerHTML = '<li class="rep-item"><p class="rep-item-desc">No reports in this status yet.</p></li>';
      return;
    }

    repList.innerHTML = filtered
      .slice(0, 6)
      .map((r) => {
        const voted = votedIds.has(r.id);
        return `
          <li class="rep-item">
            <div class="rep-item-top">
              <span class="rep-id">${escapeHTML(r.id)} · ${escapeHTML(r.timeAgo || 'Just now')}</span>
              <span class="rep-status ${statusClass(r.status)}">${escapeHTML(r.status)}</span>
            </div>
            <h4>${escapeHTML(r.title)}</h4>
            <span class="rep-item-loc">📍 ${escapeHTML(r.location)}</span>
            <p class="rep-item-desc">${escapeHTML(r.description)}</p>
            <div class="rep-item-foot">
              <span class="rep-sev">${escapeHTML(r.severity)} · ${escapeHTML(r.category)}</span>
              <button type="button" class="upvote-btn ${voted ? 'voted' : ''}" data-vote="${escapeHTML(r.id)}" aria-label="Support this complaint">
                ▲ ${r.votes || 0}
              </button>
            </div>
          </li>
        `;
      })
      .join('');
  }

  function clearErrors() {
    alertBox.hidden = true;
    alertBox.textContent = '';
    form.querySelectorAll('.invalid').forEach((el) => el.classList.remove('invalid'));
  }

  function showError(msg, el) {
    alertBox.textContent = msg;
    alertBox.hidden = false;
    if (el) {
      el.classList.add('invalid');
      el.focus();
    }
  }

  form.addEventListener('reset', () => {
    clearErrors();
    resetPhoto();
    setTimeout(() => {
      charCount.textContent = '0 / 320';
      if (session && session.username) {
        reporterInput.value = session.username;
        if (session.email) contactInput.value = session.email;
      }
    }, 0);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearErrors();

    const title = titleInput.value.trim();
    const category = catSelect.value;
    const severity = sevSelect.value;
    const location = locInput.value.trim();
    const description = descInput.value.trim();
    const reporter = reporterInput.value.trim() || 'Community Member';
    const contact = contactInput.value.trim();

    if (title.length < 4) {
      showError('Please add a clear issue headline (at least 4 characters).', titleInput);
      return;
    }
    if (location.length < 4) {
      showError('Please describe the public place or nearest landmark.', locInput);
      return;
    }
    if (description.length < 15) {
      showError('Please provide a short description (at least 15 characters) so teams know what to expect.', descInput);
      return;
    }

    const refId = `CLN-${1043 + reports.length}`;
    const newReport = {
      id: refId,
      title,
      category,
      severity,
      location,
      description,
      reporter,
      contact,
      status: 'Submitted',
      votes: 1,
      timeAgo: 'Just now',
    };

    reports.unshift(newReport);
    votedIds.add(refId);
    saveJSON(REPORTS_KEY, reports);
    saveJSON(VOTES_KEY, Array.from(votedIds));

    // Also add a live alert in Notifications
    const notifs = loadJSON(NOTIFS_KEY, []);
    if (Array.isArray(notifs)) {
      notifs.unshift({
        id: `n-rep-${Date.now()}`,
        type: severity === 'High' ? 'urgent' : 'campaign',
        title: `New community report (${refId}): ${title}`,
        message: `${category} reported at ${location}. ${description}`,
        campaign: location,
        link: 'report.html',
        time: 'Just now',
        unread: true,
      });
      saveJSON(NOTIFS_KEY, notifs);
    }

    updateStats();
    renderFeed();

    refIdEl.textContent = refId;
    successSummary.innerHTML = `
      <div class="sum-item"><span>Category</span><strong>${escapeHTML(category)}</strong></div>
      <div class="sum-item"><span>Severity</span><strong>${escapeHTML(severity)}</strong></div>
      <div class="sum-item sum-wide"><span>Location</span><strong>${escapeHTML(location)}</strong></div>
      <div class="sum-item sum-wide"><span>Description</span><strong>${escapeHTML(description)}</strong></div>
      <div class="sum-item"><span>Reported by</span><strong>${escapeHTML(reporter)}</strong></div>
      <div class="sum-item"><span>Photo attached</span><strong>${attachedPhotoData ? 'Yes (previewed)' : 'No'}</strong></div>
    `;
    form.hidden = true;
    successBox.hidden = false;
    showToast(`Complaint ${refId} submitted! Organizers notified.`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  anotherBtn.addEventListener('click', () => {
    successBox.hidden = true;
    form.hidden = false;
    form.reset();
    titleInput.focus();
  });

  repList.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-vote]');
    if (!btn) return;
    const item = reports.find((r) => r.id === btn.dataset.vote);
    if (!item) return;
    if (votedIds.has(item.id)) {
      votedIds.delete(item.id);
      item.votes = Math.max(0, (item.votes || 0) - 1);
    } else {
      votedIds.add(item.id);
      item.votes = (item.votes || 0) + 1;
      showToast(`Supported report ${item.id}.`);
    }
    saveJSON(REPORTS_KEY, reports);
    saveJSON(VOTES_KEY, Array.from(votedIds));
    renderFeed();
  });

  statusFilterEl.addEventListener('change', (e) => {
    statusFilter = e.target.value;
    renderFeed();
  });

  updateStats();
  renderFeed();
})();
