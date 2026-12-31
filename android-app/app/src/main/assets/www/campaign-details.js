(() => {
  'use strict';

  const CAMPAIGNS_KEY = 'cleana_campaigns_v1';
  const JOINED_KEY = 'cleana_joined_ids_v1';
  const VOLUNTEERS_KEY = 'cleana_volunteers_v1';
  const SESSION_KEY = 'cleana_session_v1';
  const FALLBACK_IMAGE = 'assets/hero-cleanup.jpg';

  const CATEGORY_IMAGES = {
    Parks: 'assets/campaign-park.jpg',
    Beaches: 'assets/campaign-beach.jpg',
    Rivers: 'assets/campaign-river.jpg',
    Streets: 'assets/hero-cleanup.jpg',
  };

  const DEFAULT_CAMPAIGNS = [
    {
      id: 'camp-riverfront',
      title: 'Greenbelt Riverfront Drive',
      category: 'Rivers',
      dateLabel: 'This Saturday · 7:30 AM',
      dateISO: '2027-01-02',
      location: 'West Bend Trailhead, Greenbelt',
      organizer: 'Greenbelt Collective',
      joined: 34,
      goal: 40,
      targetBags: 55,
      image: 'assets/campaign-river.jpg',
      description:
        'A two-hour morning sweep along the grassy riverfront path and footbridge. Recyclables will be sorted into plastic, glass, and compostable streams for direct municipal pickup at 10:00 AM.',
    },
    {
      id: 'camp-beach',
      title: 'Marina Shore Dawn Cleanup',
      category: 'Beaches',
      dateLabel: 'This Sunday · 6:45 AM',
      dateISO: '2027-01-03',
      location: 'North Pier Entrance, Marina Shore',
      organizer: 'Coastal Care Circle',
      joined: 26,
      goal: 45,
      targetBags: 70,
      image: 'assets/campaign-beach.jpg',
      description:
        'Help protect coastal marine life by clearing single-use plastics and fishing debris along a 2 km shoreline stretch. Gloves, mesh collection sacks, and chilled refill water are provided at check-in.',
    },
    {
      id: 'camp-park',
      title: 'Maplewood Park Restoration',
      category: 'Parks',
      dateLabel: 'Next Saturday · 8:00 AM',
      dateISO: '2027-01-09',
      location: 'East Gate Pavilion, Maplewood',
      organizer: 'Maplewood Trust',
      joined: 19,
      goal: 30,
      targetBags: 35,
      image: 'assets/campaign-park.jpg',
      description:
        'Neighborhood cleanup paired with waste-station restocking and sapling bed mulching. Families and first-time volunteers are warmly welcome—tools scaled for all ages.',
    },
    {
      id: 'camp-street',
      title: 'Oakwood Market Lane Sweep',
      category: 'Streets',
      dateLabel: 'Jan 16 · 7:30 AM',
      dateISO: '2027-01-16',
      location: 'Clocktower Plaza, Oakwood',
      organizer: 'Civic Spark Crew',
      joined: 14,
      goal: 25,
      targetBags: 30,
      image: 'assets/hero-cleanup.jpg',
      description:
        'Coordinate with local shopkeepers to refresh storm drains, footpaths, and bus bays around Oakwood Market. Coffee and pastries are hosted by corner cafés after the final bag tally.',
    },
    {
      id: 'camp-creek',
      title: 'Willow Creek Bank Clear-Up',
      category: 'Rivers',
      dateLabel: 'Jan 23 · 8:00 AM',
      dateISO: '2027-01-23',
      location: 'Stone Bridge Lawn, Northside',
      organizer: 'Friends of Willow Creek',
      joined: 22,
      goal: 35,
      targetBags: 48,
      image: 'assets/campaign-river.jpg',
      description:
        'Clearing wind-blown wrappers and glass bottles from the shaded creek embankments before peak weekend foot traffic. Rubber boots recommended for Zone B.',
    },
    {
      id: 'camp-meadow',
      title: 'Banyan Grove Family Cleanup',
      category: 'Parks',
      dateLabel: 'Jan 30 · 8:30 AM',
      dateISO: '2027-01-30',
      location: 'Main Lawn Amphitheatre, Banyan Grove',
      organizer: 'Green Roots Youth',
      joined: 11,
      goal: 24,
      targetBags: 28,
      image: 'assets/campaign-park.jpg',
      description:
        'A light, welcoming weekend session designed for students and neighborhood families to learn waste sorting while keeping the grove spotless.',
    },
  ];

  const DEFAULT_PARTICIPANTS = [
    { name: 'Kavya Nair', role: 'Zone A Lead', lead: true },
    { name: 'Rohan Menon', role: 'Zone B Lead', lead: true },
    { name: 'Maya Thomas', role: 'Recycling Sort', lead: false },
    { name: 'Arjun Verma', role: 'Supply Runner', lead: false },
    { name: 'Devika Rao', role: 'Check-in Desk', lead: false },
    { name: 'Jonas Silva', role: 'Weigh-in Log', lead: false },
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

  let joinedIds = new Set(loadJSON(JOINED_KEY, []));
  const storedVols = loadJSON(VOLUNTEERS_KEY, []);
  const session = loadJSON(SESSION_KEY, null);

  // Resolve selected campaign from ?id=
  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get('id');
  let campaign = campaigns.find((c) => c.id === requestedId) || campaigns[0];

  const authLink = document.getElementById('det-auth-link');
  if (session && session.username && authLink) {
    authLink.textContent = session.username;
  }

  const toastRegion = document.getElementById('toast-region');
  const participateBtn = document.getElementById('det-participate-btn');
  const copyLinkBtn = document.getElementById('copy-link-btn');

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

  function parseDateTime(label) {
    const text = label || 'Upcoming · 7:30 AM';
    const parts = text.split('·').map((s) => s.trim());
    return {
      date: parts[0] || 'Upcoming',
      time: parts[1] ? `${parts[1]} (2.5 hrs)` : '7:30 AM – 10:00 AM',
    };
  }

  function renderRoster() {
    const rosterEl = document.getElementById('det-vol-roster');
    const matchedVols = Array.isArray(storedVols)
      ? storedVols
          .filter((v) => v.campaign === campaign.title)
          .map((v) => ({ name: v.name, role: v.availability || 'Registered Volunteer', lead: false }))
      : [];

    const combined = [...matchedVols];
    if (joinedIds.has(campaign.id) && session && session.username) {
      if (!combined.some((m) => m.name.toLowerCase() === session.username.toLowerCase())) {
        combined.unshift({ name: `${session.username} (You)`, role: 'Confirmed Volunteer', lead: false });
      }
    }

    DEFAULT_PARTICIPANTS.forEach((p) => {
      if (combined.length < 6 && !combined.some((m) => m.name === p.name)) {
        combined.push(p);
      }
    });

    rosterEl.innerHTML = combined
      .slice(0, 6)
      .map(
        (p) => `
        <li class="vol-roster-item">
          <span class="vr-avatar ${p.lead ? 'lead' : ''}" aria-hidden="true">${escapeHTML(makeInitials(p.name))}</span>
          <div class="vr-info">
            <strong>${escapeHTML(p.name)}</strong>
            <span>${escapeHTML(p.role)}</span>
          </div>
        </li>
      `
      )
      .join('');
  }

  function renderOtherCampaigns() {
    const listEl = document.getElementById('other-campaigns-list');
    const others = campaigns.filter((c) => c.id !== campaign.id).slice(0, 3);
    listEl.innerHTML = others
      .map((c) => {
        const imgSrc = c.image || CATEGORY_IMAGES[c.category] || FALLBACK_IMAGE;
        return `
          <a class="other-item" href="campaign-details.html?id=${encodeURIComponent(c.id)}">
            <img src="${escapeHTML(imgSrc)}" alt="${escapeHTML(c.title)}" onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}';" />
            <div class="other-meta">
              <strong>${escapeHTML(c.title)}</strong>
              <span>${escapeHTML(c.dateLabel || 'Upcoming')} · ${c.joined}/${c.goal}</span>
            </div>
          </a>
        `;
      })
      .join('');
  }

  function renderCampaign() {
    if (!campaign) return;
    const isJoined = joinedIds.has(campaign.id);
    const pct = Math.min(100, Math.round((campaign.joined / campaign.goal) * 100));
    const left = Math.max(0, campaign.goal - campaign.joined);
    const { date, time } = parseDateTime(campaign.dateLabel);
    const imgSrc = campaign.image || CATEGORY_IMAGES[campaign.category] || FALLBACK_IMAGE;

    document.title = `${campaign.title} — Cleana`;
    document.getElementById('bc-category').textContent = campaign.category;
    document.getElementById('bc-title').textContent = campaign.title;

    const imgEl = document.getElementById('det-img');
    imgEl.onerror = () => {
      imgEl.onerror = null;
      imgEl.src = FALLBACK_IMAGE;
    };
    imgEl.src = imgSrc;
    imgEl.alt = campaign.title;

    document.getElementById('det-category-badge').textContent = campaign.category;
    document.getElementById('det-status-badge').textContent = left === 0 ? 'Full' : `${left} spot${left === 1 ? '' : 's'} left`;
    document.getElementById('det-hero-date').textContent = campaign.dateLabel || 'Upcoming';
    document.getElementById('det-title').textContent = campaign.title;
    document.getElementById('det-hero-location').textContent = campaign.location;
    document.getElementById('det-description').textContent =
      campaign.description ||
      'Join fellow neighbors for an organized cleanup drive. Gloves, sorting bags, grabbers, and drinking water refills are provided at check-in.';

    document.getElementById('loc-title').textContent = campaign.location;

    // Volunteer counts & progress
    document.getElementById('det-vol-badge').textContent = `${campaign.joined} / ${campaign.goal} joined`;
    document.getElementById('det-vol-bar').style.width = `${pct}%`;
    document.getElementById('det-vol-joined-txt').textContent = `${campaign.joined} volunteers confirmed (${pct}%)`;
    document.getElementById('det-vol-left-txt').textContent = left === 0 ? 'Campaign is full' : `${left} spot${left === 1 ? '' : 's'} remaining`;

    const orgName = campaign.organizer || 'Cleana Organizer';
    document.getElementById('det-org-avatar').textContent = makeInitials(orgName);
    document.getElementById('det-org-name').textContent = orgName;

    // Sidebar summary
    document.getElementById('sum-date').textContent = date;
    document.getElementById('sum-time').textContent = time;
    document.getElementById('sum-location').textContent = campaign.location;
    document.getElementById('sum-bags').textContent = `${campaign.targetBags || 40} bags`;
    document.getElementById('sum-org').textContent = orgName;

    // Participate CTA
    participateBtn.textContent = isJoined ? 'Participating ✓ (Cancel)' : left === 0 ? 'Campaign full' : 'Participate in this drive';
    participateBtn.className = `btn btn-lg btn-full ${isJoined ? 'btn-joined' : 'btn-primary'}`;
    participateBtn.disabled = !isJoined && left === 0;

    renderRoster();
    renderOtherCampaigns();
  }

  participateBtn.addEventListener('click', () => {
    if (!campaign) return;
    if (joinedIds.has(campaign.id)) {
      joinedIds.delete(campaign.id);
      campaign.joined = Math.max(0, campaign.joined - 1);
      showToast(`Cancelled your spot for ${campaign.title}.`);
    } else {
      if (campaign.joined >= campaign.goal) {
        showToast('This campaign is currently full.');
        return;
      }
      joinedIds.add(campaign.id);
      campaign.joined += 1;
      showToast(`You're confirmed for ${campaign.title}!`);
    }
    saveJSON(CAMPAIGNS_KEY, campaigns);
    saveJSON(JOINED_KEY, Array.from(joinedIds));
    renderCampaign();
  });

  copyLinkBtn.addEventListener('click', async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        showToast('Campaign link copied to clipboard.');
        return;
      }
    } catch {
      // Fallback below
    }
    showToast(`Share URL ready: ${campaign.title}`);
  });

  renderCampaign();
})();
