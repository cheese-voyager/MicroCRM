// ============================================
// MicroCRM - Login Page
// ============================================

function LoginPage() {
  const container = document.createElement('div');
  container.className = 'login-page';

  container.innerHTML = `
    <div class="login-container">
      <div class="login-header">
        <div class="login-symbol">{+}</div>
        <div class="login-title">MICROCRM</div>
        <div class="login-desc">healthcare management system // fhir r4</div>
      </div>

      <div class="login-card">
        <form class="login-form" id="login-form">
          <div class="input-group">
            <label class="input-label" for="login-username">username / email</label>
            <input class="input" type="text" id="login-username"
              placeholder="enter username or email" autocomplete="username" required>
          </div>
          <div class="input-group">
            <label class="input-label" for="login-password">password</label>
            <input class="input" type="password" id="login-password"
              placeholder="enter password" autocomplete="current-password" required>
          </div>
          
          <div style="display: flex; align-items: center; gap: 8px;">
            <input type="checkbox" id="login-remember" style="accent-color: var(--accent-cyan);">
            <label for="login-remember" style="font-family: var(--font-mono); font-size: 0.75rem; color: var(--text-secondary);">Ingat Saya</label>
          </div>

          <div id="login-error" style="display:none; font-family: var(--font-mono); font-size: 0.78rem; color: var(--accent-red); padding: 0.5rem 0;"></div>
          <button class="btn btn-primary" type="submit" id="login-submit">
            initialize session _
          </button>
        </form>
      </div>

      <div style="text-align: center; margin-top: var(--space-md); font-family: var(--font-mono); font-size: 0.75rem;">
        <span style="color: var(--text-secondary);">New user?</span> <a href="#/register">[create account]</a>
      </div>

      <div class="login-boot" id="login-boot">
        <div class="boot-line" style="animation-delay: 0.2s">[sys] HELIX kernel loaded <span class="boot-ok">[OK]</span></div>
        <div class="boot-line" style="animation-delay: 0.5s">[net] FHIR R4 endpoint connected <span class="boot-ok">[OK]</span></div>
        <div class="boot-line" style="animation-delay: 0.8s">[k8s] cluster node status: 2/2 ready <span class="boot-ok">[OK]</span></div>
        <div class="boot-line" style="animation-delay: 1.1s">[auth] awaiting credentials<span class="boot-cursor"></span></div>
      </div>

      <div style="text-align: center; margin-top: var(--space-xl); font-family: var(--font-mono); font-size: 0.68rem; color: var(--text-tertiary);">
        demo // staff:staff123 | patient:patient123
      </div>
    </div>
  `;

  return container;
}

LoginPage.onMount = function() {
  const form = document.getElementById('login-form');
  const errorDiv = document.getElementById('login-error');
  const submitBtn = document.getElementById('login-submit');

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;

    if (!username || !password) {
      errorDiv.textContent = '[err] all fields required';
      errorDiv.style.display = 'block';
      return;
    }

    const remember = document.getElementById('login-remember').checked;

    // Loading state
    submitBtn.disabled = true;
    submitBtn.textContent = 'authenticating...';
    errorDiv.style.display = 'none';

    // Simulate network delay
    setTimeout(() => {
      const result = Store.login(username, password, remember);
      if (result.success) {
        Toast.show('Session initialized', 'success');
      } else {
        errorDiv.textContent = '[err] invalid credentials';
        errorDiv.style.display = 'block';
        submitBtn.disabled = false;
        submitBtn.textContent = 'initialize session _';
      }
    }, 800);
  });
};
