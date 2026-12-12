/* Modal dialog: WAI-ARIA APG "Dialog (Modal)" pattern */
(() => {
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const backdrop = document.getElementById('ticket-backdrop');
  const dialog = document.getElementById('ticket-modal');
  const app = document.getElementById('app');
  const opener = document.getElementById('open-ticket');
  if (!backdrop || !dialog || !app || !opener) return;

  let lastTrigger = null;

  const focusables = () => [...dialog.querySelectorAll(FOCUSABLE)].filter((el) => !el.hidden && el.offsetParent !== null);

  function open(trigger) {
    lastTrigger = trigger;
    backdrop.hidden = false;
    app.inert = true;                       // header, nav, main and footer cannot be reached
    app.setAttribute('aria-hidden', 'true'); // fallback for browsers without inert
    document.addEventListener('keydown', onKeydown);
    const first = dialog.querySelector('[autofocus], input, select, textarea') || focusables()[0];
    first.focus();
  }

  function close() {
    backdrop.hidden = true;
    app.inert = false;
    app.removeAttribute('aria-hidden');
    document.removeEventListener('keydown', onKeydown);
    if (lastTrigger) lastTrigger.focus();    // return focus to the opener
    lastTrigger = null;
  }

  function onKeydown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }
    if (e.key !== 'Tab') return;
    const items = focusables();
    if (!items.length) { e.preventDefault(); return; }
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
      e.preventDefault();
      first.focus();
    }
  }

  opener.addEventListener('click', () => open(opener));
  dialog.querySelectorAll('[data-modal-close]').forEach((b) => b.addEventListener('click', close));
  // Clicking the dimmed area closes the dialog (Esc and buttons remain the accessible routes)
  backdrop.addEventListener('mousedown', (e) => { if (e.target === backdrop) close(); });
})();
