import { auth } from './auth.js';
import { bonus } from './bonus.js';
import { bindFormValidation, getFieldError, setFieldState, escapeHtml } from './utils.js';

const AUTH_MESSAGES = {
  nameRequired: 'Укажите имя или название проекта',
  nameMin: 'Минимум 2 символа',
  emailRequired: 'Укажите email',
  emailInvalid: 'Введите корректный email',
};

const AUTH_REDIRECT_KEY = 'lvr_auth_redirect';

let onAuthChange = () => {};

function validateField(field) {
  const input = field.querySelector('.field__input');
  if (!input) return true;

  const message = getFieldError(input, AUTH_MESSAGES);
  setFieldState(field, input, message);
  return !message;
}

export function renderAuthShell() {
  const shell = document.querySelector('[data-auth-shell]');
  if (!shell) return;

  const user = auth.getCurrentUser();

  if (!user) {
    shell.innerHTML = '<button class="btn btn--ghost btn--sm" type="button" data-auth-open>Войти</button>';
    shell.querySelector('[data-auth-open]')?.addEventListener('click', () => openAuthModal('login'));
    return;
  }

  shell.innerHTML = `
    <span class="user-chip">
      <span class="user-chip__name">${escapeHtml(user.name)}</span>
      <span class="user-chip__points">${user.points} б.</span>
    </span>
    <button class="btn btn--ghost btn--sm" type="button" data-auth-logout>Выйти</button>
  `;

  shell.querySelector('[data-auth-logout]')?.addEventListener('click', () => {
    auth.logout();
    onAuthChange();
    if (window.location.pathname.endsWith('cabinet.html')) {
      window.location.href = 'index.html';
    }
  });
}

export function openAuthModal(tab = 'login') {
  const modal = document.querySelector('#auth-modal');
  if (!modal) return;

  setAuthTab(tab);
  modal.showModal();
}

export function requestCabinetAccess(tab = 'register') {
  sessionStorage.setItem(AUTH_REDIRECT_KEY, 'cabinet.html');
  openAuthModal(tab);
}

export function closeAuthModal() {
  document.querySelector('#auth-modal')?.close();
}

function setAuthTab(tab) {
  document.querySelectorAll('[data-auth-tab]').forEach((button) => {
    const isActive = button.dataset.authTab === tab;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-selected', String(isActive));
  });

  document.querySelectorAll('[data-auth-panel]').forEach((panel) => {
    panel.hidden = panel.dataset.authPanel !== tab;
  });

  const statusEl = document.querySelector('#auth-status');
  if (statusEl) {
    statusEl.hidden = true;
    statusEl.textContent = '';
    statusEl.classList.remove('is-error');
  }
}

export function initAuth() {
  const modal = document.querySelector('#auth-modal');
  if (!modal) return;

  document.querySelectorAll('[data-auth-open]').forEach((button) => {
    button.addEventListener('click', () => openAuthModal(button.dataset.authTab || 'login'));
  });

  document.querySelectorAll('[data-auth-close]').forEach((button) => {
    button.addEventListener('click', closeAuthModal);
  });

  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeAuthModal();
  });

  document.querySelectorAll('[data-auth-tab]').forEach((button) => {
    button.addEventListener('click', () => setAuthTab(button.dataset.authTab));
  });

  const params = new URLSearchParams(window.location.search);
  if (params.get('login') === 'required') {
    sessionStorage.setItem(AUTH_REDIRECT_KEY, 'cabinet.html');
    openAuthModal('login');
    window.history.replaceState({}, '', window.location.pathname);
  }

  const statusEl = document.querySelector('#auth-status');

  const setStatus = (message, isError = false) => {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.hidden = !message;
    statusEl.classList.toggle('is-error', isError);
  };

  const afterAuth = (isRegister = false) => {
    closeAuthModal();
    onAuthChange();

    const redirect = sessionStorage.getItem(AUTH_REDIRECT_KEY);
    if (isRegister || redirect) {
      sessionStorage.removeItem(AUTH_REDIRECT_KEY);
      window.location.href = redirect || 'cabinet.html';
    }
  };

  const loginForm = document.querySelector('#login-form');
  if (loginForm) {
    const fields = bindFormValidation(loginForm, validateField);

    loginForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      setStatus('');

      if (!fields.every(validateField)) return;

      const formData = new FormData(loginForm);

      try {
        await auth.login({
          email: formData.get('email'),
          password: formData.get('password'),
        });
        afterAuth(false);
      } catch (error) {
        setStatus(error.message, true);
      }
    });
  }

  const registerForm = document.querySelector('#register-form');
  if (registerForm) {
    const fields = bindFormValidation(registerForm, validateField);

    registerForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      setStatus('');

      if (!fields.every(validateField)) return;

      const formData = new FormData(registerForm);

      try {
        let user = await auth.register({
          name: formData.get('name'),
          email: formData.get('email'),
          password: formData.get('password'),
        });
        bonus.grantWelcome(user);
        registerForm.reset();
        afterAuth(true);
      } catch (error) {
        setStatus(error.message, true);
      }
    });
  }

  onAuthChange = () => renderAuthShell();
  onAuthChange();
}

export function requireAuth() {
  if (!auth.isAuthenticated()) {
    window.location.href = 'index.html?login=required';
    return false;
  }
  return true;
}
