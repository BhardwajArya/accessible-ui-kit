/* Accordion: WAI-ARIA APG "Accordion" pattern. Native <button> gives Enter/Space for free. */
(() => {
  document.querySelectorAll('.accordion__trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      document.getElementById(btn.getAttribute('aria-controls')).hidden = expanded;
    });
  });
})();
