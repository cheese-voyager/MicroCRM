// ============================================
// MicroCRM - Dashboard Page
// ============================================

function DashboardPage() {
  const state = Store.getState();
  const auth = state.auth;
  const isStaff = auth.role === 'staff';

  const totalPatients = state.patients.length;
  const queueWaiting = state.queue.filter(q => q.status === 'waiting').length;
  const queueServing = state.queue.filter(q => q.status === 'serving').length;
  const queueCompleted = state.queue.filter(q => q.status === 'completed').length;
  const activeQueue = state.queue.find(q => q.status === 'serving');

  // Calculate avg wait time (minutes)
  const completedWithTimes = state.queue.filter(q => q.status === 'completed' && q.servedAt && q.takenAt);
  let avgWait = 0;
  if (completedWithTimes.length > 0) {
    const totalWait = completedWithTimes.reduce((sum, q) => {
      return sum + (new Date(q.servedAt) - new Date(q.takenAt));
    }, 0);
    avgWait = Math.round(totalWait / completedWithTimes.length / 60000);
  }

  if (isStaff) {
    return renderStaffDashboard({ totalPatients, queueWaiting, queueServing, queueCompleted, avgWait, activeQueue });
  } else {
    return renderPatientDashboard(auth, state);
  }
}

function renderStaffDashboard({ totalPatients, queueWaiting, queueServing, queueCompleted, avgWait, activeQueue }) {
  const container = document.createElement('div');

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <h1 class="page-title">Dashboard</h1>
        <span class="page-subtitle">system overview // ${new Date().toLocaleDateString('id-ID', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}</span>
      </div>
      <div class="page-header-right">
        <span class="status-dot online"></span>
        <span class="mono" style="color: var(--accent-lime); font-size: 0.78rem;">SYSTEM ONLINE</span>
      </div>
    </div>

    <!-- Metrics -->
    <div class="metric-grid" id="metric-grid">
      <div class="metric-card cyan">
        <div class="metric-label">Total Patients</div>
        <div class="metric-value" id="metric-patients">0</div>
        <div class="metric-sub">registered in FHIR</div>
      </div>
      <div class="metric-card amber">
        <div class="metric-label">Queue Waiting</div>
        <div class="metric-value" id="metric-waiting">0</div>
        <div class="metric-sub">${queueServing > 0 ? '1 currently serving' : 'none serving'}</div>
      </div>
      <div class="metric-card lime">
        <div class="metric-label">Completed Today</div>
        <div class="metric-value" id="metric-completed">0</div>
        <div class="metric-sub">patients served</div>
      </div>
      <div class="metric-card magenta">
        <div class="metric-label">Avg Wait Time</div>
        <div class="metric-value" id="metric-avgwait">0</div>
        <div class="metric-sub">minutes average</div>
      </div>
    </div>

    <!-- Active Queue & Quick Actions -->
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-md);">
      <div class="card">
        <div class="card-header">
          <span class="card-title">Currently Serving</span>
          ${activeQueue ? '<span class="badge badge-serving">LIVE</span>' : '<span class="badge badge-completed">IDLE</span>'}
        </div>
        ${activeQueue ? `
          <div style="display: flex; align-items: center; gap: var(--space-lg);">
            <div style="font-family: var(--font-mono); font-size: 3rem; font-weight: 700; color: var(--accent-cyan); text-shadow: 0 0 20px rgba(0,240,255,0.3);">
              ${String(activeQueue.number).padStart(2, '0')}
            </div>
            <div>
              <div style="font-size: 1rem; font-weight: 500; margin-bottom: 4px;">${Utils.escapeHtml(activeQueue.patientName)}</div>
              <div class="mono" style="font-size: 0.72rem; color: var(--text-tertiary);">since ${Utils.formatTime(activeQueue.servedAt)}</div>
            </div>
          </div>
        ` : `
          <div class="empty-state" style="padding: var(--space-lg);">
            <span class="empty-state-symbol">---</span>
            <span class="empty-state-text">No patient being served</span>
          </div>
        `}
      </div>

      <div class="card">
        <div class="card-header">
          <span class="card-title">Quick Actions</span>
        </div>
        <div style="display: flex; flex-direction: column; gap: var(--space-sm);">
          <a href="#/patients" class="btn" style="justify-content: flex-start;">
            <span style="color: var(--accent-cyan); font-weight: 600; width: 24px;">[+]</span>
            Register New Patient
          </a>
          <a href="#/queue" class="btn" style="justify-content: flex-start;">
            <span style="color: var(--accent-lime); font-weight: 600; width: 24px;">[>]</span>
            Manage Queue
          </a>
          <button class="btn" style="justify-content: flex-start;" onclick="Router.navigate('patients')">
            <span style="color: var(--accent-amber); font-weight: 600; width: 24px;">[?]</span>
            Search Patients
          </button>
        </div>
      </div>
    </div>

    <!-- Recent Patients -->
    <div class="card" style="margin-top: var(--space-md);">
      <div class="card-header">
        <span class="card-title">Recent Patients</span>
        <a href="#/patients" class="btn btn-ghost btn-sm">view all [->]</a>
      </div>
      <div class="table-container" style="border: none; border-radius: 0;">
        <table class="table" id="recent-patients-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Gender</th>
              <th>Age</th>
              <th>Registered</th>
            </tr>
          </thead>
          <tbody id="recent-patients-body"></tbody>
        </table>
      </div>
    </div>
  `;

  return container;
}

function renderPatientDashboard(auth, state) {
  const myQueue = Store.getMyQueue(auth.patientId);
  const activeQueue = Store.getActiveQueue();
  const waitingCount = Store.getWaitingQueue().length;

  const container = document.createElement('div');

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <h1 class="page-title">Welcome, ${Utils.escapeHtml(auth.name)}</h1>
        <span class="page-subtitle">patient portal // ${new Date().toLocaleDateString('id-ID', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}</span>
      </div>
    </div>

    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-md);">
      <!-- Queue Status -->
      <div class="card">
        <div class="card-header">
          <span class="card-title">Your Queue Status</span>
        </div>
        ${myQueue ? `
          <div class="your-queue-card" style="border: none; padding: var(--space-lg);">
            <div class="label">Your Number</div>
            <div class="your-queue-number">${String(myQueue.number).padStart(2, '0')}</div>
            <div class="your-queue-status">
              ${myQueue.status === 'serving'
                ? '<span class="badge badge-serving">Now Serving You</span>'
                : `<span class="badge badge-waiting">Waiting</span>`
              }
            </div>
            ${myQueue.status === 'waiting' ? `
              <div style="margin-top: var(--space-md); font-family: var(--font-mono); font-size: 0.78rem; color: var(--text-secondary);">
                ${(() => {
                  const waiting = Store.getWaitingQueue();
                  const pos = waiting.findIndex(q => q.patientId === auth.patientId);
                  return pos >= 0 ? `Position: ${pos + 1} of ${waiting.length} waiting` : '';
                })()}
              </div>
            ` : ''}
          </div>
        ` : `
          <div class="empty-state" style="padding: var(--space-xl);">
            <span class="empty-state-symbol">[ ]</span>
            <span class="empty-state-text">You are not in the queue</span>
            <a href="#/queue" class="btn btn-primary" style="margin-top: var(--space-md);">Take Queue Number</a>
          </div>
        `}
      </div>

      <!-- Current Queue Info -->
      <div class="card">
        <div class="card-header">
          <span class="card-title">Queue Information</span>
        </div>
        <div style="display: flex; flex-direction: column; gap: var(--space-lg); padding-top: var(--space-sm);">
          <div>
            <div class="label" style="margin-bottom: var(--space-xs);">Now Serving</div>
            <div style="font-family: var(--font-mono); font-size: 2rem; font-weight: 700; color: var(--accent-cyan);">
              ${activeQueue ? String(activeQueue.number).padStart(2, '0') : '---'}
            </div>
          </div>
          <div>
            <div class="label" style="margin-bottom: var(--space-xs);">Patients Waiting</div>
            <div style="font-family: var(--font-mono); font-size: 2rem; font-weight: 700; color: var(--accent-amber);">
              ${waitingCount}
            </div>
          </div>
          <div>
            <div class="label" style="margin-bottom: var(--space-xs);">Completed Today</div>
            <div style="font-family: var(--font-mono); font-size: 2rem; font-weight: 700; color: var(--accent-lime);">
              ${Store.getCompletedToday().length}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  return container;
}

DashboardPage.onMount = function() {
  // Animate metric counters
  const state = Store.getState();
  const totalPatients = state.patients.length;
  const queueWaiting = state.queue.filter(q => q.status === 'waiting').length;
  const queueCompleted = state.queue.filter(q => q.status === 'completed').length;

  const completedWithTimes = state.queue.filter(q => q.status === 'completed' && q.servedAt && q.takenAt);
  let avgWait = 0;
  if (completedWithTimes.length > 0) {
    const totalWait = completedWithTimes.reduce((sum, q) => {
      return sum + (new Date(q.servedAt) - new Date(q.takenAt));
    }, 0);
    avgWait = Math.round(totalWait / completedWithTimes.length / 60000);
  }

  const metricPatients = document.getElementById('metric-patients');
  const metricWaiting = document.getElementById('metric-waiting');
  const metricCompleted = document.getElementById('metric-completed');
  const metricAvgWait = document.getElementById('metric-avgwait');

  if (metricPatients) Utils.animateCount(metricPatients, totalPatients, 800);
  if (metricWaiting) Utils.animateCount(metricWaiting, queueWaiting, 600);
  if (metricCompleted) Utils.animateCount(metricCompleted, queueCompleted, 700);
  if (metricAvgWait) Utils.animateCount(metricAvgWait, avgWait, 900);

  // Stagger metric cards
  const cards = document.querySelectorAll('.metric-card');
  cards.forEach((card, i) => {
    card.classList.add('stagger-item');
    card.style.animationDelay = `${i * 0.1}s`;
  });

  // Recent patients table
  const tbody = document.getElementById('recent-patients-body');
  if (tbody) {
    const recent = state.patients.slice(-5).reverse();
    tbody.innerHTML = recent.map((p, i) => `
      <tr class="stagger-item" style="animation-delay: ${0.4 + i * 0.08}s">
        <td class="td-mono">${p.id}</td>
        <td>${Utils.escapeHtml(p.name)}</td>
        <td><span class="badge badge-${p.gender}">${p.gender}</span></td>
        <td class="td-mono">${Utils.calculateAge(p.birthDate)}y</td>
        <td class="td-mono">${Utils.formatDate(p.createdAt)}</td>
      </tr>
    `).join('');
  }
};
