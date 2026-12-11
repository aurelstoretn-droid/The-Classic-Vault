/**
 * THE CLASSIC VAULT — Shared Shell, Preloader & Mobile Navigation
 */

function initPreloader() {
  const preloader = document.getElementById('vault-preloader');
  if (!preloader) return;

  const hide = () => preloader.classList.add('is-hidden');
  if (document.readyState === 'complete') {
    setTimeout(hide, 380);
  } else {
    window.addEventListener('load', () => setTimeout(hide, 420), { once: true });
    // Safety fallback so slow images never stall the curtain
    setTimeout(hide, 1800);
  }
}

function initHeaderAndDrawer() {
  const header = document.querySelector('.vault-header');
  const toggle = document.getElementById('nav-toggle');
  const drawer = document.getElementById('mobile-drawer');

  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  if (toggle && drawer) {
    toggle.addEventListener('click', () => {
      const open = drawer.classList.toggle('is-open');
      toggle.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.classList.remove('is-open');
        toggle.classList.remove('is-open');
        document.body.style.overflow = '';
      });
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initHeaderAndDrawer();
});
