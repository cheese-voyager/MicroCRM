// ============================================
// MicroCRM - Queue Page
// ============================================

function QueuePage() {
  const state = Store.getState();
  const auth = state.auth;
  const isStaff = auth.role === 'staff';

  if (isStaff) {
    return renderStaffQueue();
  } else {
    return renderPatientQueue(auth);
  }
}

function renderStaffQueue() {
  const activeQueue = Store.getActiveQueue();
  const waitingQueue = Store.getWaitingQueue();
  const completedQueue = Store.getCompletedToday();
  const allQueue = Store.getQueue();

  const container = document.createElement('div');

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <h1 class="page-title">Queue Management</h1>
        <span class="page-subtitle">real-time queue control // ${allQueue.length} total entries today</span>
      </div>
      <div class="page-header-right">
        <span class="status-dot online"></span>
        <span class="mono" style="color: var(--accent-lime); font-size: 0.75rem;">QUEUE ACTIVE</span>
      </div>
    </div>

    <div class="queue-layout">
      <!-- Left: Current Display -->
      <div>
        <div class="queue-display" id="queue-display">
          <div class="queue-now-label">Now Serving</div>
          ${activeQueue ? `
            <div class="queue-now-number" id="queue-now-number">${String(activeQueue.number).padStart(2, '0')}</div>
            <div class="queue-now-name">${Utils.escapeHtml(activeQueue.patientName)}</div>
            <div class="queue-now-meta">
              ${activeQueue.patientId} // serving since ${Utils.formatTime(activeQueue.servedAt)}
            </div>
          ` : `
            <div class="queue-now-number" id="queue-now-number" style="color: var(--text-tertiary); text-shadow: none;">--</div>
            <div class="queue-now-name" style="color: var(--text-secondary);">No patient being served</div>
            <div class="queue-now-meta">waiting for next call</div>
          `}

          <div class="queue-controls">
            <button class="btn btn-primary btn-lg" id="queue-call-next">[>] call next</button>
            <button class="btn btn-success btn-lg" id="queue-finish-actions" ${!activeQueue ? 'disabled style="opacity:0.4"' : ''}>[v] action</button>
          </div>
        </div>

        <!-- Queue Stats -->
        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: var(--space-sm); margin-top: var(--space-md);">
          <div class="card" style="text-align: center; padding: var(--space-md);">
            <div class="label" style="margin-bottom: 4px;">Waiting</div>
            <div class="mono" style="font-size: 1.5rem; font-weight: 700; color: var(--accent-amber);">${waitingQueue.length}</div>
          </div>
          <div class="card" style="text-align: center; padding: var(--space-md);">
            <div class="label" style="margin-bottom: 4px;">Serving</div>
            <div class="mono" style="font-size: 1.5rem; font-weight: 700; color: var(--accent-cyan);">${activeQueue ? '1' : '0'}</div>
          </div>
          <div class="card" style="text-align: center; padding: var(--space-md);">
            <div class="label" style="margin-bottom: 4px;">Done</div>
            <div class="mono" style="font-size: 1.5rem; font-weight: 700; color: var(--accent-lime);">${completedQueue.length}</div>
          </div>
        </div>
      </div>

      <!-- Right: Queue List -->
      <div class="queue-list-container">
        <div class="card-header" style="padding: 0 0 var(--space-sm) 0;">
          <span class="card-title">Queue List</span>
          <span class="label">${allQueue.length} entries</span>
        </div>

        ${allQueue.length > 0 ? allQueue.map((q, i) => `
          <div class="queue-item ${q.status === 'serving' ? 'active' : ''} stagger-item" style="animation-delay: ${i * 0.06}s">
            <div class="queue-item-number"
              style="${q.status === 'completed' || q.status === 'pharmacy' ? 'color: var(--text-tertiary); text-decoration: line-through;' : q.status === 'waiting' ? 'color: var(--accent-amber);' : ''}">
              ${String(q.number).padStart(2, '0')}
            </div>
            <div class="queue-item-info">
              <div class="queue-item-name" style="${q.status === 'completed' || q.status === 'pharmacy' ? 'color: var(--text-secondary);' : ''}">${Utils.escapeHtml(q.patientName)}</div>
              <div class="queue-item-time">
                taken ${Utils.formatTime(q.takenAt)}
                ${q.servedAt ? ' // served ' + Utils.formatTime(q.servedAt) : ''}
                ${q.completedAt ? ' // done ' + Utils.formatTime(q.completedAt) : ''}
                ${q.pharmacyCounter ? ' // pharmacy ' + q.pharmacyCounter : ''}
              </div>
            </div>
            <span class="badge badge-${q.status}">${q.status}</span>
          </div>
        `).join('') : `
          <div class="empty-state">
            <span class="empty-state-symbol">[ ]</span>
            <span class="empty-state-text">No queue entries today</span>
          </div>
        `}
      </div>
    </div>
  `;

  return container;
}

function renderPatientQueue(auth) {
  const myQueue = Store.getMyQueue(auth.patientId);
  const activeQueue = Store.getActiveQueue();
  const waitingQueue = Store.getWaitingQueue();

  const container = document.createElement('div');

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <h1 class="page-title">Queue</h1>
        <span class="page-subtitle">take a number and wait for your turn</span>
      </div>
    </div>

    <div class="queue-layout">
      <!-- Left: Your Queue -->
      <div>
        ${myQueue ? `
          <div class="queue-display">
            <div class="queue-now-label">Your Queue Number</div>
            <div class="queue-now-number" style="color: var(--accent-lime); text-shadow: 0 0 40px rgba(0,255,136,0.4), 0 0 80px rgba(0,255,136,0.15);">
              ${String(myQueue.number).padStart(2, '0')}
            </div>
            <div style="margin: var(--space-md) 0;">
              ${myQueue.status === 'serving'
                ? '<span class="badge badge-serving" style="font-size: 0.82rem; padding: 6px 16px;">NOW SERVING YOU</span>'
                : '<span class="badge badge-waiting" style="font-size: 0.82rem; padding: 6px 16px;">WAITING</span>'
              }
            </div>
            ${myQueue.status === 'waiting' ? `
              <div class="queue-now-meta">
                ${(() => {
                  const pos = waitingQueue.findIndex(q => q.patientId === auth.patientId);
                  return pos >= 0 ? `Position ${pos + 1} of ${waitingQueue.length} in waiting list` : '';
                })()}
              </div>
            ` : ''}
          </div>
        ` : `
          <div class="queue-display">
            <div class="queue-now-label" style="margin-bottom: var(--space-xs);">Take a Queue Number</div>
            <div class="queue-now-meta" style="margin-bottom: var(--space-md);">Please provide your data</div>
            
            <form id="take-queue-form" style="width: 100%; max-width: 300px; text-align: left; display: flex; flex-direction: column; gap: var(--space-sm);">
              <div class="input-group">
                <label class="input-label" for="q-nik">NIK (16 Digit)</label>
                <input class="input" type="text" id="q-nik" required minlength="16" maxlength="16" placeholder="Masukkan 16 digit NIK">
              </div>
              <div class="input-group">
                <label class="input-label" for="q-complaint">Keluhan</label>
                <textarea class="input" id="q-complaint" required placeholder="Keluhan singkat anda..."></textarea>
              </div>
              <div id="q-error" style="display:none; font-family: var(--font-mono); font-size: 0.75rem; color: var(--accent-red);"></div>
              <button class="btn btn-primary take-queue-btn" type="submit" id="take-queue-btn">
                [+] Take Queue Number
              </button>
            </form>
          </div>
        `}

        <!-- Info -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-sm); margin-top: var(--space-md);">
          <div class="card" style="text-align: center; padding: var(--space-md);">
            <div class="label" style="margin-bottom: 4px;">Now Serving</div>
            <div class="mono" style="font-size: 1.8rem; font-weight: 700; color: var(--accent-cyan);">
              ${activeQueue ? String(activeQueue.number).padStart(2, '0') : '--'}
            </div>
          </div>
          <div class="card" style="text-align: center; padding: var(--space-md);">
            <div class="label" style="margin-bottom: 4px;">Waiting</div>
            <div class="mono" style="font-size: 1.8rem; font-weight: 700; color: var(--accent-amber);">
              ${waitingQueue.length}
            </div>
          </div>
        </div>
      </div>

      <!-- Right: Queue Status -->
      <div class="queue-list-container">
        <div class="card-header" style="padding: 0 0 var(--space-sm) 0;">
          <span class="card-title">Queue Status</span>
        </div>

        ${waitingQueue.length > 0 || activeQueue ? `
          ${activeQueue ? `
            <div class="queue-item active">
              <div class="queue-item-number">${String(activeQueue.number).padStart(2, '0')}</div>
              <div class="queue-item-info">
                <div class="queue-item-name">${Utils.escapeHtml(activeQueue.patientName)}</div>
                <div class="queue-item-time">serving since ${Utils.formatTime(activeQueue.servedAt)}</div>
              </div>
              <span class="badge badge-serving">serving</span>
            </div>
          ` : ''}
          ${waitingQueue.map((q, i) => `
            <div class="queue-item stagger-item" style="animation-delay: ${i * 0.06}s">
              <div class="queue-item-number" style="color: var(--accent-amber);">${String(q.number).padStart(2, '0')}</div>
              <div class="queue-item-info">
                <div class="queue-item-name">${Utils.escapeHtml(q.patientName)}</div>
                <div class="queue-item-time">taken ${Utils.formatTime(q.takenAt)}</div>
              </div>
              <span class="badge badge-waiting">waiting</span>
            </div>
          `).join('')}
        ` : `
          <div class="empty-state">
            <span class="empty-state-symbol">[ ]</span>
            <span class="empty-state-text">Queue is empty</span>
          </div>
        `}
      </div>
    </div>
  `;

  return container;
}

QueuePage.onMount = function() {
  const auth = Store.getState().auth;

  if (auth.role === 'staff') {
    // Call Next
    const callNextBtn = document.getElementById('queue-call-next');
    if (callNextBtn) {
      callNextBtn.addEventListener('click', () => {
        const result = Store.callNext();
        if (!result.success && result.error.includes('Selesaikan atau pindahkan')) {
          showStaffActionModal('Terdapat pasien yang sedang dilayani. Apakah Anda yakin melewati pasien ini?', true);
        } else if (result.success) {
          Toast.show(`Now serving #${String(result.serving.number).padStart(2, '0')} - ${result.serving.patientName}`, 'success');
          refreshQueueUI();
        } else {
          Toast.show(result.error, 'warning');
        }
      });
    }

    // Action (Finish / Pharmacy)
    const actionBtn = document.getElementById('queue-finish-actions');
    if (actionBtn) {
      actionBtn.addEventListener('click', () => {
        showStaffActionModal('Pilih tindakan penyelesaian layanan pasien saat ini:');
      });
    }

    function showStaffActionModal(message, isWarning = false) {
      const content = `
        <div class="confirm-text">
          <p>${message}</p>
          <div style="margin-top: var(--space-md); padding: var(--space-md); background: var(--bg-void); border-radius: var(--radius-sm); border: 1px solid var(--border-dim);">
            <div class="input-group">
              <label class="input-label" for="pharmacy-counter">Pilih Konter Obat (Opsional jika Selesai)</label>
              <select class="input" id="pharmacy-counter">
                <option value="1">Konter Obat 1</option>
                <option value="2">Konter Obat 2</option>
                <option value="3">Konter Obat 3</option>
              </select>
            </div>
          </div>
        </div>
      `;

      Modal.show(content, { title: isWarning ? 'Peringatan: Pasien Aktif' : 'Aksi Selesai' });

      Modal.addFooter([
        { text: 'cek kembali', className: 'btn btn-ghost', onClick: () => Modal.close() },
        {
          text: 'selesai (tanpa obat)',
          className: 'btn btn-success',
          onClick: () => {
            const res = Store.completeCurrentQueue();
            if (res.success) {
              Toast.show('Patient service completed', 'info');
              Modal.close();
              refreshQueueUI();
            } else { Toast.show(res.error, 'error'); }
          }
        },
        {
          text: 'masukkan ke konter obat',
          className: 'btn btn-primary',
          onClick: () => {
            const counter = document.getElementById('pharmacy-counter').value;
            const res = Store.transferToPharmacy(counter);
            if (res.success) {
              Toast.show(`Pasien dipindahkan ke Konter Obat ${counter}`, 'info');
              Modal.close();
              refreshQueueUI();
            } else { Toast.show(res.error, 'error'); }
          }
        }
      ]);
    }

    function refreshQueueUI() {
      const content = document.getElementById('page-content');
      if (content) {
        content.innerHTML = '';
        content.appendChild(renderStaffQueue());
        QueuePage.onMount();
      }
    }
  } else {
    // Take Queue
    const takeForm = document.getElementById('take-queue-form');
    if (takeForm) {
      takeForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nik = document.getElementById('q-nik').value.trim();
        const complaint = document.getElementById('q-complaint').value.trim();
        const errorDiv = document.getElementById('q-error');

        const result = Store.takeQueue(auth.patientId, auth.name, nik, complaint);
        if (result.success) {
          Toast.show(`Queue number ${String(result.queue.number).padStart(2, '0')} assigned`, 'success');
          const content = document.getElementById('page-content');
          if (content) {
            content.innerHTML = '';
            content.appendChild(renderPatientQueue(auth));
            QueuePage.onMount();
          }
        } else {
          errorDiv.textContent = '[err] ' + result.error;
          errorDiv.style.display = 'block';
        }
      });
    }
  }
};
