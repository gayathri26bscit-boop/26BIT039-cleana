(() => {
  'use strict';

  const USERS_KEY = 'cleana_users_v1';
  const SESSION_KEY = 'cleana_session_v1';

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

  // Lightweight browser SHA-256 hash for local demo accounts
  async function hashPassword(password, salt) {
    const data = `${salt}:${password}`;
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      const bytes = new TextEncoder().encode(data);
      const digest = await window.crypto.subtle.digest('SHA-256', bytes);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    // Simple non-crypto fallback for older contexts
    let h = 5381;
    for (let i = 0; i < data.length; i += 1) {
      h = (h * 33) ^ data.charCodeAt(i);
    }
    return (h >>> 0).toString(16);
  }

  function makeInitials(name) {
    const parts = String(name || 'CL').trim().split(/[\s._-]+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return String(parts[0] || 'CL').slice(0, 2).toUpperCase();
  }

  // Elements
  const formsWrap = document.getElementById('auth-forms-wrap');
  const signedInView = document.getElementById('signed-in-view');
  const signedInAvatar = document.getElementById('signed-in-avatar');
  const signedInName = document.getElementById('signed-in-name');
  const signedInEmail = document.getElementById('signed-in-email');
  const logoutBtn = document.getElementById('auth-logout-btn');

  const heading = document.getElementById('auth-heading');
  const subheading = document.getElementById('auth-subheading');
  const alertBox = document.getElementById('auth-alert');
  const loginForm = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');
  const tabBtns = document.querySelectorAll('.auth-tab');
  const switchBtns = document.querySelectorAll('[data-switch-mode]');
  const toastRegion = document.getElementById('toast-region');

  const signupPasswordInput = document.getElementById('signup-password');
  const strengthBars = document.getElementById('strength-bars');
  const strengthLabel = document.getElementById('strength-label');
  const forgotBtn = document.getElementById('forgot-password-btn');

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

  function showAlert(message, type = 'error') {
    alertBox.textContent = message;
    alertBox.classList.toggle('success', type === 'success');
    alertBox.hidden = false;
  }

  function clearAlert() {
    alertBox.hidden = true;
    alertBox.textContent = '';
    document.querySelectorAll('.input-wrap input.invalid').forEach((el) => el.classList.remove('invalid'));
  }

  function setMode(mode) {
    const isSignup = mode === 'signup';
    clearAlert();
    loginForm.hidden = isSignup;
    signupForm.hidden = !isSignup;

    tabBtns.forEach((btn) => {
      const active = btn.dataset.mode === (isSignup ? 'signup' : 'login');
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    heading.textContent = isSignup ? 'Create your account' : 'Welcome back';
    subheading.textContent = isSignup
      ? 'Join Cleana to launch drives and track neighborhood impact.'
      : 'Log in to continue coordinating your cleanup campaigns.';

    if (history.replaceState) {
      history.replaceState(null, '', isSignup ? '#signup' : '#login');
    }
  }

  function checkSession() {
    const session = loadJSON(SESSION_KEY, null);
    if (session && session.email && session.username) {
      formsWrap.hidden = true;
      signedInView.hidden = false;
      signedInAvatar.textContent = makeInitials(session.username);
      signedInName.textContent = session.username;
      signedInEmail.textContent = session.email;
    } else {
      formsWrap.hidden = false;
      signedInView.hidden = true;
    }
  }

  // Tab & switch listeners
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.dataset.mode));
  });
  switchBtns.forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.dataset.switchMode));
  });

  // Show/hide password toggle
  document.querySelectorAll('[data-toggle-pw]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.togglePw);
      if (!input) return;
      const isHidden = input.type === 'password';
      input.type = isHidden ? 'text' : 'password';
      btn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
      btn.querySelector('.eye-open').toggleAttribute('hidden', isHidden);
      btn.querySelector('.eye-closed').toggleAttribute('hidden', !isHidden);
    });
  });

  // Live password strength indicator
  function evaluateStrength(pw) {
    let score = 0;
    if (pw.length >= 8) score += 1;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
    if (/\d/.test(pw)) score += 1;
    if (/[^A-Za-z0-9]/.test(pw)) score += 1;
    return score;
  }
  if (signupPasswordInput && strengthBars && strengthLabel) {
    signupPasswordInput.addEventListener('input', () => {
      const pw = signupPasswordInput.value;
      strengthBars.className = 'strength-bars';
      if (!pw) {
        strengthLabel.textContent = 'Use 8+ chars';
        return;
      }
      const score = evaluateStrength(pw);
      const lvl = Math.max(1, score);
      strengthBars.classList.add(`lvl-${lvl}`);
      const labels = ['Weak', 'Fair', 'Good', 'Strong'];
      strengthLabel.textContent = labels[lvl - 1];
    });
  }

  // Forgot password helper
  forgotBtn.addEventListener('click', () => {
    const email = document.getElementById('login-email').value.trim();
    if (email) {
      showAlert(`Password reset is unavailable in local demo mode. Try signing up with a new account for ${email}.`, 'success');
    } else {
      showAlert('Enter your email above or switch to Sign up to create a local demo account.', 'success');
    }
  });

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Sign Up submit
  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlert();

    const usernameEl = document.getElementById('signup-username');
    const emailEl = document.getElementById('signup-email');
    const passwordEl = document.getElementById('signup-password');

    const username = usernameEl.value.trim();
    const email = emailEl.value.trim().toLowerCase();
    const password = passwordEl.value;

    if (username.length < 3) {
      usernameEl.classList.add('invalid');
      usernameEl.focus();
      showAlert('Username must be at least 3 characters.');
      return;
    }
    if (!emailRegex.test(email)) {
      emailEl.classList.add('invalid');
      emailEl.focus();
      showAlert('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      passwordEl.classList.add('invalid');
      passwordEl.focus();
      showAlert('Password must be at least 8 characters long.');
      return;
    }

    const users = loadJSON(USERS_KEY, []);
    if (users.some((u) => u.email === email)) {
      emailEl.classList.add('invalid');
      showAlert('An account with this email already exists. Please log in instead.');
      return;
    }

    const salt = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const hash = await hashPassword(password, salt);

    users.push({ username, email, salt, hash, createdAt: new Date().toISOString() });
    saveJSON(USERS_KEY, users);
    saveJSON(SESSION_KEY, { username, email, loggedInAt: new Date().toISOString() });

    showAlert(`Account created! Welcome to Cleana, ${username}.`, 'success');
    showToast(`Welcome aboard, ${username}!`);
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 900);
  });

  // Log In submit
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlert();

    const emailEl = document.getElementById('login-email');
    const passwordEl = document.getElementById('login-password');

    const email = emailEl.value.trim().toLowerCase();
    const password = passwordEl.value;

    if (!emailRegex.test(email)) {
      emailEl.classList.add('invalid');
      emailEl.focus();
      showAlert('Please enter a valid email address.');
      return;
    }
    if (!password) {
      passwordEl.classList.add('invalid');
      passwordEl.focus();
      showAlert('Please enter your password.');
      return;
    }

    const users = loadJSON(USERS_KEY, []);
    const user = users.find((u) => u.email === email);
    if (!user) {
      emailEl.classList.add('invalid');
      showAlert('No account found for that email. Try creating one on the Sign up tab.');
      return;
    }

    const hash = await hashPassword(password, user.salt);
    if (hash !== user.hash) {
      passwordEl.classList.add('invalid');
      passwordEl.focus();
      showAlert('Incorrect password. Please try again.');
      return;
    }

    saveJSON(SESSION_KEY, {
      username: user.username,
      email: user.email,
      remember: document.getElementById('remember-me').checked,
      loggedInAt: new Date().toISOString(),
    });

    showAlert(`Logged in as ${user.username}. Redirecting...`, 'success');
    showToast(`Welcome back, ${user.username}!`);
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 750);
  });

  // Logout
  logoutBtn.addEventListener('click', () => {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore
    }
    showToast('You have been logged out.');
    checkSession();
    setMode('login');
  });

  // Initial mode from URL query or hash
  const params = new URLSearchParams(window.location.search);
  const initialMode = params.get('mode') === 'signup' || window.location.hash === '#signup' ? 'signup' : 'login';
  setMode(initialMode);
  checkSession();
})();
