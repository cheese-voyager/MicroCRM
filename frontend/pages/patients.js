// ============================================
// MicroCRM - Patients Page (Staff Only)
// ============================================

let patientsState = {
  search: '',
  gender: '',
  page: 1
};

function PatientsPage() {
  const container = document.createElement('div');
  renderPatientsContent(container);
  return container;
}

function renderPatientsContent(container) {
  const result = Store.getPatients(patientsState);

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <h1 class="page-title">Patient Records</h1>
        <span class="page-subtitle">FHIR R4 Patient resource // ${result.total} entries</span>
      </div>
      <div class="page-header-right">
        <button class="btn btn-primary" id="add-patient-btn">[+] new patient</button>
      </div>
    </div>

    <!-- Toolbar -->
    <div class="toolbar">
      <div class="toolbar-left">
        <div class="search-bar" style="flex: 1; max-width: 360px;">
          <input class="input" type="text" id="patient-search"
            placeholder="search name, id, phone..."
            value="${Utils.escapeHtml(patientsState.search)}">
        </div>
      </div>
      <div class="toolbar-right">
        <select class="input" id="patient-filter-gender" style="width: 140px;">
          <option value="">All Gender</option>
          <option value="male" ${patientsState.gender === 'male' ? 'selected' : ''}>Male</option>
          <option value="female" ${patientsState.gender === 'female' ? 'selected' : ''}>Female</option>
        </select>
      </div>
    </div>

    <!-- Table -->
    ${result.data.length > 0 ? `
      <div class="table-container">
        <table class="table" id="patients-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Patient Name</th>
              <th>Gender</th>
              <th>Birth Date</th>
              <th>Age</th>
              <th>Phone</th>
              <th>Registered</th>
              <th style="text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody id="patients-tbody">
            ${result.data.map((p, i) => `
              <tr class="stagger-item" style="animation-delay: ${i * 0.05}s">
                <td class="td-mono">${p.id}</td>
                <td style="font-weight: 500;">${Utils.escapeHtml(p.name)}</td>
                <td><span class="badge badge-${p.gender}">${p.gender}</span></td>
                <td class="td-mono">${Utils.formatDate(p.birthDate)}</td>
                <td class="td-mono">${Utils.calculateAge(p.birthDate)}y</td>
                <td class="td-mono">${p.phone}</td>
                <td class="td-mono">${Utils.formatDate(p.createdAt)}</td>
                <td>
                  <div class="td-actions">
                    <button class="btn btn-ghost btn-sm edit-patient-btn" data-id="${p.id}">[edit]</button>
                    <button class="btn btn-danger btn-sm delete-patient-btn" data-id="${p.id}" data-name="${Utils.escapeHtml(p.name)}">[del]</button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      ${result.totalPages > 1 ? `
        <div class="pagination" id="patients-pagination">
          <button class="btn btn-sm ${result.page <= 1 ? 'btn-ghost' : ''}" data-page="${result.page - 1}" ${result.page <= 1 ? 'disabled' : ''}>[<]</button>
          ${Array.from({ length: result.totalPages }, (_, i) => i + 1).map(p => `
            <button class="btn btn-sm ${p === result.page ? 'active' : ''}" data-page="${p}">${String(p).padStart(2, '0')}</button>
          `).join('')}
          <button class="btn btn-sm ${result.page >= result.totalPages ? 'btn-ghost' : ''}" data-page="${result.page + 1}" ${result.page >= result.totalPages ? 'disabled' : ''}>[>]</button>
        </div>
      ` : ''}
    ` : `
      <div class="empty-state">
        <span class="empty-state-symbol">{ }</span>
        <span class="empty-state-text">No patients found matching your criteria</span>
      </div>
    `}
  `;
}

PatientsPage.onMount = function() {
  const container = document.getElementById('page-content');
  if (!container) return;

  // Search
  const searchInput = document.getElementById('patient-search');
  if (searchInput) {
    searchInput.addEventListener('input', Utils.debounce((e) => {
      patientsState.search = e.target.value;
      patientsState.page = 1;
      refreshPatients();
    }, 300));
    searchInput.focus();
  }

  // Gender filter
  const genderSelect = document.getElementById('patient-filter-gender');
  if (genderSelect) {
    genderSelect.addEventListener('change', (e) => {
      patientsState.gender = e.target.value;
      patientsState.page = 1;
      refreshPatients();
    });
  }

  // Pagination
  bindPagination();

  // Add patient
  bindAddPatient();

  // Edit/Delete
  bindPatientActions();
};

function refreshPatients() {
  const container = document.getElementById('page-content');
  if (!container) return;
  renderPatientsContent(container.firstElementChild || container);
  bindPagination();
  bindAddPatient();
  bindPatientActions();

  // Re-focus search
  const searchInput = document.getElementById('patient-search');
  if (searchInput) {
    searchInput.focus();
    searchInput.setSelectionRange(searchInput.value.length, searchInput.value.length);
    // Re-bind search
    searchInput.addEventListener('input', Utils.debounce((e) => {
      patientsState.search = e.target.value;
      patientsState.page = 1;
      refreshPatients();
    }, 300));
  }

  // Re-bind gender filter
  const genderSelect = document.getElementById('patient-filter-gender');
  if (genderSelect) {
    genderSelect.addEventListener('change', (e) => {
      patientsState.gender = e.target.value;
      patientsState.page = 1;
      refreshPatients();
    });
  }
}

function bindPagination() {
  const pagination = document.getElementById('patients-pagination');
  if (!pagination) return;
  pagination.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const page = parseInt(btn.dataset.page);
      if (!isNaN(page) && page >= 1) {
        patientsState.page = page;
        refreshPatients();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  });
}

function bindAddPatient() {
  const addBtn = document.getElementById('add-patient-btn');
  if (addBtn) {
    addBtn.addEventListener('click', () => showPatientForm());
  }
}

function bindPatientActions() {
  // Edit
  document.querySelectorAll('.edit-patient-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const patient = Store.getPatientById(btn.dataset.id);
      if (patient) showPatientForm(patient);
    });
  });

  // Delete
  document.querySelectorAll('.delete-patient-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      showDeleteConfirm(btn.dataset.id, btn.dataset.name);
    });
  });
}

function showPatientForm(patient = null) {
  const isEdit = !!patient;

  const formHtml = `
    <div class="form-grid">
      <div class="input-group full-width">
        <label class="input-label" for="pf-name">full name</label>
        <input class="input" type="text" id="pf-name" placeholder="Patient full name"
          value="${patient ? Utils.escapeHtml(patient.name) : ''}" required>
      </div>
      <div class="input-group">
        <label class="input-label" for="pf-gender">gender</label>
        <select class="input" id="pf-gender" required>
          <option value="">Select gender</option>
          <option value="male" ${patient && patient.gender === 'male' ? 'selected' : ''}>Male</option>
          <option value="female" ${patient && patient.gender === 'female' ? 'selected' : ''}>Female</option>
        </select>
      </div>
      <div class="input-group">
        <label class="input-label" for="pf-birthdate">birth date</label>
        <input class="input" type="date" id="pf-birthdate"
          value="${patient ? patient.birthDate : ''}" required>
      </div>
      <div class="input-group full-width">
        <label class="input-label" for="pf-phone">phone number</label>
        <input class="input" type="tel" id="pf-phone" placeholder="08xxxxxxxxxx"
          value="${patient ? patient.phone : ''}">
      </div>
      <div class="input-group full-width">
        <label class="input-label" for="pf-address">address</label>
        <textarea class="input" id="pf-address" placeholder="Full address" rows="2">${patient ? Utils.escapeHtml(patient.address) : ''}</textarea>
      </div>
    </div>
    <div id="pf-error" style="display:none; font-family: var(--font-mono); font-size: 0.78rem; color: var(--accent-red);"></div>
  `;

  Modal.show(formHtml, {
    title: isEdit ? `Edit Patient // ${patient.id}` : 'Register New Patient'
  });

  Modal.addFooter([
    { text: 'cancel', className: 'btn btn-ghost', onClick: () => Modal.close() },
    {
      text: isEdit ? 'save changes' : 'register patient',
      className: 'btn btn-primary',
      id: 'pf-submit',
      onClick: () => {
        const name = document.getElementById('pf-name').value.trim();
        const gender = document.getElementById('pf-gender').value;
        const birthDate = document.getElementById('pf-birthdate').value;
        const phone = document.getElementById('pf-phone').value.trim();
        const address = document.getElementById('pf-address').value.trim();
        const errorDiv = document.getElementById('pf-error');

        if (!name || !gender || !birthDate) {
          errorDiv.textContent = '[err] name, gender, and birth date are required';
          errorDiv.style.display = 'block';
          return;
        }

        if (isEdit) {
          Store.updatePatient(patient.id, { name, gender, birthDate, phone, address });
          Toast.show(`Patient ${patient.id} updated`, 'success');
        } else {
          const newPatient = Store.createPatient({ name, gender, birthDate, phone, address });
          Toast.show(`Patient ${newPatient.id} registered`, 'success');
        }

        Modal.close();
        refreshPatients();
      }
    }
  ]);
}

function showDeleteConfirm(id, name) {
  const content = `
    <div class="confirm-text">
      <p>You are about to delete patient record:</p>
      <p style="margin: var(--space-md) 0; padding: var(--space-md); background: var(--bg-void); border-radius: var(--radius-sm); border: 1px solid var(--border-dim);">
        <span class="mono" style="color: var(--text-secondary);">${id}</span><br>
        <strong style="color: var(--accent-magenta);">${Utils.escapeHtml(name)}</strong>
      </p>
      <p>This action cannot be undone. Type <strong>DELETE</strong> to confirm.</p>
      <div class="input-group" style="margin-top: var(--space-md);">
        <input class="input" type="text" id="delete-confirm-input" placeholder='Type "DELETE"' autocomplete="off">
      </div>
    </div>
  `;

  Modal.show(content, { title: 'Confirm Deletion' });

  Modal.addFooter([
    { text: 'cancel', className: 'btn btn-ghost', onClick: () => Modal.close() },
    {
      text: 'delete patient',
      className: 'btn btn-danger',
      id: 'delete-confirm-btn',
      onClick: () => {
        const input = document.getElementById('delete-confirm-input');
        if (input && input.value === 'DELETE') {
          Store.deletePatient(id);
          Toast.show(`Patient ${id} deleted`, 'info');
          Modal.close();
          refreshPatients();
        } else {
          input.style.borderColor = 'var(--accent-red)';
          input.style.boxShadow = '0 0 0 3px var(--accent-red-dim)';
        }
      }
    }
  ]);
}
