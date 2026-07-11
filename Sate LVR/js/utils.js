export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function bindFormValidation(form, validateField) {
  const fields = [...form.querySelectorAll('[data-field]')];

  fields.forEach((field) => {
    const input = field.querySelector('.field__input');
    if (!input) return;

    input.addEventListener('blur', () => validateField(field));
    input.addEventListener('input', () => {
      if (field.classList.contains('is-invalid')) validateField(field);
    });
  });

  return fields;
}

export function setFieldState(field, input, message = '') {
  const errorEl = field.querySelector('.field__error');
  const isInvalid = Boolean(message);

  field.classList.toggle('is-invalid', isInvalid);
  input.setAttribute('aria-invalid', String(isInvalid));

  if (!errorEl) return;

  if (isInvalid) {
    errorEl.textContent = message;
    errorEl.hidden = false;
  } else {
    errorEl.textContent = '';
    errorEl.hidden = true;
  }
}

export function getFieldError(input, messages) {
  if (input.validity.valueMissing) {
    if (input.name === 'name') return messages.nameRequired;
    if (input.name === 'email') return messages.emailRequired;
    if (input.name === 'message') return messages.messageRequired;
    if (input.name === 'password') return 'Введите пароль';
  }

  if (input.validity.tooShort) {
    if (input.name === 'name') return messages.nameMin;
    if (input.name === 'message') return messages.messageMin;
    if (input.name === 'password') return 'Минимум 6 символов';
  }

  if (input.type === 'email' && input.value.trim() && !input.validity.valid) {
    return messages.emailInvalid;
  }

  return '';
}
