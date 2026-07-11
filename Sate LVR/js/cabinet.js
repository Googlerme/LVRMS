import { auth } from './auth.js';
import { requireAuth, renderAuthShell } from './auth-ui.js';
import { refreshCabinet } from './bonus-ui.js';
import { initNavigation } from './navigation.js';

function initLogout() {
  document.querySelector('[data-cabinet-logout]')?.addEventListener('click', () => {
    auth.logout();
    window.location.href = 'index.html';
  });
}

function initTabs() {
  const tabs = document.querySelectorAll('[data-cabinet-tab]');
  const panels = document.querySelectorAll('[data-cabinet-panel]');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.cabinetTab;

      tabs.forEach((item) => {
        const isActive = item.dataset.cabinetTab === target;
        item.classList.toggle('is-active', isActive);
        item.setAttribute('aria-selected', String(isActive));
      });

      panels.forEach((panel) => {
        panel.hidden = panel.dataset.cabinetPanel !== target;
      });
    });
  });
}

if (requireAuth()) {
  const user = auth.getCurrentUser();
  document.querySelector('[data-cabinet-greeting]')?.replaceChildren(
    document.createTextNode(`Здравствуйте, ${user.name}`)
  );

  const refresh = () => refreshCabinet(refresh);

  renderAuthShell();
  refresh();
  initNavigation();
  initLogout();
  initTabs();
}
