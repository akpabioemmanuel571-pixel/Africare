/**
 * AFRICARE - Healthcare Platform
 * Vanilla JS app logic
 * ---------------------------------------
 * Features:
 * - 3-role login (patient, doctor, hospital/general)
 * - 5 pages: Home, Search, Bookings, Payment, Profile
 * - Doctor listing by category + search/filter
 * - Booking flow + status tracking (scheduled/pending/completed)
 * - Payment flow (demo) that records transactions
 * - Finance overview (money in / out) for business visibility (hospital role)
 * - LocalStorage persistence
 */

(function () {
  'use strict';

  // --------------------------------------------------
  // DATA
  // --------------------------------------------------
  const STORAGE_KEY = 'africare_v1';

  const DOCTORS = [
    {
      id: 'd1',
      name: 'Dr. Amina Yusuf',
      specialty: 'General Physician',
      category: 'General Medicine',
      price: 8000,
      rating: 4.9,
      reviews: 124,
      available: true,
      hospital: 'Lagos City Clinic',
      experience: '10 yrs',
      avatarClass: '',
      initials: 'AY'
    },
    {
      id: 'd2',
      name: 'Dr. Chinedu Okafor',
      specialty: 'Cardiologist',
      category: 'Cardiology',
      price: 15000,
      rating: 4.8,
      reviews: 98,
      available: true,
      hospital: 'HeartCare Abuja',
      experience: '12 yrs',
      avatarClass: 'alt1',
      initials: 'CO'
    },
    {
      id: 'd3',
      name: 'Dr. Fatima Bello',
      specialty: 'Pediatrician',
      category: 'Pediatrics',
      price: 10000,
      rating: 4.9,
      reviews: 156,
      available: true,
      hospital: 'Sunrise Children Hospital',
      experience: '9 yrs',
      avatarClass: 'alt2',
      initials: 'FB'
    },
    {
      id: 'd4',
      name: 'Dr. Samuel Adeyemi',
      specialty: 'Dermatologist',
      category: 'Dermatology',
      price: 12000,
      rating: 4.7,
      reviews: 87,
      available: false,
      hospital: 'Skin & Wellness Centre',
      experience: '8 yrs',
      avatarClass: 'alt3',
      initials: 'SA'
    },
    {
      id: 'd5',
      name: 'Dr. Grace Mensah',
      specialty: 'Obstetrician & Gynecologist',
      category: 'Obstetrics & Gynecology',
      price: 14000,
      rating: 4.8,
      reviews: 143,
      available: true,
      hospital: "Women\'s Health Accra",
      experience: '11 yrs',
      avatarClass: 'alt4',
      initials: 'GM'
    },
    {
      id: 'd6',
      name: 'Dr. Ibrahim Musa',
      specialty: 'Orthopedic Surgeon',
      category: 'Orthopedics',
      price: 18000,
      rating: 4.6,
      reviews: 72,
      available: true,
      hospital: 'Unity Orthopedic Clinic',
      experience: '14 yrs',
      avatarClass: 'alt1',
      initials: 'IM'
    },
    {
      id: 'd7',
      name: 'Dr. Kemi Adebayo',
      specialty: 'Neurologist',
      category: 'Neurology',
      price: 20000,
      rating: 4.9,
      reviews: 65,
      available: false,
      hospital: 'NeuroCare Lagos',
      experience: '15 yrs',
      avatarClass: '',
      initials: 'KA'
    },
    {
      id: 'd8',
      name: 'Dr. Tunde Balogun',
      specialty: 'Dentist',
      category: 'Dentistry',
      price: 9000,
      rating: 4.7,
      reviews: 110,
      available: true,
      hospital: 'Smile Dental Clinic',
      experience: '7 yrs',
      avatarClass: 'alt2',
      initials: 'TB'
    }
  ];

  const CATEGORIES = [
    { id: 'all', name: 'All', icon: '🩺', tone: 'teal' },
    { id: 'General Medicine', name: 'General Medicine', icon: '🩺', tone: 'teal' },
    { id: 'Cardiology', name: 'Cardiology', icon: '❤️', tone: 'rose' },
    { id: 'Pediatrics', name: 'Pediatrics', icon: '🧸', tone: 'amber' },
    { id: 'Dermatology', name: 'Dermatology', icon: '✨', tone: 'purple' },
    { id: 'Obstetrics & Gynecology', name: 'OB-GYN', icon: '🤰', tone: 'rose' },
    { id: 'Orthopedics', name: 'Orthopedics', icon: '🦴', tone: 'blue' },
    { id: 'Neurology', name: 'Neurology', icon: '🧠', tone: 'purple' },
    { id: 'Dentistry', name: 'Dentistry', icon: '🦷', tone: 'green' }
  ];

  // Demo business expenses (money out) for finance view
  const DEFAULT_EXPENSES = [
    { id: 'e1', label: 'Clinic supplies', amount: 45000, date: daysAgoISO(6), type: 'out' },
    { id: 'e2', label: 'Staff support', amount: 80000, date: daysAgoISO(4), type: 'out' },
    { id: 'e3', label: 'Utility bills', amount: 25000, date: daysAgoISO(2), type: 'out' }
  ];

  // --------------------------------------------------
  // STATE
  // --------------------------------------------------
  let state = loadState();
  let activeRole = 'patient'; // on login screen
  let currentPage = 'home';
  let searchQuery = '';
  let searchCategory = 'all';
  let bookingTab = 'scheduled';
  let selectedPayDoctorId = null;
  let selectedPayBookingId = null;
  let pendingBookingDoctorId = null;
  let confirmAction = null;

  // --------------------------------------------------
  // UTILITIES
  // --------------------------------------------------
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return {
            user: parsed.user || null,
            accounts: Array.isArray(parsed.accounts) ? parsed.accounts : [],
            bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
            transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
            expenses: Array.isArray(parsed.expenses) ? parsed.expenses : DEFAULT_EXPENSES.slice(),
            messages: Array.isArray(parsed.messages) ? parsed.messages : [],
            doctorProfiles: parsed.doctorProfiles && typeof parsed.doctorProfiles === 'object' ? parsed.doctorProfiles : {},
            reviews: Array.isArray(parsed.reviews) ? parsed.reviews : []
          };
        }
      }
    } catch (e) { /* ignore */ }
    return {
      user: null,
      accounts: [],
      bookings: [],
      transactions: [],
      expenses: DEFAULT_EXPENSES.slice(),
      messages: [],
      doctorProfiles: {},
      reviews: [
        { id: uid('rv'), patientName: 'Amina Yusuf', doctorName: 'Dr. Amina Yusuf', rating: 5, comment: 'Very kind and thorough consultation.', date: daysAgoISO(3) },
        { id: uid('rv'), patientName: 'Chidi Nwosu', doctorName: 'Dr. Chinedu Okafor', rating: 4, comment: 'Clear explanation and helpful follow-up.', date: daysAgoISO(5) }
      ]
    };
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function uid(prefix) {
    return prefix + '_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
  }

  function escapeHTML(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatNaira(amount) {
    const n = Number(amount) || 0;
    return '₦' + n.toLocaleString('en-NG');
  }

  function formatDateLong(isoDate) {
    if (!isoDate) return '-';
    const d = new Date(isoDate + 'T00:00:00');
    if (isNaN(d.getTime())) return isoDate;
    return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  }

  function formatDateTime(iso) {
    if (!iso) return '-';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '-';
    return d.toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  function formatTime12(timeStr) {
    if (!timeStr) return '';
    const parts = timeStr.split(':');
    if (parts.length < 2) return timeStr;
    let h = parseInt(parts[0], 10);
    const m = parts[1];
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    if (h === 0) h = 12;
    return h + ':' + m + ' ' + ampm;
  }

  function todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function daysAgoISO(days) {
    const d = new Date();
    d.setDate(d.getDate() - days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function daysFromNowISO(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function getInitials(name) {
    if (!name) return 'U';
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'U';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function getDoctorById(id) {
    return DOCTORS.find(d => d.id === id) || null;
  }

  function getCategoryCount(catId) {
    if (catId === 'all') return DOCTORS.length;
    return DOCTORS.filter(d => d.category === catId).length;
  }

  function roleLabel(role) {
    const map = { patient: 'Patient', doctor: 'Doctor', hospital: 'Hospital (General)', owner: 'Owner' };
    return map[role] || 'User';
  }

  function roleLabelShort(role) {
    const map = { patient: 'Patient', doctor: 'Doctor', hospital: 'Hospital', owner: 'Owner' };
    return map[role] || 'User';
  }

  function isLoggedIn() {
    return !!(state.user && state.user.name);
  }

  function currentUser() {
    return state.user;
  }

  // --------------------------------------------------
  // SEED DEMO DATA (per user, gentle)
  // --------------------------------------------------
  function seedDemoDataForUser() {
    if (!state.user) return;
    // Only seed if this user has no bookings yet
    if (state.bookings.length > 0) return;

    const name = state.user.name;
    const role = state.user.role;

    // Seed a few bookings so the UI feels alive
    const demo = [
      {
        id: uid('bk'),
        doctorId: 'd1',
        doctorName: 'Dr. Amina Yusuf',
        specialty: 'General Physician',
        category: 'General Medicine',
        price: 8000,
        date: daysFromNowISO(2),
        time: '10:00',
        reason: 'General check-up',
        status: 'scheduled',
        patientName: role === 'patient' ? name : 'Amina Yusuf',
        patientContact: role === 'patient' ? (state.user.contact || '') : 'amina@example.com',
        createdAt: new Date().toISOString(),
        paid: true,
        paymentMethod: 'card'
      },
      {
        id: uid('bk'),
        doctorId: 'd3',
        doctorName: 'Dr. Fatima Bello',
        specialty: 'Pediatrician',
        category: 'Pediatrics',
        price: 10000,
        date: daysFromNowISO(5),
        time: '14:30',
        reason: 'Child consultation',
        status: 'pending',
        patientName: role === 'patient' ? name : 'Chidi Nwosu',
        patientContact: role === 'patient' ? (state.user.contact || '') : 'chidi@example.com',
        createdAt: new Date().toISOString(),
        paid: false,
        paymentMethod: null
      },
      {
        id: uid('bk'),
        doctorId: 'd2',
        doctorName: 'Dr. Chinedu Okafor',
        specialty: 'Cardiologist',
        category: 'Cardiology',
        price: 15000,
        date: daysAgoISO(10),
        time: '09:15',
        reason: 'Blood pressure review',
        status: 'completed',
        patientName: role === 'patient' ? name : 'Bola Ade',
        patientContact: role === 'patient' ? (state.user.contact || '') : 'bola@example.com',
        createdAt: new Date(Date.now() - 86400000 * 12).toISOString(),
        paid: true,
        paymentMethod: 'transfer'
      }
    ];

    state.bookings = demo;

    // Seed matching transactions for paid demo bookings (money in)
    const paidBookings = demo.filter(b => b.paid);
    state.transactions = paidBookings.map(b => ({
      id: uid('tx'),
      type: 'in',
      label: 'Consultation payment - ' + b.doctorName,
      amount: b.price + 500, // includes service fee
      date: b.date,
      method: b.paymentMethod || 'card',
      bookingId: b.id,
      createdAt: b.createdAt
    }));

    // Ensure default expenses exist
    if (!state.expenses || state.expenses.length === 0) {
      state.expenses = DEFAULT_EXPENSES.slice();
    }

    saveState();
  }

  // --------------------------------------------------
  // DOM HELPERS
  // --------------------------------------------------
  function $(id) { return document.getElementById(id); }
  function q(sel, root) { return (root || document).querySelector(sel); }
  function qa(sel, root) { return Array.from((root || document).querySelectorAll(sel)); }

  function showToast(message, type) {
    const container = $('toastContainer');
    const t = document.createElement('div');
    t.className = 'toast ' + (type || '');
    t.textContent = message;
    container.appendChild(t);
    setTimeout(() => { t.remove(); }, 3400);
  }

  function openModal(id) {
    const el = $(id);
    if (el) el.classList.add('show');
  }
  function closeModal(id) {
    const el = $(id);
    if (el) el.classList.remove('show');
  }

  function showConfirm({ title, message, okText, cancelText, danger }) {
    $('confirmModalTitle').textContent = title || 'Confirm';
    $('confirmModalMessage').textContent = message || 'Are you sure?';
    const okBtn = $('confirmOkBtn');
    okBtn.textContent = okText || 'Confirm';
    okBtn.className = 'btn-primary' + (danger ? ' danger-btn' : '');
    $('confirmCancelBtn').textContent = cancelText || 'Cancel';
    openModal('confirmModal');
    return new Promise((resolve) => {
      confirmAction = resolve;
    });
  }

  function resolveConfirm(val) {
    if (confirmAction) {
      confirmAction(val);
      confirmAction = null;
    }
    closeModal('confirmModal');
  }

  // --------------------------------------------------
  // AUTH / SESSION
  // --------------------------------------------------
  let authMode = 'login'; // 'login' | 'signup'

  function isOwnerMode() {
    return window.location.hash.toLowerCase() === '#owner';
  }

  function setAuthMode(mode) {
    authMode = mode === 'signup' ? 'signup' : 'login';
    const isSignup = authMode === 'signup';
    qa('.auth-mode-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.authMode === authMode));
    $('confirmPasswordField').classList.toggle('hidden', !isSignup);
    $('nameField').classList.toggle('hidden', !isSignup && !isOwnerMode()); // name needed for signup; for login we can derive
    // For login, keep name visible but optional? Simpler: show name for signup, hide for login except owner (owner can sign in simple)
    $('nameField').classList.toggle('hidden', !isSignup);
    $('loginBtnText').textContent = isSignup ? 'Create account' : 'Sign in';
    $('authSwitchCopy').innerHTML = isSignup
      ? 'Already have an account? <button type="button" class="link-btn inline-link" id="authSwitchLink">Sign in</button>'
      : 'Don\'t have an account? <button type="button" class="link-btn inline-link" id="authSwitchLink">Create one</button>';
    $('authSwitchLink').addEventListener('click', () => setAuthMode(isSignup ? 'login' : 'signup'));
    const err = $('loginError'); err.textContent=''; err.classList.remove('show');
    // adjust autocomplete
    $('loginPassword').setAttribute('autocomplete', isSignup ? 'new-password' : 'current-password');
  }

  function applyOwnerModeUI() {
    const owner = isOwnerMode();
    const banner = $('ownerModeBanner');
    const roleTabs = $('roleTabs');
    const loginTitle = q('.login-card-top h2');
    const loginSub = q('.login-card-top .muted');

    if (owner) {
      activeRole = 'owner';
      if (banner) banner.classList.remove('hidden');
      if (roleTabs) roleTabs.classList.add('hidden');
      if (loginTitle) loginTitle.textContent = 'Owner sign in';
      if (loginSub) loginSub.textContent = 'Private access for the business owner only.';
      setActiveRole('owner');
      // hide auth mode switch for owner (owner uses sign in; can also create once)
      $('authModeSwitch').classList.add('hidden');
      $('authSwitchCopy').classList.add('hidden');
      $('nameField').classList.remove('hidden');
    } else {
      if (banner) banner.classList.add('hidden');
      if (roleTabs) roleTabs.classList.remove('hidden');
      if (loginTitle) loginTitle.textContent = 'Sign in to AFRICARE';
      if (loginSub) loginSub.textContent = 'Choose your role and continue.';
      $('authModeSwitch').classList.remove('hidden');
      $('authSwitchCopy').classList.remove('hidden');
      if (!['patient', 'doctor', 'hospital'].includes(activeRole)) activeRole = 'patient';
      setActiveRole(activeRole);
      setAuthMode(authMode);
    }
  }

  function setActiveRole(role) {
    activeRole = role;
    qa('.role-tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.role === role);
    });
    const idLabel = $('idLabel');
    const idInput = $('loginId');
    const nameInput = $('loginName');
    if (role === 'doctor') {
      idLabel.textContent = 'Work email or ID';
      idInput.placeholder = 'e.g. dr.yusuf@hospital.com';
      nameInput.placeholder = 'e.g. Dr. Amina Yusuf';
    } else if (role === 'hospital') {
      idLabel.textContent = 'Hospital email or ID';
      idInput.placeholder = 'e.g. admin@africare-hospital.com';
      nameInput.placeholder = 'e.g. Hospital Admin';
    } else if (role === 'owner') {
      idLabel.textContent = 'Owner email or ID';
      idInput.placeholder = 'e.g. owner@africare.com';
      nameInput.placeholder = 'e.g. Business Owner';
    } else {
      idLabel.textContent = 'Email or phone';
      idInput.placeholder = 'e.g. amina@example.com';
      nameInput.placeholder = 'e.g. Amina Yusuf';
    }
  }

  function normalizeId(v) { return String(v || '').trim().toLowerCase(); }

  function findAccount(role, contact) {
    const id = normalizeId(contact);
    return (state.accounts || []).find(a => a.role === role && normalizeId(a.contact) === id) || null;
  }

  function upsertAccount(account) {
    if (!Array.isArray(state.accounts)) state.accounts = [];
    const idx = state.accounts.findIndex(a => a.role === account.role && normalizeId(a.contact) === normalizeId(account.contact));
    if (idx >= 0) state.accounts[idx] = Object.assign({}, state.accounts[idx], account);
    else state.accounts.push(account);
  }

  function handleLogin(e) {
    e.preventDefault();
    const name = $('loginName').value.trim();
    const contact = $('loginId').value.trim();
    const password = $('loginPassword').value.trim();
    const confirm = $('loginPasswordConfirm') ? $('loginPasswordConfirm').value.trim() : '';
    const err = $('loginError');
    const role = isOwnerMode() ? 'owner' : activeRole;
    const isSignup = authMode === 'signup' && !isOwnerMode();

    if (isSignup && !name) { err.textContent = 'Please enter your full name.'; err.classList.add('show'); return; }
    if (!contact) { err.textContent = role === 'owner' ? 'Please enter your owner email or ID.' : 'Please enter your email or phone/ID.'; err.classList.add('show'); return; }
    if (!password) { err.textContent = 'Please enter your password.'; err.classList.add('show'); return; }
    if (password.length < 4) { err.textContent = 'Password must be at least 4 characters.'; err.classList.add('show'); return; }
    if (isSignup) {
      if (!confirm) { err.textContent = 'Please confirm your password.'; err.classList.add('show'); return; }
      if (password !== confirm) { err.textContent = 'Passwords do not match.'; err.classList.add('show'); return; }
      const existing = findAccount(role, contact);
      if (existing) { err.textContent = 'An account with this email/ID already exists for this role. Please sign in.'; err.classList.add('show'); return; }
      upsertAccount({ name, contact, role, password, createdAt: new Date().toISOString() });
    } else {
      // Sign in: if account exists, validate password; if not, create a lightweight local account for demo continuity
      const existing = findAccount(role, contact);
      if (existing) {
        if (existing.password !== password) { err.textContent = 'Incorrect password. Please try again.'; err.classList.add('show'); return; }
      } else {
        // No stored account yet (legacy/demo). Require name for first-time owner; for others create from input.
        if (!name && role === 'owner') { err.textContent = 'Please enter your full name.'; err.classList.add('show'); return; }
        upsertAccount({ name: name || (role === 'doctor' ? 'Doctor' : role === 'hospital' ? 'Hospital Admin' : 'Patient'), contact, role, password, createdAt: new Date().toISOString() });
      }
    }

    const account = findAccount(role, contact);
    err.textContent = '';
    err.classList.remove('show');

    state.user = {
      name: (account && account.name) || name || 'User',
      contact: contact,
      role: role,
      memberSince: (account && account.createdAt) || (state.user && state.user.memberSince) || new Date().toISOString()
    };
    saveState();
    seedDemoDataForUser();
    // ensure doctor profile shell exists
    if (role === 'doctor') {
      state.doctorProfiles = state.doctorProfiles || {};
      const key = normalizeId(contact);
      if (!state.doctorProfiles[key]) {
        state.doctorProfiles[key] = { contact, name: state.user.name, credentials: '', bio: '', experience: '', specialty: '', hospital: '', availability: 'available', schedule: [] };
        saveState();
      }
    }

    $('loginForm').reset();
    setAuthMode('login');
    enterApp();
    showToast((isSignup ? 'Account created. Welcome to AFRICARE, ' : 'Welcome to AFRICARE, ') + (state.user.name.split(' ')[0] || 'there') + '!', 'success');
  }

  function enterApp() {
    $('loginView').classList.add('hidden');
    $('appView').classList.remove('hidden');
    syncUserUI();
    goToPage('home');
  }

  function showLogin() {
    $('appView').classList.add('hidden');
    $('loginView').classList.remove('hidden');
    closeSidebar();
  }

  function logout() {
    state.user = null;
    // keep bookings/transactions/expenses for demo continuity? We'll keep them.
    saveState();
    showLogin();
    showToast('You have been logged out.');
  }

  function syncUserUI() {
    const user = currentUser();
    if (!user) return;
    const initials = getInitials(user.name);
    const rLabel = roleLabelShort(user.role);
    $('sidebarAvatar').textContent = initials;
    $('topAvatar').textContent = initials;
    $('profileAvatar').textContent = initials;
    $('sidebarUserName').textContent = user.name;
    $('sidebarUserRole').textContent = roleLabel(user.role);
    $('rolePill').textContent = rLabel;
    $('profileRolePill').textContent = roleLabel(user.role);
    $('profileName').textContent = user.name;
    $('profileContact').textContent = user.contact;
    $('infoName').textContent = user.name;
    $('infoContact').textContent = user.contact;
    $('infoRole').textContent = roleLabel(user.role);
    $('infoMemberSince').textContent = formatDateLong((user.memberSince || '').slice(0, 10));

    // Owner-only nav visibility
    const isOwner = user.role === 'owner';
    qa('.owner-only-nav').forEach(el => el.classList.toggle('hidden', !isOwner));

    // Greeting
    const first = user.name.split(' ')[0] || 'there';
    const greet = $('heroGreeting');
    if (user.role === 'doctor') {
      greet.innerHTML = 'Welcome back, <span class="accent-word">' + escapeHTML(first) + '</span>.';
      $('heroSub').textContent = 'View your schedule, manage appointments, and keep track of your consultations in one place.';
      $('heroSearchBtn').innerHTML = '<span>Browse doctors</span><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>';
      $('bookingsSubtitle').textContent = 'Manage scheduled, pending, and completed appointments.';
    } else if (user.role === 'hospital') {
      greet.innerHTML = 'Hospital dashboard, <span class="accent-word">' + escapeHTML(first) + '</span>.';
      $('heroSub').textContent = 'Oversee bookings and monitor consultations in one place.';
      $('heroSearchBtn').innerHTML = '<span>Browse doctors</span><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>';
      $('bookingsSubtitle').textContent = 'Overview of all scheduled, pending, and completed consultations.';
    } else if (user.role === 'owner') {
      greet.innerHTML = 'Welcome, <span class="accent-word">' + escapeHTML(first) + '</span>.';
      $('heroSub').textContent = 'Manage the platform and track business finances from the owner dashboard.';
      $('heroSearchBtn').innerHTML = '<span>Open finance</span><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 5-7"/></svg>';
      $('bookingsSubtitle').textContent = 'Overview of scheduled, pending, and completed consultations.';
    } else {
      greet.innerHTML = 'Find the right doctor, <span class="accent-word">faster</span>.';
      $('heroSub').textContent = 'Browse trusted specialists, check availability, and book a consultation in minutes.';
      $('bookingsSubtitle').textContent = 'Track your scheduled, pending, and completed consultations.';
    }

    renderFinance();
  }

  // --------------------------------------------------
  // NAVIGATION
  // --------------------------------------------------
  const PAGE_TITLES = {
    home: { title: 'Home', kicker: 'Welcome' },
    search: { title: 'Search', kicker: 'Find care' },
    bookings: { title: 'Bookings', kicker: 'Appointments' },
    payment: { title: 'Payment', kicker: 'Consultation payment' },
    finance: { title: 'Finance', kicker: 'Owner dashboard' },
    profile: { title: 'Profile', kicker: 'Your account' }
  };

  function goToPage(page, options) {
    const opts = options || {};
    const user = currentUser();
    // Guard owner-only page
    if (page === 'finance' && (!user || user.role !== 'owner')) {
      showToast('Finance is available to the owner only.', 'error');
      page = 'home';
    }
    currentPage = page;

    qa('.page').forEach(p => p.classList.toggle('active', p.id === 'page-' + page));
    qa('.nav-item[data-page]').forEach(btn => btn.classList.toggle('active', btn.dataset.page === page));
    qa('.mobile-nav-item[data-page]').forEach(btn => btn.classList.toggle('active', btn.dataset.page === page));

    const meta = PAGE_TITLES[page] || { title: page, kicker: '' };
    $('pageTitle').textContent = meta.title;
    $('pageKicker').textContent = meta.kicker;

    // Render page content
    if (page === 'home') renderHome();
    if (page === 'search') renderSearch();
    if (page === 'bookings') { renderBookings(); renderMessages(); }
    if (page === 'payment') renderPayment();
    if (page === 'finance') renderFinancePage();
    if (page === 'profile') renderProfile();

    closeSidebar();
    if (!opts.preserveScroll) {
      document.querySelector('.content').scrollTop = 0;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function openSidebar() {
    $('sidebar').classList.add('open');
    $('sidebarOverlay').classList.add('show');
    $('mobileMenuBtn').setAttribute('aria-expanded', 'true');
  }
  function closeSidebar() {
    $('sidebar').classList.remove('open');
    $('sidebarOverlay').classList.remove('show');
    $('mobileMenuBtn').setAttribute('aria-expanded', 'false');
  }
  function toggleSidebar() {
    if ($('sidebar').classList.contains('open')) closeSidebar();
    else openSidebar();
  }

  // --------------------------------------------------
  // RENDER: HOME
  // --------------------------------------------------
  function renderHome() {
    const user = currentUser();
    const role = user ? user.role : 'patient';
    const isDoctor = role === 'doctor';
    const isHospital = role === 'hospital';

    $('doctorDashboard').classList.toggle('hidden', !isDoctor);
    $('hospitalDashboard').classList.toggle('hidden', !isHospital);
    $('patientCategoriesSection').classList.toggle('hidden', isDoctor || isHospital);
    $('patientDoctorsSection').classList.toggle('hidden', isDoctor || isHospital);

    if (isDoctor) renderDoctorDashboard();
    if (isHospital) renderHospitalDashboard();
    if (!isDoctor && !isHospital) { renderCategories(); renderHomeDoctors(); }
    renderFinance();
  }

  function renderCategories() {
    const grid = $('categoryGrid');
    grid.innerHTML = CATEGORIES.map(cat => {
      const count = getCategoryCount(cat.id);
      const icon = cat.icon;
      return `
        <button class="category-card" data-category="${escapeHTML(cat.id)}" type="button">
          <div class="cat-icon ${escapeHTML(cat.tone || 'teal')}">${icon}</div>
          <span class="cat-name">${escapeHTML(cat.name)}</span>
          <span class="cat-count">${count} doctor${count === 1 ? '' : 's'}</span>
        </button>
      `;
    }).join('');

    qa('.category-card', grid).forEach(btn => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.category;
        searchCategory = cat;
        searchQuery = '';
        goToPage('search');
      });
    });
  }

  function renderHomeDoctors() {
    const grid = $('homeDoctorGrid');
    const docs = DOCTORS.slice(0, 4);
    grid.innerHTML = docs.map(doc => doctorCardHTML(doc)).join('');
    bindDoctorCardActions(grid);
  }

  function doctorCardHTML(doc) {
    const availClass = doc.available ? 'available' : 'busy';
    const availText = doc.available ? 'Available' : 'Unavailable';
    return `
      <article class="doctor-card" data-doctor-id="${escapeHTML(doc.id)}">
        <div class="doc-card-top">
          <div class="doc-avatar ${escapeHTML(doc.avatarClass || '')}">${escapeHTML(doc.initials)}</div>
          <div class="doc-card-meta">
            <p class="doc-name">${escapeHTML(doc.name)}</p>
            <p class="doc-spec">${escapeHTML(doc.specialty)}</p>
          </div>
        </div>
        <div class="doc-card-badges">
          <span class="pill-soft ${availClass}">${availText}</span>
          <span class="rating-pill">
            <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M12 17.3 6.2 21l1.6-6.8L2 9.5l6.9-.6L12 2.5l3.1 6.4 6.9.6-5.8 4.7 1.6 6.8z"/></svg>
            <span>${doc.rating.toFixed(1)}</span>
          </span>
          <span class="pill-soft">${escapeHTML(doc.experience)}</span>
        </div>
        <div class="doc-card-bottom">
          <div class="doc-price">
            <span class="doc-price-label">Consultation</span>
            <span class="doc-price-val">${formatNaira(doc.price)}</span>
          </div>
          <button class="btn-book" data-book-doctor="${escapeHTML(doc.id)}" type="button">Book</button>
        </div>
      </article>
    `;
  }

  function bindDoctorCardActions(root) {
    qa('[data-book-doctor]', root).forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openBookingModal(btn.dataset.bookDoctor);
      });
    });
    // clicking the card goes to payment/doctor details
    qa('.doctor-card[data-doctor-id]', root).forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-book-doctor]')) return;
        selectDoctorForPayment(card.dataset.doctorId);
        goToPage('payment');
      });
    });
  }

  // --------------------------------------------------
  // RENDER: SEARCH
  // --------------------------------------------------
  function renderSearch() {
    renderFilterChips();
    renderSearchResults();
    // sync input
    const input = $('doctorSearchInput');
    if (input && input.value !== searchQuery) input.value = searchQuery;
  }

  function renderFilterChips() {
    const wrap = $('filterChips');
    wrap.innerHTML = CATEGORIES.map(cat => {
      const active = cat.id === searchCategory ? 'active' : '';
      return `<button class="filter-chip ${active}" data-filter="${escapeHTML(cat.id)}" type="button">${escapeHTML(cat.name)}</button>`;
    }).join('');
    qa('.filter-chip', wrap).forEach(btn => {
      btn.addEventListener('click', () => {
        searchCategory = btn.dataset.filter;
        renderFilterChips();
        renderSearchResults();
      });
    });
  }

  function getFilteredDoctors() {
    const qStr = searchQuery.trim().toLowerCase();
    return DOCTORS.filter(doc => {
      const matchesCat = searchCategory === 'all' || doc.category === searchCategory;
      const hay = (doc.name + ' ' + doc.specialty + ' ' + doc.category + ' ' + doc.hospital).toLowerCase();
      const matchesQ = !qStr || hay.indexOf(qStr) !== -1;
      return matchesCat && matchesQ;
    });
  }

  function renderSearchResults() {
    const list = $('searchDoctorList');
    const docs = getFilteredDoctors();
    $('searchResultCount').textContent = docs.length + ' doctor' + (docs.length === 1 ? '' : 's') + ' found';

    if (docs.length === 0) {
      list.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </div>
          <h4>No doctors found</h4>
          <p>Try a different name, specialty, or category.</p>
        </div>`;
      return;
    }

    list.innerHTML = docs.map(doc => {
      const availClass = doc.available ? 'available' : 'busy';
      const availText = doc.available ? 'Available' : 'Unavailable';
      return `
        <article class="doctor-list-card" data-doctor-id="${escapeHTML(doc.id)}">
          <div class="doc-list-main">
            <div class="doc-avatar ${escapeHTML(doc.avatarClass || '')}">${escapeHTML(doc.initials)}</div>
            <div class="doc-list-info">
              <div class="doc-list-topline">
                <p class="doc-name">${escapeHTML(doc.name)}</p>
                <span class="pill-soft ${availClass}">${availText}</span>
              </div>
              <p class="doc-spec">${escapeHTML(doc.specialty)} · ${escapeHTML(doc.category)}</p>
              <div class="doc-list-meta">
                <span>
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" style="vertical-align:-2px;color:#E9A84A" aria-hidden="true"><path d="M12 17.3 6.2 21l1.6-6.8L2 9.5l6.9-.6L12 2.5l3.1 6.4 6.9.6-5.8 4.7 1.6 6.8z"/></svg>
                  ${doc.rating.toFixed(1)} (${doc.reviews} reviews)
                </span>
                <span>${escapeHTML(doc.hospital)}</span>
                <span>${escapeHTML(doc.experience)} experience</span>
              </div>
            </div>
          </div>
          <div class="doc-list-right">
            <div class="doc-list-price">
              <span class="doc-price-label">Consultation fee</span>
              <span class="doc-price-val">${formatNaira(doc.price)}</span>
            </div>
            <div class="doc-list-actions">
              <button class="btn-view" data-view-doctor="${escapeHTML(doc.id)}" type="button">View price</button>
              <button class="btn-book" data-book-doctor="${escapeHTML(doc.id)}" type="button">Book</button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    qa('[data-book-doctor]', list).forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openBookingModal(btn.dataset.bookDoctor);
      });
    });
    qa('[data-view-doctor]', list).forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectDoctorForPayment(btn.dataset.viewDoctor);
        goToPage('payment');
      });
    });
    qa('.doctor-list-card[data-doctor-id]', list).forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        selectDoctorForPayment(card.dataset.doctorId);
        goToPage('payment');
      });
    });
  }

  // --------------------------------------------------
  // BOOKINGS
  // --------------------------------------------------
  function getVisibleBookings() {
    const user = currentUser();
    if (!user) return [];
    // Hospital sees all, doctor sees all (demo), patient sees their own
    if (user.role === 'hospital') return state.bookings.slice();
    if (user.role === 'doctor') return state.bookings.slice();
    // patient: filter by name/contact loosely
    return state.bookings.filter(b => {
      return (b.patientName && b.patientName.toLowerCase() === user.name.toLowerCase()) ||
             (b.patientContact && user.contact && b.patientContact.toLowerCase() === user.contact.toLowerCase());
    });
  }

  function renderBookings() {
    const all = getVisibleBookings();
    const counts = { scheduled: 0, pending: 0, completed: 0 };
    all.forEach(b => { if (counts[b.status] !== undefined) counts[b.status]++; });
    $('count-scheduled').textContent = counts.scheduled;
    $('count-pending').textContent = counts.pending;
    $('count-completed').textContent = counts.completed;

    qa('.booking-tab[data-booking-tab]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.bookingTab === bookingTab);
    });

    const list = $('bookingList');
    const filtered = all.filter(b => b.status === bookingTab)
      .sort((a, b) => {
        // scheduled/pending: soonest first; completed: newest first
        const da = (a.date || '') + 'T' + (a.time || '00:00');
        const db = (b.date || '') + 'T' + (b.time || '00:00');
        if (bookingTab === 'completed') return db.localeCompare(da);
        return da.localeCompare(db);
      });

    if (filtered.length === 0) {
      const labels = { scheduled: 'scheduled', pending: 'pending', completed: 'completed' };
      list.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/></svg>
          </div>
          <h4>No ${labels[bookingTab] || ''} bookings</h4>
          <p>${bookingTab === 'pending' ? 'Bookings that are awaiting confirmation or payment will appear here.' : bookingTab === 'completed' ? 'Completed consultations will show up here.' : 'When you book a consultation, it will appear here.'}</p>
        </div>`;
      return;
    }

    const user = currentUser();
    list.innerHTML = filtered.map(b => {
      const doc = getDoctorById(b.doctorId);
      const avatarClass = doc ? (doc.avatarClass || '') : '';
      const initials = doc ? doc.initials : getInitials(b.doctorName);
      const statusClass = b.status;
      const statusLabel = b.status.charAt(0).toUpperCase() + b.status.slice(1);
      const showPay = (b.status === 'pending' && !b.paid) && (!user || user.role !== 'doctor');
      const showComplete = (b.status === 'scheduled') && (!user || user.role !== 'patient' || true);
      const showCancel = b.status !== 'completed' && b.status !== 'cancelled';

      // For patients, show "Mark complete" as "Mark done" isn't ideal; allow hospital/doctor to complete. Patients can mark completed too for demo.
      let actions = '';
      if (showPay) {
        actions += `<button class="btn-sm primary" data-pay-booking="${escapeHTML(b.id)}" type="button">Pay now</button>`;
      }
      if (b.status === 'scheduled') {
        actions += `<button class="btn-sm" data-complete-booking="${escapeHTML(b.id)}" type="button">Mark completed</button>`;
      }
      if (b.status === 'pending' && b.paid) {
        actions += `<button class="btn-sm primary" data-confirm-booking="${escapeHTML(b.id)}" type="button">Confirm</button>`;
      }
      if (showCancel) {
        actions += `<button class="btn-sm danger" data-cancel-booking="${escapeHTML(b.id)}" type="button">Cancel</button>`;
      }

      return `
        <article class="booking-card">
          <div class="doc-avatar ${escapeHTML(avatarClass)}">${escapeHTML(initials)}</div>
          <div class="booking-main">
            <div class="booking-top">
              <div>
                <p class="booking-doc-name">${escapeHTML(b.doctorName)}</p>
                <p class="booking-spec">${escapeHTML(b.specialty || '')}</p>
              </div>
            </div>
            <div class="booking-meta">
              <span>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/></svg>
                ${escapeHTML(formatDateLong(b.date))}
              </span>
              <span>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>
                ${escapeHTML(formatTime12(b.time))}
              </span>
              <span>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="7" r="4"/></svg>
                ${escapeHTML(b.patientName || 'Patient')}
              </span>
              ${b.paid ? '<span style="color:#1F7A57;font-weight:600;">Paid</span>' : '<span style="color:#A0682A;font-weight:600;">Unpaid</span>'}
            </div>
          </div>
          <div class="booking-right">
            <span class="status-badge ${statusClass}">${statusLabel}</span>
            <span class="booking-price">${formatNaira(b.price)}</span>
            ${actions ? `<div class="booking-actions">${actions}</div>` : ''}
          </div>
        </article>
      `;
    }).join('');

    bindBookingActions(list);
  }

  function bindBookingActions(root) {
    qa('[data-pay-booking]', root).forEach(btn => {
      btn.addEventListener('click', () => {
        const b = state.bookings.find(x => x.id === btn.dataset.payBooking);
        if (b) {
          selectDoctorForPayment(b.doctorId, b.id);
          goToPage('payment');
        }
      });
    });
    qa('[data-complete-booking]', root).forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.completeBooking;
        const ok = await showConfirm({
          title: 'Mark as completed',
          message: 'Mark this consultation as completed?',
          okText: 'Mark completed',
          cancelText: 'Not yet'
        });
        if (!ok) return;
        const b = state.bookings.find(x => x.id === id);
        if (b) { b.status = 'completed'; saveState(); renderBookings(); renderProfile(); renderFinance(); showToast('Booking marked as completed.', 'success'); }
      });
    });
    qa('[data-confirm-booking]', root).forEach(btn => {
      btn.addEventListener('click', () => {
        const b = state.bookings.find(x => x.id === btn.dataset.confirmBooking);
        if (b) { b.status = 'scheduled'; saveState(); renderBookings(); renderProfile(); showToast('Booking confirmed.', 'success'); }
      });
    });
    qa('[data-cancel-booking]', root).forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.cancelBooking;
        const ok = await showConfirm({
          title: 'Cancel booking',
          message: 'Are you sure you want to cancel this booking? This cannot be undone.',
          okText: 'Cancel booking',
          cancelText: 'Keep it',
          danger: true
        });
        if (!ok) return;
        const b = state.bookings.find(x => x.id === id);
        if (b) { b.status = 'cancelled'; saveState(); renderBookings(); renderProfile(); renderFinance(); showToast('Booking cancelled.'); }
      });
    });
  }

  // --------------------------------------------------
  // BOOKING MODAL
  // --------------------------------------------------
  function openBookingModal(doctorId) {
    const doc = getDoctorById(doctorId);
    if (!doc) { showToast('Doctor not found.', 'error'); return; }
    pendingBookingDoctorId = doctorId;
    $('bookingModalDoc').textContent = 'with ' + doc.name + ' (' + doc.specialty + ')';
    $('bookingDate').value = '';
    $('bookingTime').value = '';
    $('bookingReason').value = '';
    $('bookingError').textContent = '';
    $('bookingError').classList.remove('show');
    // min date today
    $('bookingDate').min = todayISO();
    openModal('bookingModal');
  }

  function closeBookingModal() {
    pendingBookingDoctorId = null;
    closeModal('bookingModal');
  }

  function handleBookingSubmit(e) {
    e.preventDefault();
    const err = $('bookingError');
    const date = $('bookingDate').value;
    const time = $('bookingTime').value;
    const reason = $('bookingReason').value.trim();
    const doc = getDoctorById(pendingBookingDoctorId);

    if (!doc) { err.textContent = 'Please select a doctor.'; err.classList.add('show'); return; }
    if (!date) { err.textContent = 'Please choose an appointment date.'; err.classList.add('show'); return; }
    if (date < todayISO()) { err.textContent = 'Please choose a date from today onward.'; err.classList.add('show'); return; }
    if (!time) { err.textContent = 'Please choose an appointment time.'; err.classList.add('show'); return; }

    err.textContent = '';
    err.classList.remove('show');

    const user = currentUser();
    const booking = {
      id: uid('bk'),
      doctorId: doc.id,
      doctorName: doc.name,
      specialty: doc.specialty,
      category: doc.category,
      price: doc.price,
      date: date,
      time: time,
      reason: reason,
      status: 'pending',
      patientName: user ? user.name : 'Guest',
      patientContact: user ? user.contact : '',
      createdAt: new Date().toISOString(),
      paid: false,
      paymentMethod: null
    };

    state.bookings.unshift(booking);
    saveState();
    closeBookingModal();
    showToast('Appointment booked. Complete payment to confirm.', 'success');

    // take user to payment page for this booking
    selectDoctorForPayment(doc.id, booking.id);
    goToPage('payment');
  }

  // --------------------------------------------------
  // PAYMENT
  // --------------------------------------------------
  const SERVICE_FEE = 500;

  function selectDoctorForPayment(doctorId, bookingId) {
    selectedPayDoctorId = doctorId || null;
    selectedPayBookingId = bookingId || null;
  }

  function renderPayment() {
    renderPayDoctorList();
    renderPaySummary();
  }

  function renderPayDoctorList() {
    const list = $('payDoctorList');
    // show doctors, with a hint if they have a pending booking
    const user = currentUser();
    const myPending = getVisibleBookings().filter(b => b.status === 'pending' && !b.paid);
    const pendingByDoctor = {};
    myPending.forEach(b => { pendingByDoctor[b.doctorId] = b; });

    list.innerHTML = DOCTORS.map(doc => {
      const selected = doc.id === selectedPayDoctorId ? 'selected' : '';
      const pending = pendingByDoctor[doc.id];
      const tag = pending ? '<span class="pill-soft" style="background:#FBF3E3;color:#A0682A;">Pending</span>' : '';
      return `
        <button class="pay-doc-row ${selected}" data-pay-doctor="${escapeHTML(doc.id)}" type="button">
          <div class="doc-avatar ${escapeHTML(doc.avatarClass || '')}">${escapeHTML(doc.initials)}</div>
          <div class="pay-doc-info">
            <p class="name">${escapeHTML(doc.name)}</p>
            <p class="spec">${escapeHTML(doc.specialty)}</p>
          </div>
          ${tag}
          <span class="pay-doc-price">${formatNaira(doc.price)}</span>
        </button>
      `;
    }).join('');

    qa('[data-pay-doctor]', list).forEach(btn => {
      btn.addEventListener('click', () => {
        const docId = btn.dataset.payDoctor;
        // if there's a pending unpaid booking for this doctor, link it
        const pending = pendingByDoctor[docId];
        selectDoctorForPayment(docId, pending ? pending.id : null);
        renderPayDoctorList();
        renderPaySummary();
      });
    });
  }

  function renderPaySummary() {
    const doc = getDoctorById(selectedPayDoctorId);
    const empty = $('payDoctorEmpty');
    const details = $('payDoctorDetails');
    if (!doc) {
      empty.classList.remove('hidden');
      details.classList.add('hidden');
      return;
    }
    empty.classList.add('hidden');
    details.classList.remove('hidden');

    $('payDocAvatar').textContent = doc.initials;
    $('payDocAvatar').className = 'avatar doc-avatar ' + (doc.avatarClass || '');
    $('payDocName').textContent = doc.name;
    $('payDocSpec').textContent = doc.specialty + ' · ' + doc.category;
    $('payDocAvail').textContent = doc.available ? 'Available' : 'Unavailable';
    $('payDocAvail').className = 'pill-soft ' + (doc.available ? 'available' : 'busy');
    $('payDocRating').innerHTML = '<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M12 17.3 6.2 21l1.6-6.8L2 9.5l6.9-.6L12 2.5l3.1 6.4 6.9.6-5.8 4.7 1.6 6.8z"/></svg><span>' + doc.rating.toFixed(1) + ' (' + doc.reviews + ')</span>';

    $('payFee').textContent = formatNaira(doc.price);
    $('payServiceFee').textContent = formatNaira(SERVICE_FEE);
    $('payTotal').textContent = formatNaira(doc.price + SERVICE_FEE);

    // if this is linked to a paid booking, adjust button
    const booking = selectedPayBookingId ? state.bookings.find(b => b.id === selectedPayBookingId) : null;
    const payBtn = $('payNowBtn');
    const err = $('payError');
    err.textContent = '';
    err.classList.remove('show');
    if (booking && booking.paid) {
      payBtn.disabled = true;
      payBtn.innerHTML = '<span>Already paid</span>';
    } else {
      payBtn.disabled = false;
      payBtn.innerHTML = '<span>Pay now</span><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
    }
  }

  function getSelectedPaymentMethod() {
    const checked = q('input[name="payMethod"]:checked');
    return checked ? checked.value : 'card';
  }

  function handlePayNow() {
    const doc = getDoctorById(selectedPayDoctorId);
    const err = $('payError');
    if (!doc) {
      err.textContent = 'Please select a doctor first.';
      err.classList.add('show');
      return;
    }
    err.textContent = '';
    err.classList.remove('show');

    const method = getSelectedPaymentMethod();
    const payBtn = $('payNowBtn');
    const originalHTML = payBtn.innerHTML;
    payBtn.disabled = true;
    payBtn.innerHTML = '<span class="pay-processing"><span class="spinner"></span> Processing ' + (method === 'card' ? 'card' : method === 'transfer' ? 'bank transfer' : 'USSD') + '...</span>';
    // Simulate gateway handoff/processing; real gateway integration replaces this block.
    setTimeout(() => {
      payBtn.disabled = false;
      payBtn.innerHTML = originalHTML;
      completePayment(doc, method);
    }, 650);
  }

  function completePayment(doc, method) {
    const err = $('payError');

    // Determine or create booking
    let booking = selectedPayBookingId ? state.bookings.find(b => b.id === selectedPayBookingId) : null;

    // If no linked booking, see if there is a pending unpaid booking for this doctor for this user
    if (!booking) {
      const user = currentUser();
      booking = state.bookings.find(b =>
        b.doctorId === doc.id &&
        !b.paid &&
        b.status !== 'cancelled' &&
        b.status !== 'completed' &&
        (!user || b.patientName.toLowerCase() === user.name.toLowerCase())
      ) || null;
    }

    const total = doc.price + SERVICE_FEE;

    if (booking) {
      if (booking.paid) {
        showToast('This booking is already paid.', 'success');
        return;
      }
      booking.paid = true;
      booking.paymentMethod = method;
      // move to scheduled once paid
      if (booking.status === 'pending') booking.status = 'scheduled';
    } else {
      // Create a booking and mark as paid/scheduled (direct pay)
      const user = currentUser();
      booking = {
        id: uid('bk'),
        doctorId: doc.id,
        doctorName: doc.name,
        specialty: doc.specialty,
        category: doc.category,
        price: doc.price,
        date: daysFromNowISO(1),
        time: '09:00',
        reason: 'Consultation (paid via app)',
        status: 'scheduled',
        patientName: user ? user.name : 'Guest',
        patientContact: user ? user.contact : '',
        createdAt: new Date().toISOString(),
        paid: true,
        paymentMethod: method
      };
      state.bookings.unshift(booking);
      selectedPayBookingId = booking.id;
    }

    // Record transaction (money in)
    state.transactions.unshift({
      id: uid('tx'),
      type: 'in',
      label: 'Consultation payment - ' + doc.name,
      amount: total,
      date: todayISO(),
      method: method,
      bookingId: booking.id,
      createdAt: new Date().toISOString()
    });

    saveState();
    renderPayment();
    renderBookings();
    renderProfile();
    renderFinance();
    showToast('Payment successful. Your consultation is confirmed.', 'success');
  }

  // --------------------------------------------------
  // PROFILE
  // --------------------------------------------------
  function renderProfile() {
    const user = currentUser();
    if (!user) return;

    $('profileAvatar').textContent = getInitials(user.name);
    $('profileName').textContent = user.name;
    $('profileContact').textContent = user.contact;
    $('profileRolePill').textContent = roleLabel(user.role);
    $('infoName').textContent = user.name;
    $('infoContact').textContent = user.contact;
    $('infoRole').textContent = roleLabel(user.role);
    $('infoMemberSince').textContent = formatDateLong((user.memberSince || '').slice(0, 10));

    const all = getVisibleBookings();
    const total = all.length;
    const scheduled = all.filter(b => b.status === 'scheduled').length;
    const pending = all.filter(b => b.status === 'pending').length;
    const completed = all.filter(b => b.status === 'completed').length;
    $('statTotal').textContent = total;
    $('statScheduled').textContent = scheduled;
    $('statPending').textContent = pending;
    $('statCompleted').textContent = completed;

    renderHistory(all);
  }

  function renderHistory(bookings) {
    const list = $('historyList');
    const sorted = bookings.slice().sort((a, b) => {
      const da = (a.date || '') + 'T' + (a.time || '00:00');
      const db = (b.date || '') + 'T' + (b.time || '00:00');
      return db.localeCompare(da);
    });

    if (sorted.length === 0) {
      list.innerHTML = '<div class="history-empty">No consultation history yet. Book a doctor to get started.</div>';
      return;
    }

    list.innerHTML = sorted.map(b => {
      const statusLabel = b.status.charAt(0).toUpperCase() + b.status.slice(1);
      return `
        <div class="history-item">
          <div class="history-main">
            <p class="history-title">${escapeHTML(b.doctorName)}</p>
            <p class="history-sub">${escapeHTML(b.specialty || '')} · ${escapeHTML(formatDateLong(b.date))} · ${escapeHTML(formatTime12(b.time))}</p>
          </div>
          <div class="history-right">
            <p class="history-amount">${formatNaira(b.price)}</p>
            <span class="status-badge ${escapeHTML(b.status)}">${escapeHTML(statusLabel)}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  // --------------------------------------------------
  // FINANCE (Money in / out) - OWNER ONLY
  // --------------------------------------------------
  function calcFinance(period) {
    const p = period || 'all';
    const inRange = (iso) => isDateInPeriod(iso, p);

    const moneyIn = state.transactions
      .filter(t => t.type === 'in' && inRange(t.date || (t.createdAt || '').slice(0,10)))
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

    const moneyOut = (state.expenses || [])
      .filter(t => t.type === 'out' && inRange(t.date))
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

    return { moneyIn, moneyOut, net: moneyIn - moneyOut };
  }

  function isDateInPeriod(isoDate, period) {
    if (!isoDate) return period === 'all';
    if (period === 'all') return true;
    const d = new Date(isoDate + 'T00:00:00');
    if (isNaN(d.getTime())) return false;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const target = new Date(d.getFullYear(), d.getMonth(), d.getDate());

    if (period === 'today') {
      return target.getTime() === today.getTime();
    }
    if (period === 'week') {
      const day = today.getDay(); // 0 Sun
      const diffToMon = (day === 0 ? 6 : day - 1);
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - diffToMon);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 7);
      return target >= weekStart && target < weekEnd;
    }
    if (period === 'month') {
      return target.getFullYear() === today.getFullYear() && target.getMonth() === today.getMonth();
    }
    return true;
  }

  function renderFinance() {
    const section = $('financeSection');
    if (!section) return;
    const user = currentUser();

    // Finance is owner-only (hidden from hospital/doctor/patient)
    if (!user || user.role !== 'owner') {
      section.classList.add('hidden');
      return;
    }

    section.classList.remove('hidden');
    $('financeSubtitle').textContent = 'Track money in and out for the business (all consultations).';
    $('financeInNote').textContent = 'From consultation payments';
    $('financeOutNote').textContent = 'Operating expenses';

    const { moneyIn, moneyOut, net } = calcFinance('all');
    $('financeIn').textContent = formatNaira(moneyIn);
    $('financeOut').textContent = formatNaira(moneyOut);
    $('financeNet').textContent = formatNaira(net);
    $('financeNet').style.color = net >= 0 ? '#1F7A57' : '#C75757';
    $('financeNetNote').textContent = net >= 0 ? 'Income minus expenses' : 'Expenses exceed income';
  }

  function renderFinancePage() {
    const user = currentUser();
    if (!user || user.role !== 'owner') {
      goToPage('home');
      return;
    }
    const period = ($('financePeriod') && $('financePeriod').value) || 'all';
    const { moneyIn, moneyOut, net } = calcFinance(period);

    $('finPageIn').textContent = formatNaira(moneyIn);
    $('finPageOut').textContent = formatNaira(moneyOut);
    $('finPageNet').textContent = formatNaira(net);
    $('finPageNet').style.color = net >= 0 ? '#1F7A57' : '#C75757';
    $('finPageNetNote').textContent = net >= 0 ? 'Income minus expenses' : 'Expenses exceed income';

    const income = state.transactions
      .filter(t => t.type === 'in' && isDateInPeriod(t.date || (t.createdAt || '').slice(0,10), period))
      .sort((a,b) => (b.date || '').localeCompare(a.date || ''));

    const expenses = (state.expenses || [])
      .filter(t => t.type === 'out' && isDateInPeriod(t.date, period))
      .sort((a,b) => (b.date || '').localeCompare(a.date || ''));

    $('finInCount').textContent = income.length + ' entr' + (income.length === 1 ? 'y' : 'ies');
    $('finOutCount').textContent = expenses.length + ' entr' + (expenses.length === 1 ? 'y' : 'ies');

    const inBody = $('finIncomeBody');
    const outBody = $('finExpenseBody');
    const inEmpty = $('finIncomeEmpty');
    const outEmpty = $('finExpenseEmpty');

    if (income.length === 0) {
      inBody.innerHTML = '';
      inEmpty.classList.remove('hidden');
    } else {
      inEmpty.classList.add('hidden');
      inBody.innerHTML = income.map(t => `
        <tr>
          <td>${escapeHTML(formatDateLong(t.date))}</td>
          <td>
            <div>${escapeHTML(t.label || 'Payment')}</div>
            <div class="muted-cell">${escapeHTML(getBookingLabel(t.bookingId))}</div>
          </td>
          <td>${escapeHTML((t.method || '-').toUpperCase())}</td>
          <td class="right amt-in">+${escapeHTML(formatNaira(t.amount))}</td>
        </tr>
      `).join('');
    }

    if (expenses.length === 0) {
      outBody.innerHTML = '';
      outEmpty.classList.remove('hidden');
    } else {
      outEmpty.classList.add('hidden');
      outBody.innerHTML = expenses.map(t => `
        <tr>
          <td>${escapeHTML(formatDateLong(t.date))}</td>
          <td>${escapeHTML(t.label || 'Expense')}</td>
          <td class="muted-cell">${escapeHTML(t.note || '-')}</td>
          <td class="right amt-out">-${escapeHTML(formatNaira(t.amount))}</td>
        </tr>
      `).join('');
    }

    // default expense date
    const d = $('expenseDate');
    if (d && !d.value) d.value = todayISO();
  }

  function getBookingLabel(bookingId) {
    if (!bookingId) return '';
    const b = state.bookings.find(x => x.id === bookingId);
    if (!b) return '';
    return (b.patientName || 'Patient') + ' → ' + (b.doctorName || 'Doctor');
  }

  function handleAddExpense(e) {
    e.preventDefault();
    const user = currentUser();
    if (!user || user.role !== 'owner') {
      showToast('Only the owner can add expenses.', 'error');
      return;
    }
    const label = $('expenseLabel').value.trim();
    const amountRaw = $('expenseAmount').value;
    const date = $('expenseDate').value;
    const note = $('expenseNote').value.trim();
    const err = $('expenseError');
    const amount = Number(amountRaw);

    if (!label) { err.textContent = 'Please enter an expense name.'; err.classList.add('show'); return; }
    if (!amountRaw || isNaN(amount) || amount <= 0) { err.textContent = 'Please enter a valid amount.'; err.classList.add('show'); return; }
    if (!date) { err.textContent = 'Please choose a date.'; err.classList.add('show'); return; }

    err.textContent = '';
    err.classList.remove('show');

    state.expenses.unshift({
      id: uid('ex'),
      type: 'out',
      label: label,
      amount: Math.round(amount),
      date: date,
      note: note,
      createdAt: new Date().toISOString()
    });
    saveState();

    $('expenseForm').reset();
    $('expenseDate').value = todayISO();
    renderFinancePage();
    renderFinance();
    showToast('Expense added.', 'success');
  }


  // --------------------------------------------------
  // ROLE DASHBOARDS & MESSAGING
  // --------------------------------------------------
  function currentDoctorProfileKey() {
    const u = currentUser();
    return u ? normalizeId(u.contact || u.name) : '';
  }

  function getDoctorProfile() {
    const key = currentDoctorProfileKey();
    state.doctorProfiles = state.doctorProfiles || {};
    if (!state.doctorProfiles[key]) {
      const u = currentUser();
      state.doctorProfiles[key] = { name: u ? u.name : 'Doctor', contact: u ? u.contact : '', credentials: '', bio: '', experience: '', specialty: '', hospital: '', availability: 'available', schedule: [] };
    }
    return state.doctorProfiles[key];
  }

  function renderDoctorDashboard() {
    const profile = getDoctorProfile();
    const availBtn = $('doctorAvailabilityToggle');
    if (availBtn) {
      const available = profile.availability !== 'unavailable';
      availBtn.textContent = available ? 'Available' : 'Unavailable';
      availBtn.classList.toggle('off', !available);
      availBtn.setAttribute('aria-pressed', String(available));
    }

    const appts = state.bookings.slice().sort((a,b) => (a.date + a.time).localeCompare(b.date + b.time));
    const apptList = $('doctorAppointmentsList');
    if (apptList) {
      apptList.innerHTML = appts.length ? appts.map(b => `
        <div class="simple-item">
          <div>
            <p class="simple-title">${escapeHTML(b.patientName || 'Patient')} · ${escapeHTML(b.doctorName)}</p>
            <p class="simple-sub">${escapeHTML(formatDateLong(b.date))} · ${escapeHTML(formatTime12(b.time))} · ${escapeHTML(b.status)}${b.paid ? ' · Paid' : ' · Unpaid'}</p>
          </div>
          <div class="simple-actions">
            ${b.status === 'pending' ? `<button class="btn-sm primary" data-doc-accept="${escapeHTML(b.id)}" type="button">Accept</button><button class="btn-sm danger" data-doc-reject="${escapeHTML(b.id)}" type="button">Reject</button>` : ''}
          </div>
        </div>
      `).join('') : '<div class="history-empty">No booked appointments yet.</div>';

      qa('[data-doc-accept]', apptList).forEach(btn => btn.addEventListener('click', () => {
        const b = state.bookings.find(x => x.id === btn.dataset.docAccept);
        if (b) { b.status = 'scheduled'; saveState(); renderDoctorDashboard(); renderBookings(); showToast('Appointment accepted.', 'success'); }
      }));
      qa('[data-doc-reject]', apptList).forEach(btn => btn.addEventListener('click', () => {
        const b = state.bookings.find(x => x.id === btn.dataset.docReject);
        if (b) { b.status = 'cancelled'; saveState(); renderDoctorDashboard(); renderBookings(); showToast('Appointment rejected.'); }
      }));
    }

    const schList = $('doctorScheduleList');
    if (schList) {
      const slots = Array.isArray(profile.schedule) ? profile.schedule : [];
      schList.innerHTML = slots.length ? slots.map((sl, i) => `
        <div class="simple-item">
          <div><p class="simple-title">${escapeHTML(formatDateLong(sl.date))} · ${escapeHTML(formatTime12(sl.time))}</p><p class="simple-sub">Open for booking</p></div>
          <div class="simple-actions"><button class="btn-sm danger" data-slot-remove="${i}" type="button">Remove</button></div>
        </div>
      `).join('') : '<div class="history-empty">No open slots added.</div>';
      qa('[data-slot-remove]', schList).forEach(btn => btn.addEventListener('click', () => {
        profile.schedule.splice(Number(btn.dataset.slotRemove), 1);
        saveState(); renderDoctorDashboard(); showToast('Slot removed.');
      }));
    }

    if ($('docCreds')) $('docCreds').value = profile.credentials || '';
    if ($('docSpecialty')) $('docSpecialty').value = profile.specialty || '';
    if ($('docExperience')) $('docExperience').value = profile.experience || '';
    if ($('docHospital')) $('docHospital').value = profile.hospital || '';
    if ($('docBio')) $('docBio').value = profile.bio || '';
    const d = $('scheduleDate'); if (d) d.min = todayISO();
  }

  function renderHospitalDashboard() {
    const doctorCount = Object.keys(state.doctorProfiles || {}).length + DOCTORS.length;
    const consultations = state.bookings.length;
    const patients = new Set(state.bookings.map(b => normalizeId(b.patientName || 'patient'))).size;
    const reviews = Array.isArray(state.reviews) ? state.reviews : [];
    $('adminDoctorsCount').textContent = doctorCount;
    $('adminConsultsCount').textContent = consultations;
    $('adminPatientsCount').textContent = patients;
    $('adminReviewsCount').textContent = reviews.length;

    const logs = $('adminConsultLogs');
    const recent = state.bookings.slice().sort((a,b) => (b.createdAt || '').localeCompare(a.createdAt || '')).slice(0, 8);
    logs.innerHTML = recent.length ? recent.map(b => `
      <div class="simple-item">
        <div><p class="simple-title">${escapeHTML(b.doctorName)} · ${escapeHTML(b.patientName || 'Patient')}</p><p class="simple-sub">${escapeHTML(formatDateLong(b.date))} · ${escapeHTML(b.status)} · ${escapeHTML(formatNaira(b.price))}</p></div>
      </div>
    `).join('') : '<div class="history-empty">No consultation logs yet.</div>';

    const revList = $('adminReviewsList');
    revList.innerHTML = reviews.length ? reviews.map(r => `
      <div class="simple-item">
        <div><p class="simple-title">${'★'.repeat(Math.max(1, Math.min(5, Number(r.rating)||5)))} ${escapeHTML(r.doctorName || '')}</p><p class="simple-sub">${escapeHTML(r.comment || '')} — ${escapeHTML(formatDateLong(r.date))}</p></div>
      </div>
    `).join('') : '<div class="history-empty">No reviews yet.</div>';
  }

  let activeConversationKey = null;

  function getConversations() {
    const user = currentUser();
    if (!user) return [];
    const convos = [];
    const seen = {};
    state.bookings.forEach(b => {
      const other = user.role === 'doctor'
        ? (b.patientName || 'Patient')
        : (b.doctorName || 'Doctor');
      const key = normalizeId(other);
      if (!key || seen[key]) return;
      seen[key] = true;
      convos.push({ key, name: other, sub: (b.specialty || '') + ' · ' + b.status });
    });
    if (!convos.length) {
      convos.push({ key: normalizeId(user.role === 'doctor' ? 'Patient' : 'CareLink Doctor'), name: user.role === 'doctor' ? 'Patient' : 'CareLink Doctor', sub: 'General consultation' });
    }
    return convos;
  }

  function renderMessages() {
    const convos = getConversations();
    const list = $('conversationList');
    if (list) {
      list.innerHTML = convos.map(c => `
        <button type="button" class="convo-btn ${c.key === activeConversationKey ? 'active' : ''}" data-convo="${escapeHTML(c.key)}" data-name="${escapeHTML(c.name)}">
          <span class="convo-name">${escapeHTML(c.name)}</span>
          <span class="convo-sub">${escapeHTML(c.sub)}</span>
        </button>
      `).join('');
      qa('[data-convo]', list).forEach(btn => btn.addEventListener('click', () => {
        activeConversationKey = btn.dataset.convo;
        $('activeConvoName').textContent = btn.dataset.name;
        $('activeConvoMeta').textContent = 'Text, voice note, and video call (demo).';
        renderMessages();
      }));
    }

    const thread = $('messagesThread');
    if (!thread) return;
    const key = activeConversationKey || (convos[0] && convos[0].key);
    if (!key) { thread.innerHTML = '<div class="history-empty">No conversation selected.</div>'; return; }
    const mine = normalizeId(currentUser() ? currentUser().name : 'me');
    const msgs = (state.messages || []).filter(m => m.conversationKey === key).sort((a,b) => (a.createdAt || '').localeCompare(b.createdAt || ''));

    if (!msgs.length) {
      thread.innerHTML = '<div class="history-empty">No messages yet. Send a message to confirm or reschedule your appointment.</div>';
      return;
    }
    thread.innerHTML = msgs.map(m => {
      const isMine = normalizeId(m.senderName) === mine;
      let body = `<div class="msg-meta">${escapeHTML(m.senderName || 'Unknown')} · ${escapeHTML(formatDateTime(m.createdAt))}</div><div class="msg-text">${escapeHTML(m.text || '')}</div>`;
      if (m.type === 'voice') body += `<audio class="msg-audio" controls src="${escapeHTML(m.audioData || '')}"></audio>`;
      if (m.type === 'video') body += `<div class="pill-soft">Video call ${escapeHTML(m.text || '')}</div>`;
      return `<div class="msg-bubble ${isMine ? 'mine' : ''}">${body}</div>`;
    }).join('');
    thread.scrollTop = thread.scrollHeight;
  }

  function sendMessage(text, type, extra) {
    const convos = getConversations();
    const key = activeConversationKey || (convos[0] && convos[0].key);
    if (!key) { showToast('Select a conversation first.', 'error'); return; }
    const user = currentUser();
    const convo = convos.find(c => c.key === key) || convos[0];
    state.messages = state.messages || [];
    state.messages.push({
      id: uid('msg'),
      conversationKey: key,
      senderName: user ? user.name : 'User',
      recipientName: convo ? convo.name : '',
      text: text || '',
      type: type || 'text',
      createdAt: new Date().toISOString(),
      audioData: extra && extra.audioData ? extra.audioData : null,
      extra: extra || null
    });
    saveState();
    renderMessages();
  }

  function handleMessageSubmit(e) {
    e.preventDefault();
    const input = $('messageInput');
    const text = input.value.trim();
    if (!text) return;
    sendMessage(text, 'text');
    input.value = '';
  }

  function handleProfileSave(e) {
    e.preventDefault();
    const profile = getDoctorProfile();
    profile.credentials = $('docCreds').value.trim();
    profile.specialty = $('docSpecialty').value.trim();
    profile.experience = $('docExperience').value.trim();
    profile.hospital = $('docHospital').value.trim();
    profile.bio = $('docBio').value.trim();
    saveState();
    $('doctorProfileMsg').textContent = 'Profile saved.';
    $('doctorProfileMsg').classList.add('show');
    showToast('Doctor profile saved.', 'success');
  }

  function handleScheduleAdd(e) {
    e.preventDefault();
    const profile = getDoctorProfile();
    const date = $('scheduleDate').value;
    const time = $('scheduleTime').value;
    if (!date || !time) { showToast('Choose a date and time.', 'error'); return; }
    profile.schedule = Array.isArray(profile.schedule) ? profile.schedule : [];
    profile.schedule.push({ date, time });
    saveState();
    $('scheduleDate').value = '';
    $('scheduleTime').value = '';
    renderDoctorDashboard();
    showToast('Open slot added.', 'success');
  }

  function toggleDoctorAvailability() {
    const profile = getDoctorProfile();
    profile.availability = profile.availability === 'available' ? 'unavailable' : 'available';
    saveState();
    renderDoctorDashboard();
    showToast('Availability updated to ' + profile.availability + '.', 'success');
  }

  function openVideoModal() {
    const convos = getConversations();
    const key = activeConversationKey || (convos[0] && convos[0].key);
    const convo = convos.find(c => c.key === key) || convos[0];
    $('videoModalTitle').textContent = 'Video call with ' + (convo ? convo.name : 'patient/doctor');
    $('videoModalMeta').textContent = 'Demo call interface. Camera preview works; full two-way calling needs a signaling service.';
    $('videoPlaceholder').classList.remove('hidden');
    openModal('videoModal');
  }

  let voiceRecorder = null;
  let voiceChunks = [];

  async function startVoiceNote() {
    if (!navigator.mediaDevices || typeof MediaRecorder === 'undefined') {
      showToast('Voice notes are not supported in this browser.', 'error');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      voiceChunks = [];
      voiceRecorder = new MediaRecorder(stream);
      voiceRecorder.ondataavailable = (e) => { if (e.data && e.data.size) voiceChunks.push(e.data); };
      voiceRecorder.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        const blob = new Blob(voiceChunks, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          sendMessage('Voice note', 'voice', { audioData: String(reader.result || '') });
          $('voiceRecorderBar').classList.add('hidden');
        };
        reader.readAsDataURL(blob);
      };
      voiceRecorder.start();
      $('voiceRecorderBar').classList.remove('hidden');
      $('voiceRecorderStatus').textContent = 'Recording... tap Send voice note when done.';
    } catch (err) {
      showToast('Could not access microphone.', 'error');
    }
  }

  function stopVoiceNote(send) {
    if (voiceRecorder && voiceRecorder.state !== 'inactive') {
      voiceRecorder.onstop = null;
      const stream = voiceRecorder.stream;
      voiceRecorder.onstop = () => {
        if (stream) stream.getTracks().forEach(t => t.stop());
        if (send) {
          const blob = new Blob(voiceChunks, { type: 'audio/webm' });
          const reader = new FileReader();
          reader.onloadend = () => {
            sendMessage('Voice note', 'voice', { audioData: String(reader.result || '') });
            $('voiceRecorderBar').classList.add('hidden');
          };
          reader.readAsDataURL(blob);
        } else {
          $('voiceRecorderBar').classList.add('hidden');
        }
      };
      voiceRecorder.stop();
    } else {
      $('voiceRecorderBar').classList.add('hidden');
    }
  }

  let mediaStream = null;
  async function startVideoCall() {
    const video = $('videoSelf');
    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      video.srcObject = mediaStream;
      video.classList.remove('hidden');
      $('videoPlaceholder').classList.add('hidden');
      $('videoStatusText').textContent = 'Camera active.';
      showToast('Camera and microphone started.', 'success');
    } catch (err) {
      $('videoStatusText').textContent = 'Camera/mic unavailable: ' + (err && err.message ? err.message : 'permission denied');
      showToast('Could not access camera/microphone.', 'error');
    }
  }

  function endVideoCall() {
    if (mediaStream) { mediaStream.getTracks().forEach(t => t.stop()); mediaStream = null; }
    const video = $('videoSelf');
    if (video) { video.srcObject = null; video.classList.add('hidden'); }
    $('videoPlaceholder').classList.remove('hidden');
    closeModal('videoModal');
    sendMessage('Video call ended', 'video');
    showToast('Video call ended and logged.');
  }

  // --------------------------------------------------
  // EVENTS / WIRING
  // --------------------------------------------------
  function bindEvents() {
    // Role tabs
    qa('.role-tab').forEach(btn => {
      btn.addEventListener('click', () => setActiveRole(btn.dataset.role));
    });

    // Auth mode
    qa('.auth-mode-btn').forEach(btn => {
      btn.addEventListener('click', () => setAuthMode(btn.dataset.authMode));
    });
    const switchLink = $('authSwitchLink');
    if (switchLink) switchLink.addEventListener('click', () => setAuthMode(authMode === 'login' ? 'signup' : 'login'));

    function bindPasswordToggle(btnId, inputId) {
      const btn = $(btnId);
      const input = $(inputId);
      if (!btn || !input) return;
      btn.addEventListener('click', () => {
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        btn.textContent = show ? 'Hide' : 'Show';
        btn.setAttribute('aria-pressed', String(show));
        btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      });
    }
    bindPasswordToggle('togglePassword', 'loginPassword');
    bindPasswordToggle('togglePasswordConfirm', 'loginPasswordConfirm');

    // Login
    $('loginForm').addEventListener('submit', handleLogin);

    // Nav
    qa('.nav-item[data-page]').forEach(btn => {
      btn.addEventListener('click', () => goToPage(btn.dataset.page));
    });
    qa('.mobile-nav-item[data-page]').forEach(btn => {
      btn.addEventListener('click', () => goToPage(btn.dataset.page));
    });
    $('avatarBtn').addEventListener('click', () => goToPage('profile'));

    // Mobile sidebar
    $('mobileMenuBtn').addEventListener('click', toggleSidebar);
    $('sidebarOverlay').addEventListener('click', closeSidebar);

    // Logout
    $('logoutBtnSide').addEventListener('click', async () => {
      const ok = await showConfirm({ title: 'Log out', message: 'Do you want to log out of AFRICARE?', okText: 'Log out', cancelText: 'Stay' });
      if (ok) logout();
    });
    $('logoutBtnProfile').addEventListener('click', async () => {
      const ok = await showConfirm({ title: 'Log out', message: 'Do you want to log out of AFRICARE?', okText: 'Log out', cancelText: 'Stay' });
      if (ok) logout();
    });

    // Hero buttons
    $('heroSearchBtn').addEventListener('click', () => {
      const user = currentUser();
      if (user && user.role === 'owner') { goToPage('finance'); return; }
      goToPage('search');
    });
    $('heroBookingsBtn').addEventListener('click', () => goToPage('bookings'));
    $('seeAllDoctorsBtn').addEventListener('click', () => { searchCategory = 'all'; searchQuery = ''; goToPage('search'); });

    // Search
    $('doctorSearchInput').addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderSearchResults();
    });
    $('clearSearchBtn').addEventListener('click', () => {
      searchQuery = '';
      $('doctorSearchInput').value = '';
      renderSearchResults();
      $('doctorSearchInput').focus();
    });

    // New booking button
    $('newBookingBtn').addEventListener('click', () => {
      // go to search to pick a doctor
      goToPage('search');
      showToast('Select a doctor to book a consultation.');
    });

    // Booking tabs
    qa('.booking-tab[data-booking-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        bookingTab = btn.dataset.bookingTab;
        renderBookings();
      });
    });

    // Booking modal
    $('closeBookingModal').addEventListener('click', closeBookingModal);
    $('cancelBookingBtn').addEventListener('click', closeBookingModal);
    $('bookingForm').addEventListener('submit', handleBookingSubmit);
    $('bookingModal').addEventListener('click', (e) => {
      if (e.target === $('bookingModal')) closeBookingModal();
    });

    // Confirm modal
    $('closeConfirmModal').addEventListener('click', () => resolveConfirm(false));
    $('confirmCancelBtn').addEventListener('click', () => resolveConfirm(false));
    $('confirmOkBtn').addEventListener('click', () => resolveConfirm(true));
    $('confirmModal').addEventListener('click', (e) => {
      if (e.target === $('confirmModal')) resolveConfirm(false);
    });

    // Doctor dashboard events
    const avail = $('doctorAvailabilityToggle'); if (avail) avail.addEventListener('click', toggleDoctorAvailability);
    const docProfileForm = $('doctorProfileForm'); if (docProfileForm) docProfileForm.addEventListener('submit', handleProfileSave);
    const scheduleForm = $('scheduleForm'); if (scheduleForm) scheduleForm.addEventListener('submit', handleScheduleAdd);

    // Messaging events
    const messageForm = $('messageForm'); if (messageForm) messageForm.addEventListener('submit', handleMessageSubmit);
    const voiceBtn = $('startVoiceNoteBtn'); if (voiceBtn) voiceBtn.addEventListener('click', startVoiceNote);
    const stopVoiceBtn = $('stopVoiceNoteBtn'); if (stopVoiceBtn) stopVoiceBtn.addEventListener('click', () => stopVoiceNote(true));
    const cancelVoiceBtn = $('cancelVoiceNoteBtn'); if (cancelVoiceBtn) cancelVoiceBtn.addEventListener('click', () => stopVoiceNote(false));
    const videoBtn = $('startVideoCallBtn'); if (videoBtn) videoBtn.addEventListener('click', openVideoModal);
    const startCallBtn = $('startCallBtn'); if (startCallBtn) startCallBtn.addEventListener('click', startVideoCall);
    const endCallBtn = $('endCallBtn'); if (endCallBtn) endCallBtn.addEventListener('click', endVideoCall);
    const closeVideoBtn = $('closeVideoModal'); if (closeVideoBtn) closeVideoBtn.addEventListener('click', () => { endVideoCall(); });
    const videoModal = $('videoModal'); if (videoModal) videoModal.addEventListener('click', (e) => { if (e.target === videoModal) endVideoCall(); });

    // Payment method radios (visual active class)
    qa('input[name="payMethod"]').forEach(radio => {
      radio.addEventListener('change', () => {
        qa('.pay-method').forEach(label => {
          const r = label.querySelector('input[name="payMethod"]');
          label.classList.toggle('active', r && r.checked);
        });
      });
    });

    $('payNowBtn').addEventListener('click', handlePayNow);

    // Profile edit
    $('editProfileBtn').addEventListener('click', () => {
      const form = $('editProfileForm');
      form.classList.toggle('hidden');
      if (!form.classList.contains('hidden')) {
        $('editNameInput').value = currentUser() ? currentUser().name : '';
        $('editNameInput').focus();
      }
    });
    $('cancelEditProfileBtn').addEventListener('click', () => {
      $('editProfileForm').classList.add('hidden');
    });
    $('saveProfileBtn').addEventListener('click', () => {
      const val = $('editNameInput').value.trim();
      if (!val) { showToast('Name cannot be empty.', 'error'); return; }
      if (state.user) {
        state.user.name = val;
        saveState();
        syncUserUI();
        renderProfile();
        $('editProfileForm').classList.add('hidden');
        showToast('Profile updated.', 'success');
      }
    });

    // Finance (owner only)
    const period = $('financePeriod');
    if (period) period.addEventListener('change', renderFinancePage);
    const expenseForm = $('expenseForm');
    if (expenseForm) expenseForm.addEventListener('submit', handleAddExpense);

    // Owner back link on login
    const ownerBack = $('ownerBackLink');
    if (ownerBack) ownerBack.addEventListener('click', () => {
      window.location.hash = '';
      applyOwnerModeUI();
      showToast('Owner login hidden.');
    });

    // React to hash changes (secret #owner link)
    window.addEventListener('hashchange', () => {
      applyOwnerModeUI();
      // If someone manually navigates to #owner while logged in as non-owner, don't force anything.
    });

    // Global escape key closes modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeBookingModal();
        resolveConfirm(false);
        closeSidebar();
      }
    });
  }

  // --------------------------------------------------
  // INIT
  // --------------------------------------------------
  function init() {
    $('footerYear').textContent = new Date().getFullYear();
    bindEvents();
    setActiveRole('patient');
    applyOwnerModeUI();

    // If there's a saved session, go straight in
    if (isLoggedIn()) {
      enterApp();
      showToast('Welcome back, ' + (currentUser().name.split(' ')[0] || 'there') + '.');
    } else {
      showLogin();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
