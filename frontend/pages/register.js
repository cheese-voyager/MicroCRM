// ============================================
// MicroCRM - Register Page
// ============================================

function RegisterPage() {
  const container = document.createElement('div');
  container.className = 'login-page';

  container.innerHTML = `
    <div class="login-container" style="max-width: 500px;">
      <div class="login-header" style="margin-bottom: var(--space-lg);">
        <div class="login-title">REGISTER ACCOUNT</div>
        <div class="login-desc">create new access credentials</div>
      </div>

      <div class="login-card">
        <form class="login-form" id="register-form">
          <div class="input-group">
            <label class="input-label" for="reg-username">Username</label>
            <input class="input" type="text" id="reg-username" required>
          </div>
          <div class="input-group">
            <label class="input-label" for="reg-email">Email</label>
            <input class="input" type="email" id="reg-email" required>
          </div>
          <div class="input-group">
            <label class="input-label" for="reg-phone">Phone Number</label>
            <input class="input" type="tel" id="reg-phone" required>
          </div>
          
          <div class="input-group">
            <label class="input-label" for="reg-secret">Secret Key (For Staff Only)</label>
            <input class="input" type="text" id="reg-secret" placeholder="Leave blank for patient">
          </div>

          <div class="form-grid" style="gap: var(--space-sm);">
            <div class="input-group">
              <label class="input-label" for="reg-password">Password</label>
              <div style="position: relative;">
                <input class="input" type="password" id="reg-password" required>
                <button type="button" id="toggle-pw" class="btn btn-ghost btn-sm" style="position: absolute; right: 0; top: 0; height: 100%; border: none;">[show]</button>
              </div>
            </div>
            <div class="input-group">
              <label class="input-label" for="reg-confirm">Confirm Password</label>
              <div style="position: relative;">
                <input class="input" type="password" id="reg-confirm" required>
                <button type="button" id="toggle-confirm" class="btn btn-ghost btn-sm" style="position: absolute; right: 0; top: 0; height: 100%; border: none;">[show]</button>
              </div>
            </div>
          </div>

          <div id="reg-error" style="display:none; font-family: var(--font-mono); font-size: 0.78rem; color: var(--accent-red); padding: 0.5rem 0;"></div>
          
          <button class="btn btn-primary" type="submit" id="reg-submit" style="width: 100%; margin-top: var(--space-md);">
            create account _
          </button>
        </form>
      </div>

      <div style="text-align: center; margin-top: var(--space-xl); font-family: var(--font-mono); font-size: 0.75rem;">
        <a href="#/login" style="color: var(--text-secondary);">[<-] back to login</a>
      </div>
    </div>
  `;

  return container;
}

RegisterPage.onMount = function() {
  const form = document.getElementById('register-form');
  const errorDiv = document.getElementById('reg-error');
  const submitBtn = document.getElementById('reg-submit');

  // Toggle Password
  const togglePw = document.getElementById('toggle-pw');
  const inputPw = document.getElementById('reg-password');
  togglePw.addEventListener('click', () => {
    if (inputPw.type === 'password') {
      inputPw.type = 'text';
      togglePw.textContent = '[hide]';
    } else {
      inputPw.type = 'password';
      togglePw.textContent = '[show]';
    }
  });

  const toggleConfirm = document.getElementById('toggle-confirm');
  const inputConfirm = document.getElementById('reg-confirm');
  toggleConfirm.addEventListener('click', () => {
    if (inputConfirm.type === 'password') {
      inputConfirm.type = 'text';
      toggleConfirm.textContent = '[hide]';
    } else {
      inputConfirm.type = 'password';
      toggleConfirm.textContent = '[show]';
    }
  });

  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('reg-username').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const phone = document.getElementById('reg-phone').value.trim();
    const secretKey = document.getElementById('reg-secret').value;
    const password = inputPw.value;
    const confirm = inputConfirm.value;

    if (password !== confirm) {
      errorDiv.textContent = '[err] passwords do not match';
      errorDiv.style.display = 'block';
      return;
    }

    // Validate secret key if filled
    if (secretKey && secretKey !== "4 Sehat, 5 Jingjing Sempurna") {
      errorDiv.textContent = '[err] invalid secret key';
      errorDiv.style.display = 'block';
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'processing...';
    errorDiv.style.display = 'none';

    setTimeout(() => {
      const result = Store.register({ username, email, phone, secretKey, password });
      if (result.success) {
        Toast.show('Account created successfully', 'success');
        Router.navigate('login');
      } else {
        errorDiv.textContent = '[err] ' + result.error;
        errorDiv.style.display = 'block';
        submitBtn.disabled = false;
        submitBtn.textContent = 'create account _';
      }
    }, 800);
  });
};
