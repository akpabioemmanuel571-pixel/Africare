/* AFRICARE - clean rebuild */
(function () {
  'use strict';

  const STORE = 'africare_v2';
  const SERVICE_FEE = 500;

  const DOCTORS = [
    { id:'d1', name:'Dr. Amina Yusuf', specialty:'General Physician', category:'General Medicine', hospital:'Lagos City Clinic', price:8000, rating:4.9, reviews:124, available:true, experience:'10 yrs', initials:'AY', color:'#2a8f63' },
    { id:'d2', name:'Dr. Chinedu Okafor', specialty:'Cardiologist', category:'Cardiology', hospital:'HeartCare Hospital', price:15000, rating:4.8, reviews:98, available:true, experience:'12 yrs', initials:'CO', color:'#2b7a96' },
    { id:'d3', name:'Dr. Fatima Bello', specialty:'Pediatrician', category:'Pediatrics', hospital:'Sunrise Children Hospital', price:10000, rating:4.9, reviews:156, available:true, experience:'8 yrs', initials:'FB', color:'#7a5fb0' },
    { id:'d4', name:'Dr. Emeka Nwosu', specialty:'Dermatologist', category:'Dermatology', hospital:'Skin & Wellness Centre', price:12000, rating:4.7, reviews:73, available:false, experience:'9 yrs', initials:'EN', color:'#b07a4a' },
    { id:'d5', name:'Dr. Grace Adeyemi', specialty:'Obstetrician & Gynecologist', category:'Obstetrics & Gynecology', hospital:'Bloom Women Hospital', price:14000, rating:4.9, reviews:201, available:true, experience:'14 yrs', initials:'GA', color:'#b05f8a' },
    { id:'d6', name:'Dr. Ibrahim Musa', specialty:'Orthopedic Surgeon', category:'Orthopedics', hospital:'Unity General Hospital', price:18000, rating:4.6, reviews:64, available:true, experience:'11 yrs', initials:'IM', color:'#5a7a5f' },
    { id:'d7', name:'Dr. Kemi Olawale', specialty:'Neurologist', category:'Neurology', hospital:'Brain & Nerve Centre', price:20000, rating:4.8, reviews:52, available:false, experience:'15 yrs', initials:'KO', color:'#4f6ea8' },
    { id:'d8', name:'Dr. Tunde Bakare', specialty:'General Physician', category:'General Medicine', hospital:'CareLink Medical Hub', price:7000, rating:4.7, reviews:89, available:true, experience:'6 yrs', initials:'TB', color:'#3e8a7a' }
  ];

  const CATEGORIES = [
    { key:'General Medicine', icon:'🩺', label:'General Medicine', desc:'Everyday care' },
    { key:'Cardiology', icon:'❤', label:'Cardiology', desc:'Heart care' },
    { key:'Pediatrics', icon:'👶', label:'Pediatrics', desc:'Child health' },
    { key:'Dermatology', icon:'✦', label:'Dermatology', desc:'Skin care' },
    { key:'Obstetrics & Gynecology', icon:'♀', label:"Obstetrics & Gyn.", desc:"Women's health" },
    { key:'Orthopedics', icon:'🦴', label:'Orthopedics', desc:'Bones & joints' },
    { key:'Neurology', icon:'🧠', label:'Neurology', desc:'Brain & nerves' }
  ];

  const DEFAULT_REVIEWS = [
    { id: rid(), patient:'Amina Y.', doctor:'Dr. Amina Yusuf', rating:5, comment:'Very kind and thorough consultation.', date: daysAgo(3) },
    { id: rid(), patient:'Chidi N.', doctor:'Dr. Chinedu Okafor', rating:4, comment:'Clear explanation and helpful follow-up.', date: daysAgo(6) }
  ];

  // ---------- state ----------
  let state = loadState();
  let authMode = 'login'; // login | signup
  let activeRole = 'patient';
  let currentPage = 'home';
  let bookingTab = 'scheduled';
  let searchCategory = 'all';
  let selectedPayDoctorId = null;
  let bookingDoctorId = null;
  let activeConvoKey = null;
  let confirmAction = null;
  let videoStream = null;
  let mediaRecorder = null;
  let audioChunks = [];

  // ---------- helpers ----------
  function $(id){ return document.getElementById(id); }
  function q(sel, root){ return (root || document).querySelector(sel); }
  function qa(sel, root){ return Array.from((root || document).querySelectorAll(sel)); }
  function uid(p){ return p + '_' + Math.random().toString(36).slice(2,9) + Date.now().toString(36).slice(-4); }
  function rid(){ return uid('rv'); }
  function todayISO(){ const d=new Date(); d.setMinutes(d.getMinutes()-d.getTimezoneOffset()); return d.toISOString().slice(0,10); }
  function daysAgo(n){ const d=new Date(); d.setDate(d.getDate()-n); d.setMinutes(d.getMinutes()-d.getTimezoneOffset()); return d.toISOString().slice(0,10); }
  function norm(v){ return String(v||'').trim().toLowerCase(); }
  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
  function initials(name){ const p=String(name||'').trim().split(/\s+/).filter(Boolean); if(!p.length) return 'U'; if(p.length===1) return p[0].slice(0,2).toUpperCase(); return (p[0][0]+p[p.length-1][0]).toUpperCase(); }
  function money(n){ return '₦' + Number(n||0).toLocaleString('en-NG'); }
  function formatDate(iso){ if(!iso) return '-'; const d=new Date(iso+'T00:00:00'); if(isNaN(d.getTime())) return iso; return d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}); }
  function formatTime(t){ if(!t) return '-'; const m=t.match(/^(\d{1,2}):(\d{2})/); if(!m) return t; let h=+m[1], min=m[2]; const am=h>=12?'PM':'AM'; h=h%12||12; return h+':'+min+' '+am; }
  function formatDateTime(iso){ if(!iso) return '-'; const d=new Date(iso); if(isNaN(d.getTime())) return iso; return d.toLocaleDateString('en-GB',{day:'numeric',month:'short'}) + ', ' + d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}); }
  function roleLabel(r){ return ({patient:'Patient',doctor:'Doctor',hospital:'Hospital (General)',owner:'Owner'})[r] || 'User'; }
  function roleShort(r){ return ({patient:'Patient',doctor:'Doctor',hospital:'Hospital',owner:'Owner'})[r] || 'User'; }
  function toast(msg, type){ const box=$('toasts'); const t=document.createElement('div'); t.className='toast ' + (type||''); t.textContent=msg; box.appendChild(t); setTimeout(()=>{t.style.opacity='0'; setTimeout(()=>t.remove(),200);}, 2600); }
  function isOwnerMode(){ return window.location.hash.toLowerCase() === '#owner'; }
  function currentUser(){ return state.user; }

  function loadState(){
    try{
      const raw = localStorage.getItem(STORE);
      if(raw){
        const p = JSON.parse(raw);
        if(p && typeof p === 'object'){
          return {
            user: p.user || null,
            accounts: Array.isArray(p.accounts) ? p.accounts : [],
            bookings: Array.isArray(p.bookings) ? p.bookings : [],
            transactions: Array.isArray(p.transactions) ? p.transactions : [],
            expenses: Array.isArray(p.expenses) ? p.expenses : defaultExpenses(),
            messages: Array.isArray(p.messages) ? p.messages : [],
            doctorProfiles: p.doctorProfiles && typeof p.doctorProfiles === 'object' ? p.doctorProfiles : {},
            reviews: Array.isArray(p.reviews) ? p.reviews : DEFAULT_REVIEWS.slice()
          };
        }
      }
    }catch(e){}
    return { user:null, accounts:[], bookings:[], transactions:[], expenses:defaultExpenses(), messages:[], doctorProfiles:{}, reviews:DEFAULT_REVIEWS.slice() };
  }
  function saveState(){ try{ localStorage.setItem(STORE, JSON.stringify(state)); }catch(e){} }
  function defaultExpenses(){
    return [
      { id:uid('ex'), name:'Clinic supplies', amount:25000, date:daysAgo(2), note:'Consumables' },
      { id:uid('ex'), name:'Staff support', amount:40000, date:daysAgo(5), note:'Operations' },
      { id:uid('ex'), name:'Platform maintenance', amount:15000, date:daysAgo(10), note:'Service' }
    ];
  }

  function getDoctor(id){ return DOCTORS.find(d=>d.id===id) || null; }
  function doctorByName(name){ return DOCTORS.find(d=>norm(d.name)===norm(name)) || null; }

  // ---------- auth ----------
  function setAuthMode(mode){
    authMode = mode === 'signup' ? 'signup' : 'login';
    qa('.auth-btn').forEach(b=>b.classList.toggle('active', b.dataset.auth===authMode));
    const signup = authMode === 'signup';
    $('confirmField').classList.toggle('hidden', !signup);
    $('nameField').classList.remove('hidden'); // always visible (needed for first sign-in)
    $('nameField').querySelector('span').textContent = signup ? 'Full name' : 'Full name (for first-time sign in)';
    $('authSubmitBtn').textContent = signup ? 'Create account' : 'Sign in';
    $('authFoot').innerHTML = signup
      ? 'Already have an account? <button type="button" class="link-btn" id="authFootLink">Sign in</button>'
      : 'Don\'t have an account? <button type="button" class="link-btn" id="authFootLink">Create one</button>';
    $('authFootLink').addEventListener('click', ()=>setAuthMode(signup ? 'login' : 'signup'));
    $('authPassword').setAttribute('autocomplete', signup ? 'new-password' : 'current-password');
    clearAuthError();
  }

  function setActiveRole(role){
    activeRole = role;
    qa('.role-tab').forEach(b=>b.classList.toggle('active', b.dataset.role===role));
    const label = $('contactLabel');
    const contact = $('authContact');
    const name = $('authName');
    if(role === 'doctor'){
      label.textContent = 'Work email or ID';
      contact.placeholder = 'e.g. dr.yusuf@hospital.com';
      name.placeholder = 'e.g. Dr. Amina Yusuf';
    } else if(role === 'hospital'){
      label.textContent = 'Hospital email or ID';
      contact.placeholder = 'e.g. admin@hospital.com';
      name.placeholder = 'e.g. Hospital Admin';
    } else if(role === 'owner'){
      label.textContent = 'Owner email or ID';
      contact.placeholder = 'e.g. owner@africare.com';
      name.placeholder = 'e.g. Business Owner';
    } else {
      label.textContent = 'Email or phone';
      contact.placeholder = 'e.g. amina@example.com';
      name.placeholder = 'e.g. Amina Yusuf';
    }
  }

  function applyOwnerModeUI(){
    const owner = isOwnerMode();
    $('ownerBanner').classList.toggle('hidden', !owner);
    $('roleTabs').classList.toggle('hidden', owner);
    $('authSwitch').classList.toggle('hidden', owner);
    $('authFoot').classList.toggle('hidden', owner);
    $('confirmField').classList.add('hidden');
    $('nameField').classList.remove('hidden');
    clearAuthError();
    if(owner){
      activeRole = 'owner';
      authMode = 'login';
      setActiveRole('owner');
      $('nameField').querySelector('span').textContent = 'Full name';
      $('loginTitle').textContent = 'Owner sign in';
      $('loginSub').textContent = 'Private access for the business owner only.';
      $('authSubmitBtn').textContent = 'Sign in';
      $('authPassword').setAttribute('autocomplete','current-password');
    } else {
      $('loginTitle').textContent = 'Sign in to AFRICARE';
      $('loginSub').textContent = 'Choose your portal and continue.';
      if(!['patient','doctor','hospital'].includes(activeRole)) activeRole = 'patient';
      setActiveRole(activeRole);
      setAuthMode(authMode);
    }
  }

  function clearAuthError(){ $('authError').textContent=''; }
  function showAuthError(msg){ $('authError').textContent = msg; }

  function findAccount(role, contact){
    const c = norm(contact);
    return (state.accounts||[]).find(a => a.role===role && norm(a.contact)===c) || null;
  }
  function upsertAccount(acc){
    state.accounts = state.accounts || [];
    const i = state.accounts.findIndex(a => a.role===acc.role && norm(a.contact)===norm(acc.contact));
    if(i >= 0) state.accounts[i] = Object.assign({}, state.accounts[i], acc);
    else state.accounts.push(acc);
  }

  function handleAuthSubmit(e){
    e.preventDefault();
    clearAuthError();
    const role = isOwnerMode() ? 'owner' : activeRole;
    const name = $('authName').value.trim();
    const contact = $('authContact').value.trim();
    const password = $('authPassword').value;
    const confirm = $('authConfirm').value;
    const signup = authMode === 'signup' && !isOwnerMode();

    if((signup || isOwnerMode()) && !name) return showAuthError('Please enter your full name.');
    if(!contact) return showAuthError(role==='owner' ? 'Please enter your owner email or ID.' : 'Please enter your email or phone/ID.');
    if(!password) return showAuthError('Please enter your password.');
    if(password.length < 4) return showAuthError('Password must be at least 4 characters.');
    if(signup){
      if(!confirm) return showAuthError('Please confirm your password.');
      if(password !== confirm) return showAuthError('Passwords do not match.');
      if(findAccount(role, contact)) return showAuthError('An account already exists for this role. Please sign in instead.');
      upsertAccount({ name, contact, role, password, createdAt: new Date().toISOString() });
    } else {
      const existing = findAccount(role, contact);
      if(existing){
        if(existing.password !== password) return showAuthError('Incorrect password. Please try again.');
      } else {
        // first local sign-in for this role/contact: create a local account
        if(!name) return showAuthError('No account found. Please enter your name and create an account, or use the correct password.');
        upsertAccount({ name, contact, role, password, createdAt: new Date().toISOString() });
      }
    }

    const account = findAccount(role, contact);
    state.user = {
      name: (account && account.name) || name || defaultName(role),
      contact,
      role,
      memberSince: (account && account.createdAt) || new Date().toISOString()
    };
    if(role === 'doctor') ensureDoctorProfile();
    saveState();
    seedDemoForPatient();
    $('loginForm').reset();
    $('authPassword').type = 'password';
    $('authConfirm').type = 'password';
    $('showPasswordBtn').textContent = 'Show';
    $('showConfirmBtn').textContent = 'Show';
    setAuthMode('login');
    enterApp();
    toast((signup ? 'Account created. Welcome, ' : 'Welcome back, ') + state.user.name.split(' ')[0] + '!', 'success');
  }

  function defaultName(role){ return ({patient:'Patient',doctor:'Doctor',hospital:'Hospital Admin',owner:'Business Owner'})[role] || 'User'; }
  function enterApp(){
    $('loginView').classList.add('hidden');
    $('appView').classList.remove('hidden');
    syncUserUI();
    goToPage('home');
  }
  function showLogin(){
    stopVoiceNote(false);
    stopVideoCall(true);
    $('appView').classList.add('hidden');
    $('loginView').classList.remove('hidden');
    closeSidebar();
    applyOwnerModeUI();
  }
  function logout(){
    stopVoiceNote(false);
    stopVideoCall(true);
    state.user = null;
    saveState();
    closeAllModals();
    showLogin();
    toast('You have been logged out.');
  }

  function syncUserUI(){
    const u = currentUser(); if(!u) return;
    const ini = initials(u.name);
    $('sideAvatar').textContent = ini;
    $('topAvatar').textContent = ini;
    $('profileAvatar').textContent = ini;
    $('sideName').textContent = u.name;
    $('sideRole').textContent = roleLabel(u.role);
    $('rolePill').textContent = roleShort(u.role);
    syncRoleNav();
  }

  function syncRoleNav(){
    const role = (currentUser() && currentUser().role) || 'patient';
    qa('[data-roles]').forEach(el=>{
      const roles = el.dataset.roles.split(/\s+/);
      el.classList.toggle('hidden', !roles.includes(role));
    });
    // also keep mobile nav layout sane
    if(currentPage && !canAccessPage(currentPage, role)) currentPage = 'home';
  }
  function canAccessPage(page, role){
    const item = q('[data-page="'+page+'"][data-roles]');
    if(!item) return true;
    return item.dataset.roles.split(/\s+/).includes(role);
  }

  // ---------- routing ----------
  const PAGE_META = {
    home: { kicker:'Welcome', title:'Home' },
    search: { kicker:'Find care', title:'Search' },
    bookings: { kicker:'Appointments', title:'Bookings' },
    payment: { kicker:'Consultation', title:'Payment' },
    finance: { kicker:'Owner', title:'Finance' },
    profile: { kicker:'Account', title:'Profile' }
  };

  function goToPage(page){
    const role = (currentUser() && currentUser().role) || 'patient';
    if(!canAccessPage(page, role)) page = 'home';
    currentPage = page;
    qa('.page').forEach(p=>p.classList.toggle('active', p.id === 'page-'+page));
    qa('.nav-item').forEach(b=>b.classList.toggle('active', b.dataset.page===page));
    qa('.mobile-nav-item').forEach(b=>b.classList.toggle('active', b.dataset.page===page));
    const meta = PAGE_META[page] || {kicker:'', title:page};
    $('pageKicker').textContent = meta.kicker;
    $('pageTitle').textContent = meta.title;
    closeSidebar();
    if(page==='home') renderHome();
    if(page==='search') renderSearch();
    if(page==='bookings') renderBookings();
    if(page==='payment') renderPayment();
    if(page==='finance') renderFinance();
    if(page==='profile') renderProfile();
  }

  // ---------- home / role dashboards ----------
  function renderHome(){
    const u=currentUser(); if(!u) return;
    const role=u.role;
    const isDoctor = role==='doctor';
    const isHospital = role==='hospital';
    const isOwner = role==='owner';

    $('doctorDashboard').classList.toggle('hidden', !isDoctor);
    $('hospitalDashboard').classList.toggle('hidden', !isHospital);
    $('patientHome').classList.toggle('hidden', isDoctor || isHospital);

    // hero copy
    if(isDoctor){
      $('heroKicker').textContent = 'Doctor portal';
      $('heroTitle').innerHTML = 'Manage your <span>consultations</span>.';
      $('heroText').textContent = 'Review appointment requests, set your availability, and manage your schedule.';
      $('heroPrimaryBtn').textContent = 'View appointments';
      $('heroSecondaryBtn').textContent = 'Open messages';
      $('heroPrimaryBtn').onclick = ()=>goToPage('bookings');
      $('heroSecondaryBtn').onclick = ()=>{ goToPage('bookings'); setTimeout(()=>{ const el=$('messagesBlock'); if(el) el.scrollIntoView({behavior:'smooth'}); }, 100); };
      renderDoctorDashboard();
    } else if(isHospital){
      $('heroKicker').textContent = 'Hospital portal';
      $('heroTitle').innerHTML = 'Hospital <span>administration</span>.';
      $('heroText').textContent = 'Track registered doctors, consultation history and patient feedback in one view.';
      $('heroPrimaryBtn').textContent = 'See consultations';
      $('heroSecondaryBtn').textContent = 'View profile';
      $('heroPrimaryBtn').onclick = ()=>goToPage('bookings');
      $('heroSecondaryBtn').onclick = ()=>goToPage('profile');
      renderHospitalDashboard();
    } else if(isOwner){
      $('heroKicker').textContent = 'Owner portal';
      $('heroTitle').innerHTML = 'Your business, <span>at a glance</span>.';
      $('heroText').textContent = 'Monitor money in and money out and keep the platform running smoothly.';
      $('heroPrimaryBtn').textContent = 'Open finance';
      $('heroSecondaryBtn').textContent = 'View bookings';
      $('heroPrimaryBtn').onclick = ()=>goToPage('finance');
      $('heroSecondaryBtn').onclick = ()=>goToPage('bookings');
      renderCategories();
      renderTopDoctors();
    } else {
      $('heroKicker').textContent = 'Your health, your schedule';
      $('heroTitle').innerHTML = 'Find the right doctor, <span>faster</span>.';
      $('heroText').textContent = 'Browse trusted specialists, check availability and book a consultation in minutes.';
      $('heroPrimaryBtn').textContent = 'Find a doctor';
      $('heroSecondaryBtn').textContent = 'View bookings';
      $('heroPrimaryBtn').onclick = ()=>goToPage('search');
      $('heroSecondaryBtn').onclick = ()=>goToPage('bookings');
      renderCategories();
      renderTopDoctors();
    }
  }

  function renderCategories(){
    const grid = $('categoryGrid');
    grid.innerHTML = CATEGORIES.map(c=>{
      const count = DOCTORS.filter(d=>d.category===c.key).length;
      return `<button type="button" class="category-card" data-cat="${esc(c.key)}">
        <div class="cat-icon">${c.icon}</div>
        <strong>${esc(c.label)}</strong>
        <small>${count} doctor${count===1?'':'s'} · ${esc(c.desc)}</small>
      </button>`;
    }).join('');
    qa('[data-cat]', grid).forEach(btn=>btn.addEventListener('click', ()=>{
      searchCategory = btn.dataset.cat;
      const input = $('searchInput'); if(input) input.value='';
      goToPage('search');
    }));
  }

  function renderTopDoctors(){
    const list = DOCTORS.filter(d=>d.available).slice(0,4);
    $('topDoctors').innerHTML = list.map(doctorCard).join('');
    bindDoctorCardActions($('topDoctors'));
  }

  function doctorCard(d){
    return `<div class="doctor-card">
      <div class="doc-top">
        <div class="avatar" style="background:${esc(d.color)}">${esc(d.initials)}</div>
        <div>
          <div class="doc-name">${esc(d.name)}</div>
          <div class="doc-spec">${esc(d.specialty)} · ${esc(d.hospital)}</div>
        </div>
      </div>
      <div class="doc-meta">
        <span>${d.available ? '🟢 Available' : '🟠 Unavailable'}</span>
        <span>★ ${d.rating} (${d.reviews})</span>
        <span class="doc-price">${money(d.price)}</span>
      </div>
      <div class="doc-actions">
        <button type="button" class="btn secondary small" data-book="${esc(d.id)}" ${!d.available?'disabled':''}>${d.available?'Book':'Unavailable'}</button>
        <button type="button" class="btn ghost small" data-pay="${esc(d.id)}">Pay</button>
      </div>
    </div>`;
  }
  function bindDoctorCardActions(root){
    qa('[data-book]', root).forEach(b=>b.addEventListener('click', ()=>openBookingModal(b.dataset.book)));
    qa('[data-pay]', root).forEach(b=>b.addEventListener('click', ()=>{ selectedPayDoctorId=b.dataset.pay; goToPage('payment'); }));
  }
  // ---------- doctor dashboard ----------
  function ensureDoctorProfile(){
    const u=currentUser(); if(!u || u.role!=='doctor') return null;
    state.doctorProfiles = state.doctorProfiles || {};
    const key = norm(u.contact || u.name);
    if(!state.doctorProfiles[key]){
      state.doctorProfiles[key] = {
        name: u.name, contact: u.contact, credentials:'', specialty:'', experience:'', hospital:'', bio:'', availability:'available', schedule:[]
      };
      saveState();
    }
    return state.doctorProfiles[key];
  }
  function getDoctorProfile(){
    const u=currentUser(); if(!u) return null;
    state.doctorProfiles = state.doctorProfiles || {};
    return state.doctorProfiles[norm(u.contact||u.name)] || ensureDoctorProfile();
  }
  function toggleAvailability(){
    const p=getDoctorProfile(); if(!p) return;
    p.availability = p.availability === 'available' ? 'unavailable' : 'available';
    saveState(); renderDoctorDashboard(); toast('Availability set to ' + p.availability + '.', 'success');
  }
  function renderDoctorDashboard(){
    const p=getDoctorProfile(); if(!p) return;
    const btn = $('availabilityBtn');
    const on = p.availability !== 'unavailable';
    btn.textContent = on ? 'Available' : 'Unavailable';
    btn.setAttribute('aria-pressed', String(on));
    btn.classList.toggle('off', !on);
    // appointments
    const list = $('doctorAppointments');
    const appts = getVisibleBookings().slice().sort((a,b)=>((a.date||'')+(a.time||'')).localeCompare((b.date||'')+(b.time||'')));
    list.innerHTML = appts.length ? appts.map(b=>`
      <div class="simple-item">
        <div>
          <p class="simple-title">${esc(b.patientName || 'Patient')} · ${esc(b.doctorName)}</p>
          <p class="simple-sub">${esc(formatDate(b.date))} · ${esc(formatTime(b.time))} · ${esc(b.status)}${b.paid ? ' · Paid' : ' · Unpaid'}</p>
          ${b.reason ? `<p class="simple-sub">Reason: ${esc(b.reason)}</p>` : ''}
        </div>
        <div class="row-gap">
          ${b.status==='pending' ? `<button type="button" class="btn primary small" data-accept="${esc(b.id)}">Accept</button><button type="button" class="btn ghost small danger" data-reject="${esc(b.id)}">Reject</button>` : ''}
        </div>
      </div>`).join('') : '<div class="history-empty">No appointments yet.</div>';
    qa('[data-accept]', list).forEach(b=>b.addEventListener('click', ()=>{ updateBookingStatus(b.dataset.accept,'scheduled','Appointment accepted.'); }));
    qa('[data-reject]', list).forEach(b=>b.addEventListener('click', ()=>{ updateBookingStatus(b.dataset.reject,'cancelled','Appointment rejected.'); }));

    // schedule
    const slots = Array.isArray(p.schedule) ? p.schedule : [];
    $('doctorSlots').innerHTML = slots.length ? slots.map((s,i)=>`
      <div class="simple-item">
        <div><p class="simple-title">${esc(formatDate(s.date))} · ${esc(formatTime(s.time))}</p><p class="simple-sub">Open slot</p></div>
        <button type="button" class="btn ghost small danger" data-remove-slot="${i}">Remove</button>
      </div>`).join('') : '<div class="history-empty">No open slots added.</div>';
    qa('[data-remove-slot]', $('doctorSlots')).forEach(btn=>btn.addEventListener('click', ()=>{
      p.schedule.splice(Number(btn.dataset.removeSlot), 1); saveState(); renderDoctorDashboard(); toast('Slot removed.');
    }));

    // profile form
    $('docCredentials').value = p.credentials || '';
    $('docSpecialty').value = p.specialty || '';
    $('docExperience').value = p.experience || '';
    $('docHospital').value = p.hospital || '';
    $('docBio').value = p.bio || '';
    $('slotDate').min = todayISO();
  }

  function handleScheduleSubmit(e){
    e.preventDefault();
    const p=getDoctorProfile(); if(!p) return;
    const date=$('slotDate').value, time=$('slotTime').value;
    if(!date || !time){ toast('Please choose a date and time.', 'error'); return; }
    p.schedule = Array.isArray(p.schedule) ? p.schedule : [];
    p.schedule.push({ id:uid('sl'), date, time });
    p.schedule.sort((a,b)=> (a.date+a.time).localeCompare(b.date+b.time));
    saveState();
    $('scheduleForm').reset();
    renderDoctorDashboard();
    toast('Schedule slot added.', 'success');
  }

  function handleDoctorProfileSave(e){
    e.preventDefault();
    const p=getDoctorProfile(); if(!p) return;
    p.credentials = $('docCredentials').value.trim();
    p.specialty = $('docSpecialty').value.trim();
    p.experience = $('docExperience').value.trim();
    p.hospital = $('docHospital').value.trim();
    p.bio = $('docBio').value.trim();
    saveState();
    toast('Doctor profile saved.', 'success');
  }

  function updateBookingStatus(id, status, msg){
    const b = state.bookings.find(x=>x.id===id); if(!b) return;
    b.status = status;
    if(status === 'scheduled') b.confirmedAt = new Date().toISOString();
    saveState();
    renderDoctorDashboard();
    renderBookings();
    renderHospitalDashboard();
    renderProfile();
    toast(msg, 'success');
  }

  // ---------- hospital dashboard ----------
  function renderHospitalDashboard(){
    const doctorCount = DOCTORS.length + Object.keys(state.doctorProfiles||{}).length;
    const consultations = state.bookings.length;
    const patients = new Set(state.bookings.map(b=>norm(b.patientName||'patient')).filter(Boolean)).size;
    const reviews = Array.isArray(state.reviews) ? state.reviews : [];
    $('adminDoctors').textContent = doctorCount;
    $('adminConsultations').textContent = consultations;
    $('adminPatients').textContent = patients;
    $('adminReviews').textContent = reviews.length;

    const logs = state.bookings.slice().sort((a,b)=> (b.createdAt||'').localeCompare(a.createdAt||'')).slice(0,8);
    $('adminLogs').innerHTML = logs.length ? logs.map(b=>`
      <div class="simple-item"><div>
        <p class="simple-title">${esc(b.doctorName)} · ${esc(b.patientName || 'Patient')}</p>
        <p class="simple-sub">${esc(formatDate(b.date))} · ${esc(formatTime(b.time))} · ${esc(b.status)} · ${esc(money(b.price))}</p>
      </div></div>`).join('') : '<div class="history-empty">No consultation history yet.</div>';

    $('adminFeedback').innerHTML = reviews.length ? reviews.map(r=>`
      <div class="simple-item"><div>
        <p class="simple-title">${'★'.repeat(Math.max(1,Math.min(5,Number(r.rating)||5)))} · ${esc(r.doctorName||'Doctor')}</p>
        <p class="simple-sub">${esc(r.comment||'')} — ${esc(r.patient||'Patient')}, ${esc(formatDate(r.date))}</p>
      </div></div>`).join('') : '<div class="history-empty">No patient reviews yet.</div>';
  }
  // ---------- search ----------
  function renderSearch(){
    renderFilterChips();
    renderSearchResults();
    $('searchInput').oninput = renderSearchResults;
  }
  function renderFilterChips(){
    const chips = $('filterChips');
    const cats = ['all', ...CATEGORIES.map(c=>c.key)];
    chips.innerHTML = cats.map(c=>{
      const label = c==='all' ? 'All' : c;
      return `<button type="button" class="chip ${searchCategory===c?'active':''}" data-filter="${esc(c)}">${esc(label)}</button>`;
    }).join('');
    qa('[data-filter]', chips).forEach(btn=>btn.addEventListener('click', ()=>{ searchCategory = btn.dataset.filter; renderFilterChips(); renderSearchResults(); }));
  }
  function renderSearchResults(){
    const qv = norm($('searchInput').value);
    const list = DOCTORS.filter(d=>{
      const matchCat = searchCategory==='all' || d.category===searchCategory;
      const hay = (d.name+' '+d.specialty+' '+d.category+' '+d.hospital).toLowerCase();
      const matchQ = !qv || hay.includes(qv);
      return matchCat && matchQ;
    });
    $('searchCount').textContent = list.length + ' doctor' + (list.length===1?'':'s') + ' found';
    $('searchResults').innerHTML = list.length ? list.map(d=>`
      <div class="doctor-row">
        <div class="doctor-row-main">
          <div class="avatar" style="background:${esc(d.color)}">${esc(d.initials)}</div>
          <div>
            <div class="doc-name">${esc(d.name)}</div>
            <div class="doc-spec">${esc(d.specialty)} · ${esc(d.category)}</div>
            <div class="doc-spec">${esc(d.hospital)} · ${d.experience}</div>
            <div class="doc-meta" style="margin-top:6px">
              <span>${d.available ? '🟢 Available' : '🟠 Unavailable'}</span>
              <span>★ ${d.rating} (${d.reviews})</span>
              <span class="doc-price">${money(d.price)}</span>
            </div>
          </div>
        </div>
        <div class="doc-actions">
          <button type="button" class="btn secondary small" data-book="${esc(d.id)}" ${!d.available?'disabled':''}>${d.available?'Book':'Unavailable'}</button>
          <button type="button" class="btn ghost small" data-pay="${esc(d.id)}">Pay</button>
        </div>
      </div>`).join('') : '<div class="empty"><strong>No doctors found</strong><p class="muted small">Try another name, specialty or category.</p></div>';
    bindDoctorCardActions($('searchResults'));
  }

  // ---------- bookings ----------
  function openBookingModal(doctorId){
    const d=getDoctor(doctorId); if(!d) return;
    if(!d.available){ toast('This doctor is currently unavailable. Please choose another doctor.', 'error'); return; }
    bookingDoctorId = doctorId;
    $('bookingModalDoctor').textContent = 'with ' + d.name + ' · ' + money(d.price);
    $('bookingDate').value = '';
    $('bookingDate').min = todayISO();
    $('bookingTime').value = '';
    $('bookingReason').value = '';
    $('bookingError').textContent = '';
    openModal('bookingModal');
  }
  function closeBookingModal(){ bookingDoctorId=null; closeModal('bookingModal'); }

  function handleBookingSubmit(e){
    e.preventDefault();
    const d=getDoctor(bookingDoctorId);
    const date=$('bookingDate').value;
    const time=$('bookingTime').value;
    const reason=$('bookingReason').value.trim();
    const err=$('bookingError');
    if(!d){ err.textContent='Please select a doctor.'; return; }
    if(!date){ err.textContent='Please choose a date.'; return; }
    if(date < todayISO()){ err.textContent='Please choose today or a future date.'; return; }
    if(!time){ err.textContent='Please choose a time.'; return; }
    err.textContent='';

    const u=currentUser();
    const booking = {
      id: uid('bk'),
      doctorId: d.id,
      doctorName: d.name,
      specialty: d.specialty,
      hospital: d.hospital,
      price: d.price,
      patientName: u ? u.name : 'Patient',
      patientContact: u ? u.contact : '',
      date, time, reason,
      status: 'pending',
      paid: false,
      createdAt: new Date().toISOString()
    };
    state.bookings.unshift(booking);
    saveState();
    closeBookingModal();
    toast('Appointment request sent to ' + d.name + '.', 'success');
    bookingTab = 'pending';
    goToPage('bookings');
  }

  function getVisibleBookings(){
    const u=currentUser(); if(!u) return [];
    if(u.role === 'doctor'){
      // demo: show bookings that match this doctor name when possible, otherwise show all
      const prof = getDoctorProfile();
      const myName = norm((prof && prof.name) || u.name);
      const doc = doctorByName(myName);
      const matched = state.bookings.filter(b=>{
        if(doc) return b.doctorId === doc.id || norm(b.doctorName)===myName;
        return norm(b.doctorName).includes(myName.replace(/^dr\.?\s*/,''));
      });
      return matched.length ? matched : state.bookings.slice();
    }
    if(u.role === 'hospital' || u.role === 'owner'){
      return state.bookings.slice();
    }
    // patient
    return state.bookings.filter(b=> norm(b.patientContact)===norm(u.contact) || norm(b.patientName)===norm(u.name));
  }

  function setBookingTab(tab){ bookingTab = tab; renderBookings(); }

  function renderBookings(){
    const u=currentUser(); if(!u) return;
    const all = getVisibleBookings().slice().sort((a,b)=> ((b.date||'')+(b.time||'')).localeCompare((a.date||'')+(a.time||'')) );
    const counts = { scheduled:0, pending:0, completed:0, cancelled:0 };
    all.forEach(b=>{ if(counts[b.status] !== undefined) counts[b.status]++; });
    $('countScheduled').textContent = counts.scheduled;
    $('countPending').textContent = counts.pending;
    $('countCompleted').textContent = counts.completed;

    qa('.tab[data-tab]').forEach(t=>t.classList.toggle('active', t.dataset.tab===bookingTab));

    const list = all.filter(b=>b.status===bookingTab);
    if(!list.length){
      $('bookingList').innerHTML = `<div class="empty"><strong>No ${esc(bookingTab)} bookings</strong><p class="muted small">${bookingTab==='pending' ? 'New appointment requests will appear here.' : 'Nothing here yet.'}</p></div>`;
    } else {
      $('bookingList').innerHTML = list.map(b=>{
        const d = getDoctor(b.doctorId);
        const who = (u.role==='doctor' || u.role==='hospital' || u.role==='owner')
          ? `<p>Patient: ${esc(b.patientName || 'Patient')}</p>`
          : `<p>${esc(b.specialty)} · ${esc(b.hospital || '')}</p>`;
        return `<div class="booking-card">
          <div style="display:flex;gap:12px;align-items:flex-start">
            <div class="avatar" style="background:${esc((d&&d.color)||'#2a8f63')}">${esc((d&&d.initials)||initials(b.doctorName))}</div>
            <div>
              <h4>${esc(b.doctorName)}</h4>
              ${who}
              <p>${esc(formatDate(b.date))} · ${esc(formatTime(b.time))} · ${esc(money(b.price))}${b.paid ? ' · Paid' : ''}</p>
              ${b.reason ? `<p>Reason: ${esc(b.reason)}</p>` : ''}
            </div>
          </div>
          <div class="booking-actions">
            <span class="status ${esc(b.status)}">${esc(b.status)}</span>
            ${actionButtonsForBooking(b, u.role)}
          </div>
        </div>`;
      }).join('');
    }
    bindBookingActions();

    // messages visible for patient/doctor
    const canMsg = u.role==='patient' || u.role==='doctor';
    $('messagesBlock').classList.toggle('hidden', !canMsg);
    $('newBookingBtn').classList.toggle('hidden', !(u.role==='patient'));
    $('bookingsSubtitle').textContent = (u.role==='doctor') ? 'Review and manage patient appointment requests.' : (u.role==='hospital' || u.role==='owner') ? 'Consultation history and appointment records.' : 'Track your scheduled, pending and completed consultations.';
    if(canMsg) renderMessages();
  }

  function actionButtonsForBooking(b, role){
    let html='';
    if(role==='doctor'){
      if(b.status==='pending') html += `<button type="button" class="btn primary small" data-accept="${esc(b.id)}">Accept</button>`;
      if(b.status==='pending') html += `<button type="button" class="btn ghost small danger" data-reject="${esc(b.id)}">Reject</button>`;
      if(b.status==='scheduled') html += `<button type="button" class="btn secondary small" data-complete="${esc(b.id)}">Mark completed</button>`;
    } else if(role==='patient'){
      if(b.status==='pending' || b.status==='scheduled') html += `<button type="button" class="btn ghost small danger" data-cancel="${esc(b.id)}">Cancel</button>`;
      if(!b.paid && b.status!=='cancelled') html += `<button type="button" class="btn secondary small" data-pay-booking="${esc(b.id)}">Pay</button>`;
    }
    return html;
  }

  function bindBookingActions(){
    const root = $('bookingList');
    qa('[data-accept]', root).forEach(b=>b.onclick=()=>updateBookingStatus(b.dataset.accept,'scheduled','Appointment accepted.'));
    qa('[data-reject]', root).forEach(b=>b.onclick=()=>updateBookingStatus(b.dataset.reject,'cancelled','Appointment rejected.'));
    qa('[data-complete]', root).forEach(b=>b.onclick=()=>updateBookingStatus(b.dataset.complete,'completed','Consultation marked completed.'));
    qa('[data-cancel]', root).forEach(b=>b.onclick=()=>confirmDialog('Cancel this appointment?', ()=>updateBookingStatus(b.dataset.cancel,'cancelled','Appointment cancelled.')));
    qa('[data-pay-booking]', root).forEach(b=>b.onclick=()=>{
      const bk = state.bookings.find(x=>x.id===b.dataset.payBooking);
      if(bk){ selectedPayDoctorId = bk.doctorId; goToPage('payment'); }
    });
  }

  // ---------- payment ----------
  function renderPayment(){
    const list = $('payDoctors');
    list.innerHTML = DOCTORS.map(d=>`
      <button type="button" class="convo-btn ${selectedPayDoctorId===d.id?'active':''}" data-pay-select="${esc(d.id)}" style="margin-bottom:0">
        <span class="convo-name">${esc(d.name)}</span>
        <span class="convo-sub">${esc(d.specialty)} · ${esc(money(d.price))} ${d.available?'· Available':'· Unavailable'}</span>
      </button>`).join('');
    qa('[data-pay-select]', list).forEach(btn=>btn.addEventListener('click', ()=>{ selectedPayDoctorId = btn.dataset.paySelect; $('payError').textContent=''; renderPayment(); }));

    const d = getDoctor(selectedPayDoctorId);
    $('payEmpty').classList.toggle('hidden', !!d);
    $('payDetails').classList.toggle('hidden', !d);
    $('payHint').textContent = d ? 'Review the fee and complete payment.' : 'Select a doctor to continue.';
    const payBtn = $('payBtn');
    if(d){
      $('payAvatar').textContent = d.initials;
      $('payAvatar').style.background = d.color;
      $('payName').textContent = d.name;
      $('paySpec').textContent = d.specialty + ' · ' + d.hospital;
      $('payFee').textContent = money(d.price);
      $('payService').textContent = money(SERVICE_FEE);
      $('payTotal').textContent = money(d.price + SERVICE_FEE);
      // show paid state if this patient already paid for an active booking with this doctor
      const u=currentUser();
      const paid = u && state.bookings.find(b=>b.doctorId===d.id && b.paid && b.status!=='cancelled' && (norm(b.patientContact)===norm(u.contact) || norm(b.patientName)===norm(u.name)));
      if(paid){
        payBtn.textContent = 'Paid ✓';
        payBtn.disabled = true;
      } else {
        payBtn.textContent = 'Process payment';
        payBtn.disabled = false;
      }
    } else {
      if(payBtn){ payBtn.textContent='Process payment'; payBtn.disabled=false; }
    }
  }

  function getSelectedMethod(){
    const checked = q('input[name="payMethod"]:checked');
    return checked ? checked.value : 'card';
  }

  function handlePayNow(){
    const d = getDoctor(selectedPayDoctorId);
    const err = $('payError');
    err.textContent = '';
    if(!d){ err.textContent = 'Please select a doctor first.'; return; }
    const u=currentUser();
    const alreadyPaid = u && state.bookings.find(b=>b.doctorId===d.id && b.paid && b.status!=='cancelled' && (norm(b.patientContact)===norm(u.contact) || norm(b.patientName)===norm(u.name)));
    if(alreadyPaid){ err.textContent='This consultation is already paid.'; return; }
    const method = getSelectedMethod();
    const btn = $('payBtn');
    const original = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Processing ' + (method==='card'?'card payment':method==='transfer'?'bank transfer':'USSD payment') + '...';
    // demo processing delay; replace with real gateway integration (e.g. Paystack/Flutterwave)
    setTimeout(()=>{
      btn.disabled = false;
      btn.innerHTML = original;
      completePayment(d, method);
    }, 900);
  }

  function completePayment(doctor, method){
    const u=currentUser();
    const total = doctor.price + SERVICE_FEE;
    // find an unpaid booking for this doctor (prefer most recent, for this patient)
    let booking = state.bookings.find(b => b.doctorId===doctor.id && !b.paid && b.status!=='cancelled' && (u ? (norm(b.patientContact)===norm(u.contact) || norm(b.patientName)===norm(u.name)) : true));
    // prevent duplicate payment if the latest matching booking is already paid
    const alreadyPaid = !booking && state.bookings.find(b => b.doctorId===doctor.id && b.paid && (u ? (norm(b.patientContact)===norm(u.contact) || norm(b.patientName)===norm(u.name)) : true));
    if(alreadyPaid){
      // record as a new consultation payment only when user explicitly pays again? No: avoid duplicate.
      toast('This consultation is already paid.', 'success');
      renderPayment();
      return;
    }
    if(!booking){
      booking = {
        id: uid('bk'), doctorId:doctor.id, doctorName:doctor.name, specialty:doctor.specialty,
        hospital:doctor.hospital, price:doctor.price, patientName:u?u.name:'Patient', patientContact:u?u.contact:'',
        date: todayISO(), time:'09:00', reason:'Consultation payment', status:'scheduled', paid:false, createdAt:new Date().toISOString()
      };
      state.bookings.unshift(booking);
    }
    booking.paid = true;
    booking.paymentMethod = method;
    booking.paidAt = new Date().toISOString();
    if(booking.status === 'pending') booking.status = 'scheduled';

    state.transactions.unshift({
      id: uid('tx'), kind:'income', doctorId:doctor.id, doctorName:doctor.name,
      patientName:u?u.name:'Patient', amount: total, consultationFee:doctor.price, serviceFee:SERVICE_FEE,
      method, date: todayISO(), createdAt:new Date().toISOString(), bookingId: booking.id
    });
    saveState();
    renderPayment();
    renderBookings();
    renderProfile();
    renderFinance();
    renderHome();
    toast('Payment successful. Consultation confirmed.', 'success');
  }

  // ---------- finance (owner only) ----------
  function withinPeriod(dateISO, period){
    if(period==='all' || !dateISO) return period==='all';
    const d = new Date(dateISO + 'T00:00:00');
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if(period==='today') return d.getTime() === today.getTime();
    if(period==='week'){ const start = new Date(today); start.setDate(today.getDate()-today.getDay()); const end=new Date(start); end.setDate(start.getDate()+7); return d>=start && d<end; }
    if(period==='month') return d.getFullYear()===today.getFullYear() && d.getMonth()===today.getMonth();
    return true;
  }

  function renderFinance(){
    const u=currentUser(); if(!u || u.role!=='owner') return;
    const period = $('financePeriod').value || 'all';
    const incomes = (state.transactions||[]).filter(t=>t.kind==='income' && withinPeriod(t.date, period));
    const expenses = (state.expenses||[]).filter(e=>withinPeriod(e.date, period));
    const inTotal = incomes.reduce((s,t)=>s+Number(t.amount||0),0);
    const outTotal = expenses.reduce((s,e)=>s+Number(e.amount||0),0);
    $('financeIn').textContent = money(inTotal);
    $('financeOut').textContent = money(outTotal);
    $('financeNet').textContent = money(inTotal-outTotal);
    $('incomeCount').textContent = incomes.length + ' entries';
    $('expenseCount').textContent = expenses.length + ' entries';

    $('incomeRows').innerHTML = incomes.length ? incomes.map(t=>`
      <div class="simple-item"><div>
        <p class="simple-title">${esc(t.doctorName || 'Consultation')}</p>
        <p class="simple-sub">${esc(formatDate(t.date))} · ${esc(t.patientName||'Patient')} · ${esc(t.method||'')}</p>
      </div><strong class="doc-price">${esc(money(t.amount))}</strong></div>`).join('') : '<div class="history-empty">No income in this period.</div>';

    $('expenseRows').innerHTML = expenses.length ? expenses.map(ex=>`
      <div class="simple-item"><div>
        <p class="simple-title">${esc(ex.name)}</p>
        <p class="simple-sub">${esc(formatDate(ex.date))}${ex.note? ' · '+esc(ex.note):''}</p>
      </div><strong style="color:var(--danger)">${esc(money(ex.amount))}</strong></div>`).join('') : '<div class="history-empty">No expenses in this period.</div>';
  }

  function handleExpenseSubmit(e){
    e.preventDefault();
    const name = $('expenseName').value.trim();
    const amount = Number($('expenseAmount').value);
    const date = $('expenseDate').value || todayISO();
    const note = $('expenseNote').value.trim();
    if(!name){ toast('Please enter an expense name.', 'error'); return; }
    if(!amount || amount<=0){ toast('Please enter a valid amount.', 'error'); return; }
    state.expenses.unshift({ id:uid('ex'), name, amount, date, note });
    saveState();
    $('expenseForm').reset();
    $('expenseDate').value = todayISO();
    renderFinance();
    toast('Expense added.', 'success');
  }

  // ---------- profile ----------
  function renderProfile(){
    const u=currentUser(); if(!u) return;
    $('profileAvatar').textContent = initials(u.name);
    $('profileName').textContent = u.name;
    $('profileContact').textContent = u.contact;
    $('profileRole').textContent = roleLabel(u.role);
    $('infoName').textContent = u.name;
    $('infoContact').textContent = u.contact;
    $('infoRole').textContent = roleLabel(u.role);
    $('infoSince').textContent = formatDate((u.memberSince||'').slice(0,10));

    const all = getVisibleBookings();
    $('statTotal').textContent = all.length;
    $('statScheduled').textContent = all.filter(b=>b.status==='scheduled').length;
    $('statPending').textContent = all.filter(b=>b.status==='pending').length;
    $('statCompleted').textContent = all.filter(b=>b.status==='completed').length;

    const history = all.slice().sort((a,b)=> (b.date||'').localeCompare(a.date||'')).slice(0,8);
    $('historyList').innerHTML = history.length ? history.map(b=>`
      <div class="simple-item"><div>
        <p class="simple-title">${esc(b.doctorName)} · ${esc(b.status)}</p>
        <p class="simple-sub">${esc(formatDate(b.date))} · ${esc(formatTime(b.time))} · ${esc(money(b.price))}</p>
      </div></div>`).join('') : '<div class="history-empty">No consultation history yet.</div>';
  }

  function handleEditName(e){
    e.preventDefault();
    const name = $('editNameInput').value.trim();
    if(!name){ toast('Please enter a name.', 'error'); return; }
    const u=currentUser(); if(!u) return;
    u.name = name;
    // also update account record
    const acc = findAccount(u.role, u.contact);
    if(acc) acc.name = name;
    saveState();
    syncUserUI();
    renderProfile();
    $('editNameForm').classList.add('hidden');
    toast('Name updated.', 'success');
  }
  // ---------- messages (patient <-> doctor) ----------
  function getConversations(){
    const u=currentUser(); if(!u) return [];
    const all = getVisibleBookings();
    const map = new Map();
    all.forEach(b=>{
      let key, name, sub;
      if(u.role==='doctor'){
        key = 'patient:' + norm(b.patientContact || b.patientName);
        name = b.patientName || 'Patient';
        sub = b.specialty || 'Consultation';
      } else {
        key = 'doctor:' + norm(b.doctorId || b.doctorName);
        name = b.doctorName || 'Doctor';
        sub = b.specialty || 'Consultation';
      }
      if(!map.has(key)) map.set(key, { key, name, sub });
    });
    // ensure at least one demo convo so UI is usable
    if(map.size === 0){
      if(u.role==='doctor') map.set('patient:demo', { key:'patient:demo', name:'A patient', sub:'General consultation' });
      else map.set('doctor:d1', { key:'doctor:d1', name:'Dr. Amina Yusuf', sub:'General Medicine' });
    }
    return Array.from(map.values());
  }

  function renderMessages(){
    const convos = getConversations();
    if(!activeConvoKey || !convos.find(c=>c.key===activeConvoKey)) activeConvoKey = convos[0] ? convos[0].key : null;
    const list = $('conversationList');
    list.innerHTML = convos.map(c=>`
      <button type="button" class="convo-btn ${c.key===activeConvoKey?'active':''}" data-convo="${esc(c.key)}">
        <span class="convo-name">${esc(c.name)}</span>
        <span class="convo-sub">${esc(c.sub)}</span>
      </button>`).join('');
    qa('[data-convo]', list).forEach(btn=>btn.addEventListener('click', ()=>{
      activeConvoKey = btn.dataset.convo;
      renderMessages();
    }));

    const active = convos.find(c=>c.key===activeConvoKey);
    $('convoTitle').textContent = active ? active.name : 'Select a conversation';
    $('convoMeta').textContent = active ? 'Chat for appointment confirmation and scheduling.' : 'Messages are saved on this device.';

    const thread = $('messageThread');
    const u=currentUser();
    const msgs = (state.messages||[]).filter(m=>m.convoKey===activeConvoKey);
    if(!msgs.length){
      thread.innerHTML = '<div class="history-empty">No messages yet. Send a message to confirm or schedule an appointment.</div>';
      return;
    }
    thread.innerHTML = msgs.map(m=>{
      const mine = norm(m.senderContact) === norm(u && u.contact);
      return `<div class="msg-bubble ${mine?'mine':''}">
        <div class="msg-meta">${esc(m.senderName || 'User')} · ${esc(formatDateTime(m.createdAt))}</div>
        ${m.text ? `<div class="msg-text">${esc(m.text)}</div>` : ''}
        ${m.audioData ? `<audio class="msg-audio" controls src="${m.audioData}"></audio>` : ''}
        ${m.type==='video' ? `<div class="simple-sub" style="margin-top:4px">📹 ${esc(m.text||'Video call')}</div>` : ''}
      </div>`;
    }).join('');
    thread.scrollTop = thread.scrollHeight;
  }

  function sendMessage(payload){
    const u=currentUser(); if(!u || !activeConvoKey) { toast('Select a conversation first.', 'error'); return; }
    const convos = getConversations();
    const active = convos.find(c=>c.key===activeConvoKey);
    const msg = Object.assign({
      id: uid('msg'),
      convoKey: activeConvoKey,
      convoName: active ? active.name : '',
      senderName: u.name,
      senderContact: u.contact,
      senderRole: u.role,
      createdAt: new Date().toISOString(),
      type: 'text',
      text: '',
      audioData: null
    }, payload || {});
    state.messages = state.messages || [];
    state.messages.push(msg);
    saveState();
    renderMessages();
  }

  function handleMessageSubmit(e){
    e.preventDefault();
    const input = $('messageInput');
    const text = input.value.trim();
    if(!text) return;
    sendMessage({ type:'text', text });
    input.value = '';
  }

  // voice notes (MediaRecorder)
  let activeVoiceStream = null;
  async function startVoiceNote(){
    if(!navigator.mediaDevices || !window.MediaRecorder){
      toast('Voice notes are not supported on this device/browser.', 'error'); return;
    }
    if(mediaRecorder && mediaRecorder.state === 'recording'){
      toast('Recording already in progress.', 'error'); return;
    }
    try{
      const stream = await navigator.mediaDevices.getUserMedia({ audio:true });
      activeVoiceStream = stream;
      audioChunks = [];
      mediaRecorder = new MediaRecorder(stream);
      mediaRecorder.ondataavailable = e=>{ if(e.data && e.data.size) audioChunks.push(e.data); };
      mediaRecorder.onstop = ()=>{
        try{ stream.getTracks().forEach(t=>t.stop()); }catch(e){}
        activeVoiceStream = null;
        if(!audioChunks.length){ $('recorderBar').classList.add('hidden'); return; }
        const blob = new Blob(audioChunks, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = ()=>{
          sendMessage({ type:'voice', text:'Voice note', audioData: String(reader.result||'') });
          $('recorderBar').classList.add('hidden');
        };
        reader.readAsDataURL(blob);
      };
      mediaRecorder.start();
      $('recorderText').textContent = 'Recording voice note...';
      $('recorderBar').classList.remove('hidden');
    }catch(err){
      toast('Could not access microphone. Please allow permission.', 'error');
    }
  }
  function stopVoiceNote(send){
    if(mediaRecorder && mediaRecorder.state !== 'inactive'){
      if(!send){
        // cancel: stop and discard
        const stream = activeVoiceStream;
        mediaRecorder.ondataavailable = null;
        mediaRecorder.onstop = ()=>{ try{ if(stream) stream.getTracks().forEach(t=>t.stop()); }catch(e){} activeVoiceStream=null; $('recorderBar').classList.add('hidden'); };
        mediaRecorder.stop();
      } else {
        mediaRecorder.stop();
      }
    } else {
      $('recorderBar').classList.add('hidden');
    }
  }

  // video call demo (local camera preview)
  function openVideoModal(){
    const convos = getConversations();
    const active = convos.find(c=>c.key===activeConvoKey) || convos[0];
    $('videoTitle').textContent = 'Video call' + (active ? ' with ' + active.name : '');
    $('videoMeta').textContent = 'Demo camera preview. For real two-way video, a signaling server is needed.';
    $('selfVideo').classList.remove('active');
    $('videoPlaceholder').classList.remove('hidden');
    openModal('videoModal');
  }
  async function startVideoCall(){
    try{
      videoStream = await navigator.mediaDevices.getUserMedia({ video:true, audio:true });
      const v = $('selfVideo');
      v.srcObject = videoStream;
      v.classList.add('active');
      $('videoPlaceholder').classList.add('hidden');
      toast('Camera/microphone started (demo).', 'success');
    }catch(err){
      toast('Could not access camera/microphone.', 'error');
    }
  }
  function stopVideoCall(silent){
    if(videoStream){ videoStream.getTracks().forEach(t=>t.stop()); videoStream = null; }
    const v = $('selfVideo');
    if(v){ v.srcObject = null; v.classList.remove('active'); }
    const ph = $('videoPlaceholder'); if(ph) ph.classList.remove('hidden');
    if(!silent) { closeModal('videoModal'); sendMessage({ type:'video', text:'Video call ended' }); toast('Video call ended.'); }
    else { closeModal('videoModal'); }
  }
  // ---------- modals / confirm ----------
  function openModal(id){ const m=$(id); if(m) m.classList.add('open'); }
  function closeModal(id){ const m=$(id); if(m) m.classList.remove('open'); }
  function closeAllModals(){ qa('.modal-overlay').forEach(m=>m.classList.remove('open')); }
  function confirmDialog(message, onOk){
    $('confirmMessage').textContent = message;
    confirmAction = onOk;
    openModal('confirmModal');
  }

  // ---------- sidebar ----------
  function openSidebar(){ $('sidebar').classList.add('open'); $('sidebarOverlay').classList.add('show'); }
  function closeSidebar(){ $('sidebar').classList.remove('open'); $('sidebarOverlay').classList.remove('show'); }

  // ---------- demo seed ----------
  function seedDemoForPatient(){
    const u=currentUser(); if(!u || u.role!=='patient') return;
    // only seed once per account
    const has = state.bookings.some(b=>norm(b.patientContact)===norm(u.contact));
    if(has) return;
    state.bookings.push(
      { id:uid('bk'), doctorId:'d1', doctorName:'Dr. Amina Yusuf', specialty:'General Physician', hospital:'Lagos City Clinic', price:8000, patientName:u.name, patientContact:u.contact, date:daysFromNow(2), time:'10:00', reason:'General checkup', status:'scheduled', paid:true, createdAt:new Date().toISOString() },
      { id:uid('bk'), doctorId:'d3', doctorName:'Dr. Fatima Bello', specialty:'Pediatrician', hospital:'Sunrise Children Hospital', price:10000, patientName:u.name, patientContact:u.contact, date:daysFromNow(5), time:'14:30', reason:'Consultation', status:'pending', paid:false, createdAt:new Date().toISOString() },
      { id:uid('bk'), doctorId:'d2', doctorName:'Dr. Chinedu Okafor', specialty:'Cardiologist', hospital:'HeartCare Hospital', price:15000, patientName:u.name, patientContact:u.contact, date:daysAgo(10), time:'09:00', reason:'Follow up', status:'completed', paid:true, createdAt:new Date().toISOString() }
    );
    // demo transaction for the paid one
    state.transactions.push({ id:uid('tx'), kind:'income', doctorId:'d1', doctorName:'Dr. Amina Yusuf', patientName:u.name, amount:8500, consultationFee:8000, serviceFee:500, method:'card', date:todayISO(), createdAt:new Date().toISOString(), bookingId: state.bookings[0].id });
    saveState();
  }
  function daysFromNow(n){ const d=new Date(); d.setDate(d.getDate()+n); d.setMinutes(d.getMinutes()-d.getTimezoneOffset()); return d.toISOString().slice(0,10); }

  // ---------- wiring ----------
  function bindEvents(){
    // auth
    qa('.auth-btn').forEach(b=>b.addEventListener('click', ()=>setAuthMode(b.dataset.auth)));
    $('authFootLink').addEventListener('click', ()=>setAuthMode(authMode==='login'?'signup':'login'));
    qa('.role-tab').forEach(b=>b.addEventListener('click', ()=>setActiveRole(b.dataset.role)));
    $('loginForm').addEventListener('submit', handleAuthSubmit);
    $('ownerExitBtn').addEventListener('click', ()=>{ window.location.hash=''; applyOwnerModeUI(); });

    // password toggles
    bindToggle('showPasswordBtn', 'authPassword');
    bindToggle('showConfirmBtn', 'authConfirm');

    // nav
    qa('[data-page]').forEach(el=>el.addEventListener('click', ()=>{ const p=el.dataset.page; if(p) goToPage(p); }));
    $('menuBtn').addEventListener('click', openSidebar);
    $('sidebarOverlay').addEventListener('click', closeSidebar);
    $('logoutSideBtn').addEventListener('click', logout);
    $('logoutProfileBtn').addEventListener('click', logout);

    // home
    $('seeAllBtn').addEventListener('click', ()=>{ searchCategory='all'; const si=$('searchInput'); if(si) si.value=''; goToPage('search'); });

    // search
    $('clearSearchBtn').addEventListener('click', ()=>{ $('searchInput').value=''; renderSearchResults(); });

    // bookings
    $('newBookingBtn').addEventListener('click', ()=>{ searchCategory='all'; const si=$('searchInput'); if(si) si.value=''; goToPage('search'); toast('Select a doctor to book a consultation.'); });
    qa('.tab[data-tab]').forEach(t=>t.addEventListener('click', ()=>setBookingTab(t.dataset.tab)));
    $('bookingForm').addEventListener('submit', handleBookingSubmit);

    // doctor dashboard
    $('availabilityBtn').addEventListener('click', toggleAvailability);
    $('scheduleForm').addEventListener('submit', handleScheduleSubmit);
    $('doctorProfileForm').addEventListener('submit', handleDoctorProfileSave);

    // messages
    $('messageForm').addEventListener('submit', handleMessageSubmit);
    $('voiceBtn').addEventListener('click', startVoiceNote);
    $('sendVoiceBtn').addEventListener('click', ()=>stopVoiceNote(true));
    $('cancelVoiceBtn').addEventListener('click', ()=>stopVoiceNote(false));
    $('videoBtn').addEventListener('click', openVideoModal);
    $('startCallBtn').addEventListener('click', startVideoCall);
    $('endCallBtn').addEventListener('click', ()=>stopVideoCall(false));
    $('videoClose').addEventListener('click', ()=>stopVideoCall(true));

    // payment
    $('payBtn').addEventListener('click', handlePayNow);
    qa('input[name="payMethod"]').forEach(r=>r.addEventListener('change', ()=>{
      qa('.method').forEach(m=>m.classList.toggle('active', m.querySelector('input').checked));
    }));

    // finance
    $('financePeriod').addEventListener('change', renderFinance);
    $('expenseForm').addEventListener('submit', handleExpenseSubmit);
    $('expenseDate').value = todayISO();

    // profile
    $('editNameBtn').addEventListener('click', ()=>{ $('editNameInput').value = (currentUser()&&currentUser().name)||''; $('editNameForm').classList.toggle('hidden'); });
    $('cancelEditBtn').addEventListener('click', ()=>{ $('editNameForm').classList.add('hidden'); });
    $('editNameForm').addEventListener('submit', handleEditName);

    // modal close
    qa('[data-close]').forEach(btn=>btn.addEventListener('click', ()=>closeModal(btn.dataset.close)));
    qa('.modal-overlay').forEach(overlay=>overlay.addEventListener('click', (e)=>{
      if(e.target === overlay){
        if(overlay.id === 'videoModal') { stopVideoCall(true); }
        else if(overlay.id === 'bookingModal') { closeBookingModal(); }
        else closeModal(overlay.id);
      }
    }));
    $('confirmCancel').addEventListener('click', ()=>{ confirmAction=null; closeModal('confirmModal'); });
    $('confirmOk').addEventListener('click', ()=>{ const fn=confirmAction; confirmAction=null; closeModal('confirmModal'); if(fn) fn(); });

    window.addEventListener('hashchange', ()=>{
      applyOwnerModeUI();
      // if logged in as non-owner and hash becomes #owner, don't auto-change role; just UI
    });
  }

  function bindToggle(btnId, inputId){
    const btn=$(btnId), input=$(inputId);
    btn.addEventListener('click', ()=>{
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.textContent = show ? 'Hide' : 'Show';
      btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });
  }

  // ---------- init ----------
  function init(){
    bindEvents();
    $('year').textContent = new Date().getFullYear();
    applyOwnerModeUI();
    // restore session
    if(state.user && state.user.role){
      enterApp();
    } else {
      showLogin();
    }

    // light live refresh (cross-tab updates + same-tab message freshness)
    window.addEventListener('storage', (e)=>{
      if(e.key !== STORE) return;
      const fresh = loadState();
      // preserve current logged-in session object reference if same user
      const current = state.user;
      state = fresh;
      if(current && state.user && norm(state.user.contact)===norm(current.contact) && state.user.role===current.role){
        state.user = current; // keep active session
      }
      if(state.user) { renderHome(); renderBookings(); renderProfile(); renderFinance(); if(currentPage==='payment') renderPayment(); if(currentPage==='search') renderSearch(); }
    });
    setInterval(()=>{
      if(!state.user) return;
      if(currentPage==='bookings') renderMessages();
    }, 4000);
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

})();
