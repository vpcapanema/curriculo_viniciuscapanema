(() => {
  'use strict';
  // Pilha de aplicações no padrão da seção de áreas do site da VPC: card da
  // frente e dois de cada lado, troca automática a cada 4 s quando visível,
  // pausa ao passar o mouse ou focar, arraste lateral e o texto da área do
  // conhecimento da aplicação da frente à esquerda.
  const gallery = document.querySelector('[data-portfolio-deck]');
  if (!gallery) return;
  const deck = gallery.querySelector('.cv-system-deck');
  const cards = [...deck.querySelectorAll('[data-project]')];
  const dots = [...gallery.querySelectorAll('[data-project-select]')];
  const status = gallery.querySelector('[role=status]');
  const troca = gallery.querySelector('.pf-area-troca');
  const areas = JSON.parse(document.getElementById('pf-areas')?.textContent || '{}');
  const n = cards.length;
  const pt = document.documentElement.lang.startsWith('pt');
  const TROCA_MS = 4000;
  const ARRASTO_MIN = 60;
  // Mesmos valores da VPC: deslocamento (% da largura do card), escala e opacidade.
  const OFFSETS = [0, 12.4, 24.2];
  const SCALES = [1, .94, .88];
  const OPACITIES = [1, .85, .62];
  let active = 0, area = null, drag = null, swiped = false, paused = false, visible = false, timer = null;

  const renderArea = () => {
    const key = cards[active].dataset.area;
    const data = areas[key];
    if (!troca || !data || key === area) return;
    area = key;
    const [h, p1, p2] = troca.children;
    h.textContent = data.titulo;
    p1.textContent = data.entrega;
    p2.textContent = data.resultado;
    troca.classList.remove('pf-entra');
    void troca.offsetWidth;
    troca.classList.add('pf-entra');
  };

  const render = () => {
    cards.forEach((card, i) => {
      let d = (i - active) % n;
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
      const level = Math.min(Math.abs(d), OFFSETS.length - 1);
      const sign = Math.sign(d);
      const off = Math.abs(d) > OFFSETS.length - 1;
      card.hidden = false;
      card.inert = d !== 0;
      card.toggleAttribute('data-active', d === 0);
      card.toggleAttribute('data-off', off);
      card.style.setProperty('--deck-x', sign * OFFSETS[level] + '%');
      card.style.setProperty('--deck-scale', SCALES[level]);
      card.style.setProperty('--deck-opacity', off ? 0 : OPACITIES[level]);
      card.style.setProperty('--deck-z', off ? 0 : n - level);
    });
    dots.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.projectSelect === cards[active].dataset.project)));
    renderArea();
    const heading = cards[active].querySelector('.cv-app-title') ?? cards[active].querySelector('h3');
    const title = heading.textContent.trim();
    status.textContent = pt ? `${active + 1} de ${n} · ${title}` : `${active + 1} of ${n} · ${title}`;
  };
  const go = index => { active = (index + n) % n; render(); };
  const step = offset => go(active + offset);

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const schedule = () => {
    clearInterval(timer);
    timer = null;
    if (paused || !visible || reduced.matches) return;
    timer = setInterval(() => step(1), TROCA_MS);
  };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; schedule(); }, { threshold: .2 }).observe(gallery);
  const pause = value => { paused = value; schedule(); };
  deck.addEventListener('mouseenter', () => pause(true));
  deck.addEventListener('mouseleave', () => pause(false));
  gallery.addEventListener('focusin', () => pause(true));
  gallery.addEventListener('focusout', e => { if (!gallery.contains(e.relatedTarget)) pause(false); });

  dots.forEach(button => button.addEventListener('click', () => {
    const index = cards.findIndex(card => card.dataset.project === button.dataset.projectSelect);
    if (index >= 0) { go(index); schedule(); }
  }));
  gallery.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key) || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1);
    if (e.target.matches('[data-project-select]')) dots.find(button => button.getAttribute('aria-pressed') === 'true')?.focus();
    if (e.target.matches('.cv-atlas-open')) cards[active].querySelector('.cv-atlas-open')?.focus({ preventScroll: true });
  });

  // Arraste: troca ao passar de 60 px, como na VPC; o clique que encerra um
  // arraste não abre o link do card.
  deck.addEventListener('pointerdown', e => {
    if (e.isPrimary && e.button === 0 && !e.target.closest('a:not(.cv-atlas-open)')) drag = { id: e.pointerId, x: e.clientX };
  });
  window.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) >= ARRASTO_MIN) { step(dx < 0 ? 1 : -1); swiped = true; drag = null; schedule(); }
  });
  window.addEventListener('pointerup', () => { drag = null; setTimeout(() => { swiped = false; }, 0); });
  window.addEventListener('pointercancel', () => { drag = null; });
  deck.addEventListener('click', e => { if (swiped) { e.preventDefault(); e.stopPropagation(); swiped = false; } }, true);
  deck.addEventListener('dragstart', e => { if (e.target.closest('.cv-atlas-open')) e.preventDefault(); });

  // Altura dos cards = trecho de "Área do conhecimento" até os tracinhos. O
  // texto reserva a altura da área mais longa, para o conjunto não oscilar.
  const kicker = gallery.querySelector('.pf-area-kicker');
  const barras = gallery.querySelector('.pf-area .cv-system-dots');
  const empilhado = matchMedia('(max-width: 1020px)');
  const ajustar = () => {
    if (!troca || !kicker || !barras) return;
    troca.style.minHeight = '';
    if (empilhado.matches) { gallery.style.removeProperty('--pf-card-h'); return; }
    const [h, p1, p2] = troca.children;
    const atual = [h.textContent, p1.textContent, p2.textContent];
    let maior = 0;
    Object.values(areas).forEach(d => {
      h.textContent = d.titulo; p1.textContent = d.entrega; p2.textContent = d.resultado;
      maior = Math.max(maior, troca.offsetHeight);
    });
    [h.textContent, p1.textContent, p2.textContent] = atual;
    troca.style.minHeight = maior + 'px';
    const altura = barras.getBoundingClientRect().bottom - kicker.getBoundingClientRect().top;
    gallery.style.setProperty('--pf-card-h', Math.round(altura) + 'px');
  };
  let espera = null;
  window.addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(ajustar, 120); });
  document.fonts?.ready.then(ajustar);

  const initial = cards.findIndex(card => '#' + card.id === location.hash);
  if (initial >= 0) active = initial;
  gallery.setAttribute('data-enhanced', '');
  render();
  ajustar();
})();
