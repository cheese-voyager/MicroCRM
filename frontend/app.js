// ============================================
// MicroCRM - Core Application
// SPA Router, State Management, API Layer
// ============================================

// --- Mock Data Layer ---
const MockDB = {
  patients: [
    { id: 'P-00001', name: 'Ahmad Rizky Pratama', gender: 'male', birthDate: '1990-05-14', phone: '081234567890', address: 'Jl. Sudirman No. 45, Jakarta Selatan', createdAt: '2026-05-28T10:00:00Z' },
    { id: 'P-00002', name: 'Siti Nurhaliza', gender: 'female', birthDate: '1985-11-22', phone: '082345678901', address: 'Jl. Gatot Subroto No. 12, Bandung', createdAt: '2026-05-28T11:00:00Z' },
    { id: 'P-00003', name: 'Budi Santoso', gender: 'male', birthDate: '1978-03-08', phone: '083456789012', address: 'Jl. Diponegoro No. 78, Surabaya', createdAt: '2026-05-29T09:00:00Z' },
    { id: 'P-00004', name: 'Dewi Anggraini', gender: 'female', birthDate: '1995-07-30', phone: '084567890123', address: 'Jl. Imam Bonjol No. 33, Semarang', createdAt: '2026-05-29T14:00:00Z' },
    { id: 'P-00005', name: 'Fajar Nugroho', gender: 'male', birthDate: '2000-01-17', phone: '085678901234', address: 'Jl. Asia Afrika No. 56, Bandung', createdAt: '2026-05-30T08:00:00Z' },
    { id: 'P-00006', name: 'Rina Wulandari', gender: 'female', birthDate: '1992-09-05', phone: '086789012345', address: 'Jl. Pemuda No. 90, Yogyakarta', createdAt: '2026-05-30T10:30:00Z' },
    { id: 'P-00007', name: 'Hendra Wijaya', gender: 'male', birthDate: '1988-12-25', phone: '087890123456', address: 'Jl. Malioboro No. 15, Yogyakarta', createdAt: '2026-05-31T07:00:00Z' },
    { id: 'P-00008', name: 'Lestari Putri', gender: 'female', birthDate: '1998-04-12', phone: '088901234567', address: 'Jl. Veteran No. 67, Malang', createdAt: '2026-05-31T11:00:00Z' },
    { id: 'P-00009', name: 'Yoga Prabowo', gender: 'male', birthDate: '1983-06-20', phone: '089012345678', address: 'Jl. Pahlawan No. 22, Surakarta', createdAt: '2026-06-01T06:00:00Z' },
    { id: 'P-00010', name: 'Maya Sari Dewi', gender: 'female', birthDate: '1997-02-28', phone: '081123456789', address: 'Jl. Cendana No. 10, Denpasar', createdAt: '2026-06-01T08:00:00Z' },
    { id: 'P-00011', name: 'Rudi Hermawan', gender: 'male', birthDate: '1975-08-15', phone: '082234567890', address: 'Jl. Merdeka No. 55, Medan', createdAt: '2026-06-01T09:00:00Z' },
    { id: 'P-00012', name: 'Anisa Fitriani', gender: 'female', birthDate: '2001-10-03', phone: '083345678901', address: 'Jl. Kartini No. 88, Makassar', createdAt: '2026-06-01T09:30:00Z' },
  ],
  queue: [
    { id: 'Q-001', number: 1, patientId: 'P-00001', patientName: 'Ahmad Rizky Pratama', status: 'completed', takenAt: '2026-06-01T07:30:00Z', servedAt: '2026-06-01T08:00:00Z', completedAt: '2026-06-01T08:15:00Z' },
    { id: 'Q-002', number: 2, patientId: 'P-00003', patientName: 'Budi Santoso', status: 'completed', takenAt: '2026-06-01T07:45:00Z', servedAt: '2026-06-01T08:15:00Z', completedAt: '2026-06-01T08:35:00Z' },
    { id: 'Q-003', number: 3, patientId: 'P-00006', patientName: 'Rina Wulandari', status: 'serving', takenAt: '2026-06-01T08:00:00Z', servedAt: '2026-06-01T08:35:00Z', completedAt: null },
    { id: 'Q-004', number: 4, patientId: 'P-00007', patientName: 'Hendra Wijaya', status: 'waiting', takenAt: '2026-06-01T08:10:00Z', servedAt: null, completedAt: null },
    { id: 'Q-005', number: 5, patientId: 'P-00010', patientName: 'Maya Sari Dewi', status: 'waiting', takenAt: '2026-06-01T08:20:00Z', servedAt: null, completedAt: null },
    { id: 'Q-006', number: 6, patientId: 'P-00012', patientName: 'Anisa Fitriani', status: 'waiting', takenAt: '2026-06-01T08:25:00Z', servedAt: null, completedAt: null },
  ],
  nextQueueNumber: 7,
  users: {
    staff: { username: 'staff', password: 'staff123', role: 'staff', name: 'Dr. Diash Firdaus' },
    patient: { username: 'patient', password: 'patient123', role: 'patient', name: 'Ahmad Rizky Pratama', patientId: 'P-00001' }
  }
};

// --- State Management ---
const Store = {
  _state: {
    auth: null, // { username, role, name, token, patientId? }
    patients: [...MockDB.patients],
    queue: [...MockDB.queue],
    nextQueueNumber: MockDB.nextQueueNumber,
  },
  _listeners: [],

  getState() {
    return this._state;
  },

  setState(updates) {
    this._state = { ...this._state, ...updates };
    this._listeners.forEach(fn => fn(this._state));
  },

  subscribe(fn) {
    this._listeners.push(fn);
    return () => {
      this._listeners = this._listeners.filter(l => l !== fn);
    };
  },

  // Auth
  login(username, password, remember = false) {
    // Check if user exists (also checking email for flexibility)
    const user = Object.values(MockDB.users).find(u => u.username === username || u.email === username);
    if (user && user.password === password) {
      const auth = {
        username: user.username,
        role: user.role,
        name: user.name,
        token: 'mock-jwt-' + Date.now(),
        patientId: user.patientId || null
      };
      this.setState({ auth });
      if (remember) {
        localStorage.setItem('microcrm_auth', JSON.stringify(auth));
      } else {
        sessionStorage.setItem('microcrm_auth', JSON.stringify(auth));
      }
      return { success: true };
    }
    return { success: false, error: 'Invalid credentials' };
  },

  register({ username, email, phone, secretKey, password }) {
    const existing = Object.values(MockDB.users).find(u => u.username === username || u.email === email);
    if (existing) {
      return { success: false, error: 'Username or email already exists' };
    }

    const isStaff = secretKey === "4 Sehat, 5 Jingjing Sempurna";
    const role = isStaff ? 'staff' : 'patient';
    const patientId = isStaff ? null : 'P-' + Math.floor(Math.random() * 100000).toString().padStart(5, '0');
    
    MockDB.users[username] = {
      username,
      email,
      phone,
      password,
      role,
      name: username,
      patientId
    };

    return { success: true };
  },

  logout() {
    this.setState({ auth: null });
    localStorage.removeItem('microcrm_auth');
    sessionStorage.removeItem('microcrm_auth');
    Router.navigate('login');
  },

  restoreAuth() {
    const saved = localStorage.getItem('microcrm_auth') || sessionStorage.getItem('microcrm_auth');
    if (saved) {
      try {
        this.setState({ auth: JSON.parse(saved) });
        return true;
      } catch(e) {
        localStorage.removeItem('microcrm_auth');
      }
    }
    return false;
  },

  // Patients CRUD
  getPatients({ search = '', gender = '', page = 1, perPage = 8 } = {}) {
    let filtered = [...this._state.patients];
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.phone.includes(q)
      );
    }
    if (gender) {
      filtered = filtered.filter(p => p.gender === gender);
    }
    const total = filtered.length;
    const totalPages = Math.ceil(total / perPage);
    const start = (page - 1) * perPage;
    const data = filtered.slice(start, start + perPage);
    return { data, total, totalPages, page };
  },

  getPatientById(id) {
    return this._state.patients.find(p => p.id === id);
  },

  createPatient(patient) {
    const id = 'P-' + String(this._state.patients.length + 1).padStart(5, '0');
    const newPatient = {
      ...patient,
      id,
      createdAt: new Date().toISOString()
    };
    this.setState({
      patients: [...this._state.patients, newPatient]
    });
    return newPatient;
  },

  updatePatient(id, updates) {
    const patients = this._state.patients.map(p =>
      p.id === id ? { ...p, ...updates } : p
    );
    this.setState({ patients });
    return patients.find(p => p.id === id);
  },

  deletePatient(id) {
    this.setState({
      patients: this._state.patients.filter(p => p.id !== id)
    });
  },

  // Queue
  getQueue() {
    return this._state.queue;
  },

  getActiveQueue() {
    return this._state.queue.find(q => q.status === 'serving') || null;
  },

  getWaitingQueue() {
    return this._state.queue.filter(q => q.status === 'waiting');
  },

  getCompletedToday() {
    return this._state.queue.filter(q => q.status === 'completed');
  },

  takeQueue(patientId, patientName, nik, complaint) {
    // Simulate NIK validation (In real app, we check FHIR Server)
    if (!nik || nik.length < 16) {
      return { success: false, error: 'NIK tidak valid atau tidak ditemukan' };
    }
    if (!complaint) {
      return { success: false, error: 'Keluhan harus diisi' };
    }

    const existing = this._state.queue.find(
      q => q.patientId === patientId && (q.status === 'waiting' || q.status === 'serving')
    );
    if (existing) return { success: false, error: 'Already in queue' };

    const number = this._state.nextQueueNumber;
    const newQueue = {
      id: 'Q-' + String(number).padStart(3, '0'),
      number,
      patientId,
      patientName,
      nik,
      complaint,
      status: 'waiting',
      takenAt: new Date().toISOString(),
      servedAt: null,
      completedAt: null
    };
    this.setState({
      queue: [...this._state.queue, newQueue],
      nextQueueNumber: number + 1
    });
    return { success: true, queue: newQueue };
  },

  callNext() {
    const queue = [...this._state.queue];
    const serving = queue.find(q => q.status === 'serving');
    if (serving) {
      return { success: false, error: 'Terdapat pasien yang sedang dilayani. Selesaikan atau pindahkan ke farmasi terlebih dahulu.' };
    }
    
    // Serve next waiting
    const next = queue.find(q => q.status === 'waiting');
    if (next) {
      next.status = 'serving';
      next.servedAt = new Date().toISOString();
      this.setState({ queue });
      return { success: true, serving: next };
    }
    return { success: false, error: 'No more patients in queue' };
  },

  completeCurrentQueue() {
    const queue = [...this._state.queue];
    const serving = queue.find(q => q.status === 'serving');
    if (serving) {
      serving.status = 'completed';
      serving.completedAt = new Date().toISOString();
      this.setState({ queue });
      return { success: true };
    }
    return { success: false, error: 'No patient being served' };
  },

  transferToPharmacy(counter) {
    const queue = [...this._state.queue];
    const serving = queue.find(q => q.status === 'serving');
    if (serving) {
      serving.status = 'pharmacy';
      serving.pharmacyCounter = counter;
      serving.completedAt = new Date().toISOString(); // end of main service
      this.setState({ queue });
      return { success: true };
    }
    return { success: false, error: 'No patient being served' };
  },

  getMyQueue(patientId) {
    return this._state.queue.find(
      q => q.patientId === patientId && (q.status === 'waiting' || q.status === 'serving')
    );
  }
};

// --- Router ---
const Router = {
  routes: {},
  currentRoute: null,

  register(path, handler) {
    this.routes[path] = handler;
  },

  navigate(path) {
    window.location.hash = '#/' + path;
  },

  _resolve() {
    const hash = window.location.hash.slice(2) || 'login';
    const auth = Store.getState().auth;

    // Public routes
    const publicRoutes = ['login', 'register'];

    // Auth guard
    if (!auth && !publicRoutes.includes(hash)) {
      this.navigate('login');
      return;
    }
    if (auth && publicRoutes.includes(hash)) {
      this.navigate('dashboard');
      return;
    }

    // Role guard
    if (auth && hash === 'patients' && auth.role !== 'staff') {
      this.navigate('dashboard');
      Toast.show('Access denied', 'error');
      return;
    }

    const handler = this.routes[hash];
    if (handler) {
      this.currentRoute = hash;
      this._render(handler);
    } else {
      this.navigate(auth ? 'dashboard' : 'login');
    }
  },

  _render(handler) {
    const main = document.getElementById('page-content');
    if (main) {
      main.innerHTML = '';
      const content = handler();
      if (typeof content === 'string') {
        main.innerHTML = content;
      } else if (content instanceof HTMLElement) {
        main.appendChild(content);
      }
      main.classList.remove('page-enter');
      // Force reflow
      void main.offsetWidth;
      main.classList.add('page-enter');
      
      // Update nav active state correctly after render
      if (Store.getState().auth) {
        updateNavActive();
      }

      // Run page init hooks
      if (handler.onMount) handler.onMount();
    }
  },

  init() {
    window.addEventListener('hashchange', () => this._resolve());
    this._resolve();
  }
};

// --- Toast Notification ---
const Toast = {
  container: null,

  init() {
    this.container = document.createElement('div');
    this.container.className = 'toast-container';
    this.container.id = 'toast-container';
    document.body.appendChild(this.container);
  },

  show(message, type = 'info', duration = 3000) {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <div class="toast-indicator"></div>
      <span>${message}</span>
    `;
    this.container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('removing');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }
};

// --- Utility Functions ---
const Utils = {
  formatDate(dateStr) {
    if (!dateStr) return '---';
    const d = new Date(dateStr);
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
  },

  formatTime(dateStr) {
    if (!dateStr) return '---';
    const d = new Date(dateStr);
    return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  },

  formatDateTime(dateStr) {
    if (!dateStr) return '---';
    return this.formatDate(dateStr) + ' ' + this.formatTime(dateStr);
  },

  calculateAge(birthDate) {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return age;
  },

  debounce(fn, delay = 300) {
    let timeout;
    return function(...args) {
      clearTimeout(timeout);
      timeout = setTimeout(() => fn.apply(this, args), delay);
    };
  },

  animateCount(element, target, duration = 1000) {
    const start = 0;
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(start + (target - start) * eased);
      element.textContent = current;
      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }
    requestAnimationFrame(update);
  },

  escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  },

  generateId() {
    return 'id-' + Math.random().toString(36).substring(2, 9);
  }
};

// --- Modal Manager ---
const Modal = {
  show(content, { title = '', onClose = null } = {}) {
    // Remove existing
    this.close();

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h3 class="modal-title">${title}</h3>
          <button class="modal-close" id="modal-close-btn">[x]</button>
        </div>
        <div class="modal-body" id="modal-body"></div>
      </div>
    `;

    document.body.appendChild(overlay);

    const body = overlay.querySelector('#modal-body');
    if (typeof content === 'string') {
      body.innerHTML = content;
    } else if (content instanceof HTMLElement) {
      body.appendChild(content);
    }

    // Animate in
    requestAnimationFrame(() => overlay.classList.add('active'));

    // Close handlers
    const closeBtn = overlay.querySelector('#modal-close-btn');
    closeBtn.addEventListener('click', () => {
      this.close();
      if (onClose) onClose();
    });

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        this.close();
        if (onClose) onClose();
      }
    });

    document.addEventListener('keydown', this._escHandler);
  },

  _escHandler(e) {
    if (e.key === 'Escape') Modal.close();
  },

  close() {
    const overlay = document.getElementById('modal-overlay');
    if (overlay) {
      overlay.classList.remove('active');
      setTimeout(() => overlay.remove(), 300);
    }
    document.removeEventListener('keydown', this._escHandler);
  },

  addFooter(buttons) {
    const overlay = document.getElementById('modal-overlay');
    if (!overlay) return;
    const modal = overlay.querySelector('.modal');
    // Remove existing footer
    const existing = modal.querySelector('.modal-footer');
    if (existing) existing.remove();

    const footer = document.createElement('div');
    footer.className = 'modal-footer';
    buttons.forEach(({ text, className = 'btn', onClick, id }) => {
      const btn = document.createElement('button');
      btn.className = className;
      btn.textContent = text;
      if (id) btn.id = id;
      btn.addEventListener('click', onClick);
      footer.appendChild(btn);
    });
    modal.appendChild(footer);
  }
};

// --- App Shell Render ---
function renderAppShell() {
  const app = document.getElementById('app');
  const auth = Store.getState().auth;

  if (!auth) {
    app.innerHTML = `<div id="page-content" class="page-enter"></div>`;
    return;
  }

  const isStaff = auth.role === 'staff';

  app.innerHTML = `
    <nav class="nav" id="main-nav">
      <div class="nav-brand">
        <span class="nav-brand-symbol">{+}</span>
        <span class="nav-brand-name">MICROCRM</span>
        <span class="nav-brand-tag">v1.0</span>
      </div>
      <button class="nav-menu-toggle" id="nav-toggle">[=]</button>
      <ul class="nav-links" id="nav-links">
        <li><a class="nav-link" href="#/dashboard" data-route="dashboard">
          <span class="nav-prefix">01/</span>dashboard
        </a></li>
        ${isStaff ? `
        <li><a class="nav-link" href="#/patients" data-route="patients">
          <span class="nav-prefix">02/</span>patients
        </a></li>
        ` : ''}
        <li><a class="nav-link" href="#/queue" data-route="queue">
          <span class="nav-prefix">${isStaff ? '03' : '02'}/</span>queue
        </a></li>
      </ul>
      <div class="nav-right">
        <button class="theme-toggle" id="theme-toggle">[☼]</button>
        <div class="nav-user">
          <span class="nav-role ${auth.role}">${auth.role}</span>
          <span>${Utils.escapeHtml(auth.name)}</span>
        </div>
        <button class="btn btn-ghost btn-sm" id="logout-btn">[logout]</button>
      </div>
    </nav>
    <main class="main">
      <div id="page-content" class="page-enter"></div>
    </main>
    <footer class="footer-bar">
      <div class="footer-sdg">
        <span class="footer-sdg-dot"></span>
        <span>SDG 3 : Good Health and Well-Being</span>
      </div>
      <span>FHIR R4 // Kubernetes Cluster</span>
    </footer>
  `;

  // Nav toggle (mobile)
  document.getElementById('nav-toggle').addEventListener('click', () => {
    document.getElementById('nav-links').classList.toggle('open');
  });

  // Theme toggle
  document.getElementById('theme-toggle').addEventListener('click', () => {
    document.body.classList.toggle('theme-light');
    const isLight = document.body.classList.contains('theme-light');
    localStorage.setItem('microcrm_theme', isLight ? 'light' : 'dark');
    document.getElementById('theme-toggle').textContent = isLight ? '[☾]' : '[☼]';
  });

  // Restore theme button icon
  const isLight = document.body.classList.contains('theme-light');
  document.getElementById('theme-toggle').textContent = isLight ? '[☾]' : '[☼]';

  // Logout
  document.getElementById('logout-btn').addEventListener('click', () => Store.logout());
}

function updateNavActive() {
  const links = document.querySelectorAll('.nav-link');
  // First remove all active classes
  links.forEach(link => link.classList.remove('active'));
  
  // Then add active class to matching route
  const currentLink = Array.from(links).find(link => link.dataset.route === Router.currentRoute);
  if (currentLink) {
    currentLink.classList.add('active');
  }
}

// --- Initialize App ---
function initApp() {
  Toast.init();

  // Restore theme
  if (localStorage.getItem('microcrm_theme') === 'light') {
    document.body.classList.add('theme-light');
  }

  // Restore auth
  Store.restoreAuth();

  // Register routes
  Router.register('login', LoginPage);
  Router.register('register', RegisterPage);
  Router.register('dashboard', DashboardPage);
  Router.register('patients', PatientsPage);
  Router.register('queue', QueuePage);

  // Listen for auth changes to re-render shell
  Store.subscribe((state) => {
    renderAppShell();
    Router._resolve();
  });

  // Initial render
  renderAppShell();
  Router.init();
}

// Boot when DOM ready
document.addEventListener('DOMContentLoaded', initApp);
