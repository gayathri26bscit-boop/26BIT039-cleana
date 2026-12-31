(() => {
  'use strict';

  const CAMPAIGNS_KEY = 'cleana_campaigns_v1';
  const JOINED_KEY = 'cleana_joined_ids_v1';
  const SESSION_KEY = 'cleana_session_v1';
  const FALLBACK_IMAGE = 'assets/hero-cleanup.jpg';

  const CATEGORY_IMAGES = {
    Parks: 'assets/campaign-park.jpg',
    Beaches: 'assets/campaign-beach.jpg',
    Rivers: 'assets/campaign-river.jpg',
    Streets: 'assets/hero-cleanup.jpg',
  };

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

  // Elements
  const form = document.getElementById('reg-form');
  const alertBox = document.getElementById('reg-alert');
  const successBox = document.getElementById('reg-success');
  const successName = document.getElementById('success-camp-name');
  const successSummary = document.getElementById('success-summary');
  const registerAnotherBtn = document.getElementById('register-another-btn');
  const toastRegion = document.getElementById('toast-region');

  const nameInput = document.getElementById('reg-name');
  const dateInput = document.getElementById('reg-date');
  const timeInput = document.getElementById('reg-time');
  const locationInput = document.getElementById('reg-location');
  const descInput = document.getElementById('reg-description');
  const categorySelect = document.getElementById('reg-category');
  const goalInput = document.getElementById('reg-goal');
  const organizerInput = document.getElementById('reg-organizer');
  const charCount = document.getElementById('char-count');

  // Preview elements
  const prevImg = document.getElementById('prev-img');
  const prevCategory = document.getElementById('prev-category');
  const prevDatetime = document.getElementById('prev-datetime');
  const prevTitle = document.getElementById('prev-title');
  const prevLocation = document.getElementById('prev-location');
  const prevDesc = document.getElementById('prev-desc');
  const prevOrganizer = document.getElementById('prev-organizer');
  const prevGoal = document.getElementById('prev-goal');

  // Sync auth link & prefill organizer if logged in
  const session = loadJSON(SESSION_KEY, null);
  const authLink = document.getElementById('reg-auth-link');
  if (session && session.username) {
    if (authLink) authLink.textContent = session.username;
    organizerInput.value = session.username;
  }

  // Set default date (7 days ahead) & min today
  const todayISO = new Date().toISOString().split('T')[0];
  const defaultDateISO = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];
  dateInput.min = todayISO;
  dateInput.value = defaultDateISO;

  function formatTime(hhmm) {
    if (!hhmm || !hhmm.includes(':')) return '7:30 AM';
    const [hRaw, mRaw] = hhmm.split(':').map(Number);
    const period = hRaw >= 12 ? 'PM' : 'AM';
    const h = hRaw % 12 === 0 ? 12 : hRaw % 12;
    return `${h}:${String(mRaw).padStart(2, '0')} ${period}`;
  }

  function formatDateTimeLabel(iso, hhmm) {
    if (!iso) return `Upcoming · ${formatTime(hhmm)}`;
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const dateStr = dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    return `${dateStr} · ${formatTime(hhmm)}`;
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

  function updatePreview() {
    const cat = categorySelect.value || 'Parks';
    prevCategory.textContent = cat;
    prevImg.onerror = () => {
      prevImg.onerror = null;
      prevImg.src = FALLBACK_IMAGE;
    };
    prevImg.src = CATEGORY_IMAGES[cat] || FALLBACK_IMAGE;

    prevDatetime.textContent = formatDateTimeLabel(dateInput.value, timeInput.value);
    prevTitle.textContent = nameInput.value.trim() || 'Your Campaign Name';
    prevLocation.textContent = locationInput.value.trim() || 'Meeting point location';
    prevDesc.textContent =
      descInput.value.trim() ||
      'Your campaign description will appear here as volunteers review drive details and supplies.';
    prevOrganizer.textContent = `By ${organizerInput.value.trim() || 'Cleana Organizer'}`;
    prevGoal.textContent = String(Math.max(5, Number(goalInput.value) || 30));
    charCount.textContent = `${descInput.value.length} / 320`;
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

  // Live preview bindings
  [nameInput, dateInput, timeInput, locationInput, descInput, categorySelect, goalInput, organizerInput].forEach((el) => {
    el.addEventListener('input', updatePreview);
    el.addEventListener('change', updatePreview);
  });

  form.addEventListener('reset', () => {
    clearErrors();
    setTimeout(() => {
      dateInput.value = defaultDateISO;
      timeInput.value = '07:30';
      if (session && session.username) organizerInput.value = session.username;
      updatePreview();
    }, 0);
  });

  // Submit handler
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearErrors();

    const title = nameInput.value.trim();
    const dateISO = dateInput.value;
    const timeVal = timeInput.value;
    const location = locationInput.value.trim();
    const description = descInput.value.trim();
    const category = categorySelect.value;
    const goal = Math.max(5, Math.min(500, Number(goalInput.value) || 30));
    const organizer = organizerInput.value.trim() || 'Cleana Organizer';

    if (title.length < 3) {
      showError('Please enter a campaign name (at least 3 characters).', nameInput);
      return;
    }
    if (!dateISO) {
      showError('Please select a date for your cleanup campaign.', dateInput);
      return;
    }
    if (!timeVal) {
      showError('Please choose a start time.', timeInput);
      return;
    }
    if (location.length < 3) {
      showError('Please specify a clear meeting location.', locationInput);
      return;
    }
    if (description.length < 15) {
      showError('Please add a brief description (at least 15 characters) so volunteers know what to expect.', descInput);
      return;
    }

    const dateLabel = formatDateTimeLabel(dateISO, timeVal);
    const newCampaign = {
      id: `camp-${Date.now()}`,
      title,
      category,
      dateISO,
      time: timeVal,
      dateLabel,
      location,
      description,
      organizer,
      joined: 1,
      goal,
      targetBags: Math.round(goal * 1.4),
      image: CATEGORY_IMAGES[category] || FALLBACK_IMAGE,
    };

    const existing = loadJSON(CAMPAIGNS_KEY, []);
    const list = Array.isArray(existing) ? existing : [];
    list.unshift(newCampaign);
    saveJSON(CAMPAIGNS_KEY, list);

    const joined = loadJSON(JOINED_KEY, []);
    if (Array.isArray(joined) && !joined.includes(newCampaign.id)) {
      joined.push(newCampaign.id);
      saveJSON(JOINED_KEY, joined);
    }

    // Show success card
    successName.textContent = title;
    successSummary.innerHTML = `
      <div class="sum-item"><span>Date &amp; time</span><strong>${escapeHTML(dateLabel)}</strong></div>
      <div class="sum-item"><span>Category</span><strong>${escapeHTML(category)}</strong></div>
      <div class="sum-item sum-wide"><span>Location</span><strong>${escapeHTML(location)}</strong></div>
      <div class="sum-item sum-wide"><span>Description</span><strong>${escapeHTML(description)}</strong></div>
    `;
    form.hidden = true;
    successBox.hidden = false;
    showToast(`Campaign "${title}" registered!`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  registerAnotherBtn.addEventListener('click', () => {
    successBox.hidden = true;
    form.hidden = false;
    form.reset();
    nameInput.focus();
  });

  updatePreview();
})();
