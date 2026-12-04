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
  let active = 0, filtered = cards, drag = null;
  const pt = document.documentElement.lang.startsWith('pt');
  const render = () => {
    const n = filtered.length;
    if (!n) return;
    cards.forEach(card => {
      const i = filtered.indexOf(card);
      if (i < 0) { card.hidden = true; card.inert = true; card.removeAttribute('data-active'); return; }
      const ahead = (i - active + n) % n;
      const distance = ahead > n / 2 ? ahead - n : ahead;
      const layer = Math.abs(distance);
      const front = layer === 0;
      card.hidden = layer > 2;
      card.inert = !front;
      card.toggleAttribute('data-active', front);
      card.style.setProperty('--deck-x', (Math.sign(distance) * ([0, 10, 18][layer] || 0))+'%');
      card.style.setProperty('--deck-scale', [1, .94, .88][layer] || .88);
      card.style.setProperty('--deck-opacity', [1, .83, .58][layer] || 0);
      card.style.setProperty('--deck-z', 3-layer);
    });
    dots.forEach(button => {
      const i = filtered.findIndex(card => card.dataset.project === button.dataset.projectSelect);
      button.hidden = i < 0;
      button.setAttribute('aria-pressed', String(i === active));
    });
    arrows.forEach(button => { button.disabled = n < 2; });
    const title = filtered[active].querySelector('h3').textContent.trim();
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
    if (e.isPrimary && e.button === 0 && !e.target.closest('a')) drag = { id:e.pointerId, x:e.clientX, y:e.clientY };
  });
  window.addEventListener('pointerup', e => {
    if (drag?.id !== e.pointerId) return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y; drag=null;
    if (Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)) step(dx<0?1:-1);
  });
  window.addEventListener('pointercancel', () => {drag=null;});
  const initial = cards.findIndex(card => '#'+card.id === location.hash);
  if (initial>=0) active=initial;
  gallery.setAttribute('data-enhanced','');
  render();
})();
