(() => {
  'use strict';

  const FEEDBACK_KEY = 'cleana_feedback_v1';
  const CAMPAIGNS_KEY = 'cleana_campaigns_v1';
  const SESSION_KEY = 'cleana_session_v1';

  const DEFAULT_CAMPAIGNS = [
    { id: 'camp-riverfront', title: 'Greenbelt Riverfront Drive' },
    { id: 'camp-beach', title: 'Marina Shore Dawn Cleanup' },
    { id: 'camp-park', title: 'Maplewood Park Restoration' },
    { id: 'camp-street', title: 'Oakwood Market Lane Sweep' },
    { id: 'camp-creek', title: 'Willow Creek Bank Clear-Up' },
    { id: 'camp-meadow', title: 'Banyan Grove Family Cleanup' },
  ];

  const DEFAULT_REVIEWS = [
    {
      id: 'fb1',
      campaign: 'Greenbelt Riverfront Drive',
      name: 'Kavya Nair',
      rating: 5,
      recommend: 'Yes',
      tags: ['Well organized', 'Supplies ready'],
      message: 'Gloves, color-coded bags, and drinking water were ready right when we arrived. Best weekend drive I have joined this year!',
      timeAgo: '1 day ago',
    },
    {
      id: 'fb2',
      campaign: 'Marina Shore Dawn Cleanup',
      name: 'Rohan Menon',
      rating: 5,
      recommend: 'Yes',
      tags: ['Great team spirit', 'Clear sorting'],
      message: 'Watching the shoreline clear up at sunrise with 25 neighbors felt amazing. Sorting plastics right on site saved so much time.',
      timeAgo: '3 days ago',
    },
    {
      id: 'fb3',
      campaign: 'Maplewood Park Restoration',
      name: 'Devika Rao',
      rating: 4,
      recommend: 'Yes',
      tags: ['Easy check-in', 'Safe environment'],
      message: 'Super welcoming for families and kids. Adding two extra long-reach grabbers next time would make it completely effortless.',
      timeAgo: '5 days ago',
    },
    {
      id: 'fb4',
      campaign: 'Oakwood Market Lane Sweep',
      name: 'Jonas Silva',
      rating: 5,
      recommend: 'Yes',
      tags: ['Well organized', 'Great team spirit'],
      message: 'Local shopkeepers cheered us on and hosted coffee afterward. Seeing 13 bags of cartons go straight to recycling was rewarding.',
      timeAgo: '1 week ago',
    },
  ];

  const RATING_LABELS = {
    1: 'Poor — needs major improvements',
    2: 'Fair — several issues noticed',
    3: 'Good — solid experience',
    4: 'Very good — enjoyed participating',
    5: 'Excellent — loved every minute!',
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

  let campaigns = loadJSON(CAMPAIGNS_KEY, DEFAULT_CAMPAIGNS);
  if (!Array.isArray(campaigns) || campaigns.length === 0) campaigns = [...DEFAULT_CAMPAIGNS];

  let reviews = loadJSON(FEEDBACK_KEY, DEFAULT_REVIEWS);
  if (!Array.isArray(reviews) || reviews.length === 0) reviews = [...DEFAULT_REVIEWS];

  let selectedRating = 0;
  let recommendVal = 'Yes';
  const selectedTags = new Set();
  let filterRating = 'all';

  // DOM References
  const form = document.getElementById('fb-form');
  const alertBox = document.getElementById('fb-alert');
  const successBox = document.getElementById('fb-success');
  const anotherBtn = document.getElementById('fb-another-btn');
  const campSelect = document.getElementById('fb-campaign');
  const messageInput = document.getElementById('fb-message');
  const charCount = document.getElementById('fb-char-count');
  const nameInput = document.getElementById('fb-name');
  const emailInput = document.getElementById('fb-email');
  const starBtns = document.querySelectorAll('.star-btn');
  const starLabel = document.getElementById('star-label');
  const chipBtns = document.querySelectorAll('.hl-chip');
  const recBtns = document.querySelectorAll('.rec-btn');
  const filterSelect = document.getElementById('fb-filter-select');
  const listEl = document.getElementById('fb-list');
  const toastRegion = document.getElementById('toast-region');

  // Populate campaigns & prefill session user
  campSelect.innerHTML = campaigns
    .map((c) => `<option value="${c.title.replace(/"/g, '&quot;')}">${c.title}</option>`)
    .join('');

  const session = loadJSON(SESSION_KEY, null);
  const authLink = document.getElementById('fb-auth-link');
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

  function starsStr(n) {
    const filled = Math.max(0, Math.min(5, Math.round(n)));
    return '★'.repeat(filled) + '☆'.repeat(5 - filled);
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

  function paintStars(val) {
    starBtns.forEach((btn) => {
      btn.classList.toggle('lit', Number(btn.dataset.star) <= val);
    });
  }

  starBtns.forEach((btn) => {
    btn.addEventListener('mouseenter', () => paintStars(Number(btn.dataset.star)));
    btn.addEventListener('mouseleave', () => paintStars(selectedRating));
    btn.addEventListener('click', () => {
      selectedRating = Number(btn.dataset.star);
      paintStars(selectedRating);
      starLabel.textContent = RATING_LABELS[selectedRating] || 'Rated';
    });
  });

  chipBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tag = btn.dataset.tag;
      if (selectedTags.has(tag)) {
        selectedTags.delete(tag);
        btn.classList.remove('active');
      } else {
        selectedTags.add(tag);
        btn.classList.add('active');
      }
    });
  });

  recBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      recommendVal = btn.dataset.rec;
      recBtns.forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  messageInput.addEventListener('input', () => {
    charCount.textContent = `${messageInput.value.length} / 400`;
  });

  function renderSummaryAndList() {
    const total = reviews.length;
    const avg = total ? reviews.reduce((s, r) => s + Number(r.rating || 5), 0) / total : 0;
    const recYes = reviews.filter((r) => r.recommend === 'Yes').length;
    const recPct = total ? Math.round((recYes / total) * 100) : 0;

    document.getElementById('fb-avg-num').textContent = avg.toFixed(1);
    document.getElementById('fb-total-lbl').textContent = `Based on ${total} review${total === 1 ? '' : 's'}`;
    document.getElementById('fb-rec-pct').textContent = `${recPct}%`;

    const barsEl = document.getElementById('rating-bars');
    barsEl.innerHTML = [5, 4, 3, 2, 1]
      .map((star) => {
        const count = reviews.filter((r) => Math.round(r.rating) === star).length;
        const pct = total ? Math.round((count / total) * 100) : 0;
        return `
          <div class="rb-row">
            <span>${star} ★</span>
            <div class="rb-track"><span class="rb-fill" style="width:${pct}%;"></span></div>
            <span>${count}</span>
          </div>
        `;
      })
      .join('');

    const filtered = reviews.filter((r) => {
      if (filterRating === 'all') return true;
      if (filterRating === '3') return Number(r.rating) <= 3;
      return Number(r.rating) === Number(filterRating);
    });

    if (filtered.length === 0) {
      listEl.innerHTML = '<li class="fb-item"><p class="fb-item-msg">No reviews with this rating yet.</p></li>';
      return;
    }

    listEl.innerHTML = filtered
      .slice(0, 6)
      .map((r) => {
        const tagsHTML =
          Array.isArray(r.tags) && r.tags.length > 0
            ? `<div class="fb-item-tags">${r.tags.map((t) => `<span>${escapeHTML(t)}</span>`).join('')}</div>`
            : '';
        return `
          <li class="fb-item">
            <div class="fb-item-top">
              <span class="fb-item-stars" aria-label="${r.rating} out of 5 stars">${starsStr(r.rating)}</span>
              <span class="fb-item-time">${escapeHTML(r.timeAgo || 'Just now')}</span>
            </div>
            <p class="fb-item-msg">"${escapeHTML(r.message)}"</p>
            ${tagsHTML}
            <div class="fb-item-foot">
              <strong>${escapeHTML(r.name)}</strong>
              <span>${escapeHTML(r.campaign)}</span>
            </div>
          </li>
        `;
      })
      .join('');
  }

  form.addEventListener('reset', () => {
    alertBox.hidden = true;
    selectedRating = 0;
    paintStars(0);
    starLabel.textContent = 'Select a rating';
    selectedTags.clear();
    chipBtns.forEach((b) => b.classList.remove('active'));
    recommendVal = 'Yes';
    recBtns.forEach((b) => b.classList.toggle('active', b.dataset.rec === 'Yes'));
    setTimeout(() => {
      charCount.textContent = '0 / 400';
      if (session && session.username) {
        nameInput.value = session.username;
        if (session.email) emailInput.value = session.email;
      }
    }, 0);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    alertBox.hidden = true;

    const campaign = campSelect.value;
    const message = messageInput.value.trim();
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();

    if (selectedRating < 1) {
      alertBox.textContent = 'Please select a star rating from 1 to 5.';
      alertBox.hidden = false;
      return;
    }
    if (message.length < 10) {
      alertBox.textContent = 'Please write at least a short note (10+ characters) about your experience.';
      alertBox.hidden = false;
      messageInput.focus();
      return;
    }
    if (name.length < 2) {
      alertBox.textContent = 'Please enter your name so organizers know who shared feedback.';
      alertBox.hidden = false;
      nameInput.focus();
      return;
    }

    reviews.unshift({
      id: `fb-${Date.now()}`,
      campaign,
      name,
      email,
      rating: selectedRating,
      recommend: recommendVal,
      tags: Array.from(selectedTags),
      message,
      timeAgo: 'Just now',
    });
    saveJSON(FEEDBACK_KEY, reviews);
    renderSummaryAndList();

    document.getElementById('fb-sum-camp').textContent = campaign;
    document.getElementById('fb-sum-stars').textContent = starsStr(selectedRating);
    form.hidden = true;
    successBox.hidden = false;
    showToast(`Thank you, ${name}! Your feedback was published.`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  anotherBtn.addEventListener('click', () => {
    successBox.hidden = true;
    form.hidden = false;
    form.reset();
  });

  filterSelect.addEventListener('change', (e) => {
    filterRating = e.target.value;
    renderSummaryAndList();
  });

  renderSummaryAndList();
})();
