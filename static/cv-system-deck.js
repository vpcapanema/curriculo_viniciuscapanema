(() => {
  'use strict';
  document.querySelectorAll('[data-system-carousel]').forEach(section => {
    const deck=section.querySelector('.cv-system-deck');
    const cards=Array.from(section.querySelectorAll('[data-card]'));
    const dots=Array.from(section.querySelectorAll('[data-select]'));
    const pause=section.querySelector('[data-pause]');
    if(!deck || cards.length!==5 || dots.length!==5 || !pause)return;
    const offsets=[0,12.4,24.2], scales=[1,.94,.88], opacities=[1,.85,.62], n=cards.length;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    const pt=document.documentElement.lang.toLowerCase().startsWith('pt');
    let active=0,timer=0,visible=!('IntersectionObserver' in window),hover=false,paused=false,focusInside=false,drag=null,skipClickUntil=0;
    const render=() => {
      cards.forEach((card,i)=>{
        const ahead=(i-active+n)%n,d=ahead>n/2?ahead-n:ahead,layer=Math.abs(d);
        card.style.setProperty('--deck-x', String(Math.sign(d)*offsets[layer])+'%');
        card.style.setProperty('--deck-scale',String(scales[layer]));
        card.style.setProperty('--deck-opacity',String(opacities[layer]));
        card.style.setProperty('--deck-z',String(n-layer));
        card.toggleAttribute('data-active',!layer);
        card.tabIndex=layer?-1:0;
        if(layer && document.activeElement!==card)card.setAttribute('aria-hidden','true');
        else card.removeAttribute('aria-hidden');
      });
      dots.forEach((dot,i)=>dot.setAttribute('aria-pressed',String(i===active)));
    };
    const controls=()=>{
      pause.textContent=paused?(pt?'Reproduzir':'Play'):(pt?'Pausar':'Pause');
      pause.setAttribute('aria-label',paused?pause.dataset.playLabel:pause.dataset.pauseLabel);
      pause.hidden=reduced.matches;
    };
    const stop=()=>{if(timer){clearInterval(timer);timer=0;}};
    const schedule=()=>{
      stop();
      if(visible && !paused && !hover && !focusInside && !reduced.matches && !document.hidden)
        timer=setInterval(()=>{active=(active+1)%n;render();},4000);
    };
    const select=(i)=>{
      const from=cards[active];
      active=(i+n)%n;
      if(document.activeElement===from && from!==cards[active]){
        cards[active].removeAttribute('aria-hidden');
        cards[active].focus({preventScroll:true});
      }
      render();schedule();
    };
    section.querySelectorAll('[data-step]').forEach(b=>b.addEventListener('click',()=>select(active+Number(b.dataset.step))));
    dots.forEach((b,i)=>b.addEventListener('click',()=>select(i)));
    cards.forEach((b,i)=>b.addEventListener('click',()=>{if(Date.now()>skipClickUntil)select(i);}));
    pause.addEventListener('click',()=>{paused=!paused;controls();schedule();});
    section.addEventListener('mouseenter',()=>{hover=true;schedule();});
    section.addEventListener('mouseleave',()=>{hover=false;schedule();});
    section.addEventListener('focusin',()=>{focusInside=true;schedule();});
    section.addEventListener('focusout',(e)=>{if(!section.contains(e.relatedTarget)){focusInside=false;schedule();}});
    section.addEventListener('keydown',(e)=>{
      if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();select(active+(e.key==='ArrowRight'?1:-1));
      if(e.target.closest('[data-select]'))dots[active].focus({preventScroll:true});
    });
    deck.addEventListener('pointerdown',(e)=>{if(e.isPrimary && e.button===0)drag={id:e.pointerId,x:e.clientX,y:e.clientY};});
    window.addEventListener('pointerup',(e)=>{
      if(!drag||e.pointerId!==drag.id)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      drag=null;
      if(Math.abs(dx)>=60 && Math.abs(dx)>Math.abs(dy)){skipClickUntil=Date.now()+450;select(active+(dx<0?1:-1));}
    });
    window.addEventListener('pointercancel',(e)=>{if(drag?.id===e.pointerId)drag=null;});
    if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.intersectionRatio>=.2;schedule();},{threshold:[0,.2]}).observe(deck);
    reduced.addEventListener?.('change',()=>{controls();schedule();});
    document.addEventListener('visibilitychange',schedule);
    section.setAttribute('data-enhanced','');
    render();controls();schedule();
  });
})();
