(() => {
  'use strict';
  const control = document.querySelector('.cv-theme-control');
  if (!control) return;
  const root = document.documentElement;
  const update = () => {
    const label = root.classList.contains('light') ? control.dataset.labelDark : control.dataset.labelLight;
    control.setAttribute('aria-label', label);
    control.title = label;
  };
  new MutationObserver(update).observe(root, { attributes: true, attributeFilter: ['class'] });
  update();
})();
