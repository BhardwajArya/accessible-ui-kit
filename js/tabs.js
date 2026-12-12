/* Tabs with automatic activation: WAI-ARIA APG "Tabs" pattern */
(() => {
  document.querySelectorAll('.tabs').forEach((root) => {
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const panelFor = (tab) => document.getElementById(tab.getAttribute('aria-controls'));

    function select(tab, { focus = true } = {}) {
      tabs.forEach((t) => {
        const active = t === tab;
        t.setAttribute('aria-selected', String(active));
        t.tabIndex = active ? 0 : -1;       // only the active tab is in the Tab order
        panelFor(t).hidden = !active;
      });
      if (focus) tab.focus();
    }

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', (e) => {
        let next;
        switch (e.key) {
          case 'ArrowRight': next = tabs[(i + 1) % tabs.length]; break;
          case 'ArrowLeft':  next = tabs[(i - 1 + tabs.length) % tabs.length]; break;
          case 'Home':       next = tabs[0]; break;
          case 'End':        next = tabs[tabs.length - 1]; break;
          default: return;
        }
        e.preventDefault();
        select(next);
      });
    });
  });
})();
