(() => {
  'use strict';
  // O painel do menu abre na horizontal como na navbar da VPC. Se, aberto, ele
  // encostaria na marca, a navbar passa ao painel suspenso (cv-menu-compact).
  const nav = document.querySelector('.nav.cv-vpc-header');
  const brand = nav?.querySelector('.brand-lockup');
  const toggle = nav?.querySelector('.cv-menu-toggle');
  const panel = nav?.querySelector('.cv-menu-panel');
  if (!nav || !brand || !toggle || !panel) return;
  const fit = () => {
    nav.classList.remove('cv-menu-compact');
    if (innerWidth <= 1320) return;
    const gap = parseFloat(getComputedStyle(document.documentElement).fontSize) * .9;
    const left = toggle.getBoundingClientRect().left - gap - panel.offsetWidth;
    nav.classList.toggle('cv-menu-compact', left < brand.getBoundingClientRect().right + 16);
  };
  addEventListener('resize', fit);
  document.fonts?.ready.then(fit);
  fit();
})();
