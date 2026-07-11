import { auth } from './auth.js';
import { bonus } from './bonus.js';
import { initMaps } from './maps.js';
import { CONFIG } from './config.js';
import { initAuth } from './auth-ui.js';
import { initNavigation } from './navigation.js';
import { bindFormValidation, getFieldError, setFieldState } from './utils.js';

const SELECTORS = {
  form: '#contact-form',
  submit: '[data-submit]',
  status: '#form-status',
  reveal: '.reveal',
  officeAddress: '[data-office-address]',
  mapsRoute: '[data-maps-route]',
};

const MESSAGES = {
  nameRequired: 'Укажите имя или название проекта',
  nameMin: 'Минимум 2 символа',
  emailRequired: 'Укажите email',
  emailInvalid: 'Введите корректный email',
  messageRequired: 'Напишите сообщение',
  messageMin: 'Минимум 10 символов',
  success: 'Спасибо! Мы получили вашу заявку и скоро ответим.',
  successBonus: 'Спасибо! Заявка отправлена. +50 бонусных баллов начислено в личном кабинете.',
  error: 'Не удалось отправить заявку. Попробуйте позже или напишите на hello@satelvr.com',
};

function initReveal() {
  const elements = document.querySelectorAll(SELECTORS.reveal);
  if (!elements.length) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  elements.forEach((el) => observer.observe(el));
}

function validateField(field) {
  const input = field.querySelector('.field__input');
  if (!input) return true;

  const message = getFieldError(input, MESSAGES);
  setFieldState(field, input, message);
  return !message;
}

function initContactForm() {
  const form = document.querySelector(SELECTORS.form);
  const submitBtn = form?.querySelector(SELECTORS.submit);
  const statusEl = document.querySelector(SELECTORS.status);

  if (!form || !submitBtn || !statusEl) return;

  const fields = bindFormValidation(form, validateField);

  const setStatus = (message, isError = false) => {
    statusEl.textContent = message;
    statusEl.hidden = !message;
    statusEl.classList.toggle('is-error', isError);
  };

  const setLoading = (loading) => {
    submitBtn.disabled = loading;
    submitBtn.classList.toggle('is-loading', loading);
    submitBtn.querySelector('.btn__spinner')?.toggleAttribute('hidden', !loading);
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    setStatus('');

    const isValid = fields.every(validateField);
    if (!isValid) {
      fields.find((field) => field.classList.contains('is-invalid'))
        ?.querySelector('.field__input')
        ?.focus();
      return;
    }

    setLoading(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 800));

      const user = auth.getCurrentUser();
      if (user) {
        bonus.grantReleaseSubmit(user);
        setStatus(MESSAGES.successBonus);
      } else {
        setStatus(MESSAGES.success);
      }

      form.reset();
      fields.forEach((field) => {
        const input = field.querySelector('.field__input');
        if (input) setFieldState(field, input);
      });
    } catch {
      setStatus(MESSAGES.error, true);
    } finally {
      setLoading(false);
    }
  });
}

function initSmoothAnchors() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const id = anchor.getAttribute('href');
      if (!id || id === '#') return;

      const target = document.querySelector(id);
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      history.pushState(null, '', id);
    });
  });
}

function initLocation() {
  const { address, lat, lng } = CONFIG.office;

  const addressEl = document.querySelector(SELECTORS.officeAddress);
  if (addressEl) addressEl.textContent = address;

  const routeEl = document.querySelector(SELECTORS.mapsRoute);
  if (routeEl) {
    routeEl.href = `https://yandex.ru/maps/?rtext=~${lat},${lng}&rtt=auto`;
  }
}

initNavigation();
initReveal();
initContactForm();
initSmoothAnchors();
initLocation();
initMaps();
initAuth();
