/* ==========================================================================
   ZELQORIN INTERACTIVE — Join Us page extras
   Atmosphere, menu, and the gyro sculpture come from about.js.
   ========================================================================== */

(() => {
  'use strict';

  const siteHeader = document.getElementById('site-header');

  function updateScrollState() {
    const y = window.scrollY || window.pageYOffset;
    siteHeader?.classList.toggle('is-scrolled', y > 24);
  }

  window.addEventListener('scroll', updateScrollState, { passive: true });
  updateScrollState();

  document.querySelectorAll('.magnetic-btn').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - rect.left - rect.width / 2) * 0.12;
      const dy = (e.clientY - rect.top - rect.height / 2) * 0.16;
      btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.transform = '';
    });
  });
})();
