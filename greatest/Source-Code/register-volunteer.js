(() => {
  'use strict';

  const CAMPAIGNS_KEY = 'cleana_campaigns_v1';
  const VOLUNTEERS_KEY = 'cleana_volunteers_v1';
  const SESSION_KEY = 'cleana_session_v1';

  const DEFAULT_CAMPAIGNS = [
    { id: 'camp-riverfront', title: 'Greenbelt Riverfront Drive', category: 'Rivers', joined: 34, goal: 40 },
    { id: 'camp-beach', title: 'Marina Shore Dawn Cleanup', category: 'Beaches', joined: 26, goal: 45 },
    { id: 'camp-park', title: 'Maplewood Park Restoration', category: 'Parks', joined: 19, goal: 30 },
    { id: 'camp-street', title: 'Oakwood Market Lane Sweep', category: 'Streets', joined: 14, goal: 25 },
    { id: 'camp-creek', title: 'Willow Creek Bank Clear-Up', category: 'Rivers', joined: 22, goal: 35 },
    { id: 'camp-meadow', title: 'Banyan Grove Family Cleanup', category: 'Parks', joined: 11, goal: 24 },
  ];

  const DEFAULT_VOLUNTEERS = [
    { id: 'v1', name: 'Kavya Nair', campaign: 'Greenbelt Riverfront Drive', availability: 'Weekends', timeAgo: '2h ago' },
    { id: 'v2', name: 'Rohan Menon', campaign: 'Marina Shore Dawn Cleanup', availability: 'Early mornings', timeAgo: '5h ago' },
    { id: 'v3', name: 'Devika Rao', campaign: 'Maplewood Park Restoration', availability: 'Flexible', timeAgo: '1d ago' },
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
  if (!Array.isArray(volunteers) || volunteers.length === 0) volunteers = [...DEFAULT_VOLUNTEERS];

  // Elements
  const form = document.getElementById('vol-form');
  const alertBox = document.getElementById('vol-alert');
  const successBox = document.getElementById('vol-success');
  const successName = document.getElementById('success-vol-name');
  const successSummary = document.getElementById('success-vol-summary');
  const anotherBtn = document.getElementById('vol-another-btn');
  const toastRegion = document.getElementById('toast-region');

  const nameInput = document.getElementById('vol-name');
  const emailInput = document.getElementById('vol-email');
  const phoneInput = document.getElementById('vol-phone');
  const addressInput = document.getElementById('vol-address');
  const campaignSelect = document.getElementById('vol-campaign');
  const availSelect = document.getElementById('vol-availability');
  const addrCount = document.getElementById('addr-count');

  const rosterList = document.getElementById('roster-list');
  const rosterCount = document.getElementById('roster-count');

  // Prefill from auth session if logged in
  const session = loadJSON(SESSION_KEY, null);
  const authLink = document.getElementById('vol-auth-link');
  if (session && session.username) {
    if (authLink) authLink.textContent = session.username;
    nameInput.value = session.username;
    if (session.email) emailInput.value = session.email;
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function makeInitials(name) {
    const parts = String(name || 'CL').trim().split(/[\s._-]+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return String(parts[0] || 'CL').slice(0, 2).toUpperCase();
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

  function populateCampaigns() {
    const opts = campaigns.map((c) => {
      const left = Math.max(0, Number(c.goal || 30) - Number(c.joined || 0));
      const suffix = left === 0 ? '(Full)' : `(${left} left)`;
      return `<option value="${escapeHTML(c.id)}" ${left === 0 ? 'disabled' : ''}>${escapeHTML(c.title)} ${suffix}</option>`;
    });
    opts.push('<option value="any">Any upcoming cleanup drive</option>');
    campaignSelect.innerHTML = opts.join('');
  }

  function renderRoster() {
    rosterCount.textContent = `${volunteers.length} recent`;
    rosterList.innerHTML = volunteers
      .slice(0, 5)
      .map((v, idx) => {
        return `
          <li class="roster-item">
            <span class="roster-avatar ${idx % 2 === 1 ? 'alt' : ''}" aria-hidden="true">${escapeHTML(makeInitials(v.name))}</span>
            <div class="roster-info">
              <strong>${escapeHTML(v.name)}</strong>
              <span>${escapeHTML(v.campaign)}</span>
            </div>
            <span class="roster-time">${escapeHTML(v.timeAgo || 'Just now')}</span>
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

  addressInput.addEventListener('input', () => {
    addrCount.textContent = `${addressInput.value.length} / 200`;
  });

  form.addEventListener('reset', () => {
    clearErrors();
    setTimeout(() => {
      addrCount.textContent = '0 / 200';
      if (session && session.username) {
        nameInput.value = session.username;
        if (session.email) emailInput.value = session.email;
      }
    }, 0);
  });

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearErrors();

    const name = nameInput.value.trim();
    const email = emailInput.value.trim().toLowerCase();
    const phone = phoneInput.value.trim();
    const digitsOnly = phone.replace(/\D/g, '');
    const address = addressInput.value.trim();
    const campId = campaignSelect.value;
    const availability = availSelect.value;

    if (name.length < 2) {
      showError('Please enter your full name.', nameInput);
      return;
    }
    if (!emailRegex.test(email)) {
      showError('Please enter a valid email address.', emailInput);
      return;
    }
    if (digitsOnly.length < 7 || digitsOnly.length > 15) {
      showError('Please enter a valid phone number (7 to 15 digits).', phoneInput);
      return;
    }
    if (address.length < 8) {
      showError('Please enter your full street address, area, and city.', addressInput);
      return;
    }

    let campTitle = 'Any upcoming cleanup drive';
    if (campId && campId !== 'any') {
      const selected = campaigns.find((c) => c.id === campId);
      if (selected) {
        campTitle = selected.title;
        if (selected.joined < selected.goal) {
          selected.joined += 1;
          saveJSON(CAMPAIGNS_KEY, campaigns);
        }
      }
    }

    const newVol = {
      id: `v-${Date.now()}`,
      name,
      email,
      phone,
      address,
      campaign: campTitle,
      availability,
      timeAgo: 'Just now',
      registeredAt: new Date().toISOString(),
    };

    volunteers.unshift(newVol);
    saveJSON(VOLUNTEERS_KEY, volunteers);

    populateCampaigns();
    renderRoster();

    // Display success summary
    successName.textContent = name;
    successSummary.innerHTML = `
      <div class="sum-item"><span>Email</span><strong>${escapeHTML(email)}</strong></div>
      <div class="sum-item"><span>Phone number</span><strong>${escapeHTML(phone)}</strong></div>
      <div class="sum-item sum-wide"><span>Address</span><strong>${escapeHTML(address)}</strong></div>
      <div class="sum-item"><span>Campaign</span><strong>${escapeHTML(campTitle)}</strong></div>
      <div class="sum-item"><span>Availability</span><strong>${escapeHTML(availability)}</strong></div>
    `;
    form.hidden = true;
    successBox.hidden = false;
    showToast(`Registered ${name} for ${campTitle}!`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  anotherBtn.addEventListener('click', () => {
    successBox.hidden = true;
    form.hidden = false;
    form.reset();
    nameInput.focus();
  });

  populateCampaigns();
  renderRoster();
})();
