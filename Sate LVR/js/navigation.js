const SCROLL_THRESHOLD = 60;

export function initNavigation() {
  const header = document.querySelector('[data-header]');
  const toggle = document.querySelector('[data-nav-toggle]');
  const nav = document.querySelector('[data-nav]');

  if (!header) return;

  const getScrollY = () =>
    window.scrollY
    || document.documentElement.scrollTop
    || document.body.scrollTop
    || 0;

  let lastScrollY = getScrollY();

  const closeNav = () => {
    if (!toggle || !nav) return;
    header.classList.remove('is-nav-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Открыть меню');
    document.body.classList.remove('is-menu-open');
  };

  const openNav = () => {
    if (!toggle || !nav) return;
    header.classList.add('is-nav-open');
    header.classList.remove('is-hidden');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Закрыть меню');
    document.body.classList.add('is-menu-open');
  };

  const setHeaderHidden = (hidden) => {
    header.classList.toggle('is-hidden', hidden);
    if (hidden) closeNav();
  };

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      if (header.classList.contains('is-nav-open')) {
        closeNav();
      } else {
        openNav();
      }
    });

    nav.querySelectorAll('a, button[data-auth-open]').forEach((link) => {
      link.addEventListener('click', closeNav);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeNav();
    });

    document.addEventListener('click', (event) => {
      if (!header.classList.contains('is-nav-open')) return;
      if (!header.contains(event.target)) closeNav();
    });

    window.addEventListener(
      'resize',
      () => {
        if (window.matchMedia('(min-width: 769px)').matches) {
          closeNav();
        }
      },
      { passive: true }
    );
  }

  const updateHeaderOnScroll = () => {
    const currentY = getScrollY();

    header.classList.toggle('is-scrolled', currentY > 24);

    if (header.classList.contains('is-nav-open') || currentY <= SCROLL_THRESHOLD) {
      setHeaderHidden(false);
    } else if (currentY > lastScrollY) {
      setHeaderHidden(true);
    } else if (currentY < lastScrollY) {
      setHeaderHidden(false);
    }

    lastScrollY = currentY;
  };

  updateHeaderOnScroll();

  window.addEventListener('scroll', updateHeaderOnScroll, { passive: true });
  document.addEventListener('scroll', updateHeaderOnScroll, { passive: true });
}
