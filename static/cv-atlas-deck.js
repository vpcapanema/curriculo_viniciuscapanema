(() => {
  'use strict';
  const gallery = document.querySelector('[data-portfolio-deck]');
  if (!gallery) return;
  const deck = gallery.querySelector('.cv-system-deck');
  const cards = [...deck.querySelectorAll('[data-project]')];
  const dots = [...gallery.querySelectorAll('[data-project-select]')];
  const filters = [...document.querySelectorAll('.filter-pill[data-filter]')];
  const arrows = [...gallery.querySelectorAll('[data-step]')];
  const status = gallery.querySelector('[role=status]');
  let active = 0, filtered = cards, drag = null, swiped = false;
  const pt = document.documentElement.lang.startsWith('pt');
  // Cada camada desloca 7,5% e reduz 5% para expor uma faixa de 5% do card anterior.
  const layers = [
    { offset: 0, scale: 1, opacity: 1 },
    { offset: 7.5, scale: .95, opacity: .92 },
    { offset: 15, scale: .90, opacity: .84 },
    { offset: 22.5, scale: .85, opacity: .76 },
    { offset: 30, scale: .80, opacity: .68 },
  ];

  const compact = matchMedia('(max-width: 700px)');

  const render = () => {
    const n = filtered.length;
    cards.forEach(card => {
      const index = filtered.indexOf(card);
      if (index < 0) {
        card.hidden = true;
        card.inert = true;
        card.removeAttribute('data-active');
        return;
      }

      const ahead = (index - active + n) % n;
      const distance = ahead > n / 2 ? ahead - n : ahead;
      const layer = Math.abs(distance);
      // No celular, apenas o card principal e dois de cada lado.
      const appearance = layer > (compact.matches ? 2 : layers.length - 1) ? undefined : layers[layer];
      const front = layer === 0;
      card.hidden = !appearance;
      card.inert = !front;
      card.toggleAttribute('data-active', front);
      if (!appearance) return;

      card.style.setProperty('--deck-x', Math.sign(distance) * appearance.offset + '%');
      card.style.setProperty('--deck-scale', appearance.scale);
      card.style.setProperty('--deck-opacity', appearance.opacity);
      card.style.setProperty('--deck-z', layers.length - layer);
    });
    dots.forEach(button => {
      const i = filtered.findIndex(card => card.dataset.project === button.dataset.projectSelect);
      button.hidden = i < 0;
      button.setAttribute('aria-pressed', String(i === active));
    });
    arrows.forEach(button => { button.disabled = n < 2; });
    if (!n) {
      status.textContent = pt ? 'Nenhuma aplicação neste filtro.' : 'No applications match this filter.';
      return;
    }
    const heading = filtered[active].querySelector('.cv-app-title') ?? filtered[active].querySelector('h3');
    const title = heading.textContent.trim();
    status.textContent = pt ? `${active+1} de ${n} · ${title}` : `${active+1} of ${n} · ${title}`;
  };
  const step = offset => {
    if (filtered.length < 2) return;
    active = (active + offset + filtered.length) % filtered.length;
    render();
  };
  arrows.forEach(button => button.addEventListener('click', () => step(Number(button.dataset.step))));
  dots.forEach(button => button.addEventListener('click', () => {
    const index = filtered.findIndex(card => card.dataset.project === button.dataset.projectSelect);
    if (index >= 0) { active = index; render(); }
  }));
  filters.forEach(button => {
    button.setAttribute('aria-controls','portfolio-cards');
    button.setAttribute('aria-pressed',String(button.classList.contains('active')));
    button.addEventListener('click', () => {
      filters.forEach(other => {
        other.classList.toggle('active', other === button);
        other.setAttribute('aria-pressed', String(other === button));
      });
      const category = button.dataset.filter;
      filtered = cards.filter(card => category === 'all' || card.dataset.category.split(' ').includes(category));
      active = 0;
      render();
    });
  });
  gallery.addEventListener('keydown', e => {
    if (!['ArrowLeft','ArrowRight'].includes(e.key) || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1);
    if (e.target.matches('[data-project-select]')) dots.find(button => button.getAttribute('aria-pressed') === 'true')?.focus();
    if (e.target.matches('.cv-atlas-open')) filtered[active].querySelector('.cv-atlas-open')?.focus({preventScroll:true});
  });
  deck.addEventListener('pointerdown', e => {
    if (e.isPrimary && e.button === 0 && !e.target.closest('a:not(.cv-atlas-open)')) drag = { id:e.pointerId, x:e.clientX, y:e.clientY };
  });
  window.addEventListener('pointerup', e => {
    if (drag?.id !== e.pointerId) return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y; drag=null;
    if (Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)) { step(dx<0?1:-1); swiped=true; setTimeout(()=>{swiped=false;},0); }
  });
  window.addEventListener('pointercancel', () => {drag=null;});
  // O card inteiro e o link: um arraste troca o card sem abrir o link.
  deck.addEventListener('click', e => { if (swiped) { e.preventDefault(); e.stopPropagation(); swiped=false; } }, true);
  deck.addEventListener('dragstart', e => { if (e.target.closest('.cv-atlas-open')) e.preventDefault(); });
  const initial = cards.findIndex(card => '#'+card.id === location.hash);
  if (initial>=0) active=initial;
  compact.addEventListener('change', () => render());
  gallery.setAttribute('data-enhanced','');
  render();
})();
