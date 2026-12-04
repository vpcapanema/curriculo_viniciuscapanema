(() => {
  'use strict';
  const menu = document.querySelector('[data-cv-menu]');
  if (!menu) return;
  const toggle = menu.querySelector('.cv-menu-toggle');
  const panel = document.getElementById(toggle.getAttribute('aria-controls'));
  const subToggles = [...panel.querySelectorAll('[data-cv-submenu]')];
  const setVisible = (element, show) => {
    element.dataset.open = String(show);
    element.setAttribute('aria-hidden', String(!show));
    element.inert = !show;
  };
  let current = null;
  const setSubmenu = (id) => {
    current = id;
    subToggles.forEach((button) => {
      const target = button.getAttribute('aria-controls');
      const show = target === id;
      button.setAttribute('aria-expanded', String(show));
      if (button.classList.contains('cv-submenu-toggle')) {
        const label = button.getAttribute('aria-label');
        button.setAttribute('aria-label', show ? label.replace(/^Mostrar opções de |^Show /, document.documentElement.lang.startsWith('pt') ? 'Recolher opções de ' : 'Hide ') :
          label.replace(/^Recolher opções de |^Hide /, document.documentElement.lang.startsWith('pt') ? 'Mostrar opções de ' : 'Show '));
      }
      setVisible(document.getElementById(target), show);
    });
  };
  const setOpen = (open, focus = false) => {
    if (focus) toggle.focus({preventScroll:true});
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? toggle.dataset.labelClose : toggle.dataset.labelOpen);
    setVisible(panel, open);
    if (!open) setSubmenu(null);
  };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  subToggles.forEach(button => button.addEventListener('click', () => {
    const id = button.getAttribute('aria-controls');
    setSubmenu(current === id ? null : id);
  }));
  panel.addEventListener('click', e => {
    if (e.target.closest('a')) setOpen(false, true);
  });
  document.addEventListener('pointerdown', e => {
    if (toggle.getAttribute('aria-expanded') === 'true' && !menu.contains(e.target)) setOpen(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') setOpen(false, true);
  });
  const showProject = () => {
    const key = location.hash.slice(1);
    if (!/^app-[a-z-]+$/.test(key)) return;
    const marker = document.getElementById(key);
    const deck = marker?.closest('[data-system-carousel]');
    const index = marker?.dataset.projectIndex;
    const choice = deck?.querySelector('[data-select="' + index + '"]');
    if (!choice) return;
    choice.click();
    const pause = deck.querySelector('[data-pause]');
    if (pause?.textContent === 'Pausar' || pause?.textContent === 'Pause') pause.click();
  };
  window.addEventListener('hashchange', showProject);
  showProject();
})();
