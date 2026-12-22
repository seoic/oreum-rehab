(() => {
  const get = q => document.querySelector(q);
  const nav = get('#nav'), toggle = get('.toggle'), shade = get('.shade');
  const small = window.matchMedia('(max-width: 980px)');
  let active, hideTimer;
  function openGroup(trigger) {
    clearTimeout(hideTimer);
    if (active && trigger !== active) active.setAttribute('aria-expanded', 'false');
    active = trigger;
    if (active) active.setAttribute('aria-expanded','true');
  }
  function openMobile(show) {
    openGroup(null);
    document.body.classList.toggle('navopen', show);
    toggle.setAttribute('aria-expanded', String(show));
    toggle.setAttribute('aria-label',show ? '메뉴 닫기' : '메뉴 열기');
    shade.hidden = !show;
    if(show) {
      nav.scrollTop = 0;
      const selected = nav.querySelector('.current button');
      if (selected) openGroup(selected);
      nav.querySelector('.toplevel').focus({preventScroll:true});
    }
  }
  toggle.addEventListener('click', () => openMobile(!document.body.classList.contains('navopen')));
  shade.addEventListener('click', () => openMobile(false));
  small.addEventListener('change',() => openMobile(false));
  for (const group of nav.querySelectorAll('.navitem')){
    const trigger = group.querySelector('button');
    group.addEventListener('pointerenter', e => {
      if (!small.matches && e.pointerType==='mouse') openGroup(trigger);
    });
    group.addEventListener('pointerleave', e => {
      if (!small.matches && e.pointerType==='mouse') hideTimer = setTimeout(() => openGroup(null),150);
    });
    if (!trigger) continue;
    trigger.addEventListener('click', e => {
      if (active === trigger && (small.matches || e.detail===0 || !matchMedia('(hover:hover)').matches)) openGroup(null);
      else openGroup(trigger);
    });
    trigger.addEventListener('keydown', e => {
      if(e.key==='ArrowDown'){
        e.preventDefault();
        openGroup(trigger);
        group.querySelector('a').focus();
      }
    });
  }
  nav.addEventListener('focusout', e => {
    if (!nav.contains(e.relatedTarget) && !small.matches) openGroup(null);
  });
  nav.addEventListener('focusin', e => {
    if (!small.matches && active && !active.parentElement.contains(e.target)) openGroup(null);
  });
  document.addEventListener('click',e => {
    if (!get('.header').contains(e.target)) openGroup(null);
  });
  document.addEventListener('keydown',e => {
    if(e.key==='Escape'){
      if (document.body.classList.contains('navopen')) {openMobile(false);toggle.focus();}
      else if (active){active.focus();openGroup(null);}
    }
    if (e.key==='Tab' && document.body.classList.contains('navopen')) {
      const first = nav.querySelector('.toplevel');
      if(e.shiftKey && document.activeElement===first){ e.preventDefault();toggle.focus(); }
      else if(!e.shiftKey && document.activeElement===toggle) { e.preventDefault();first.focus(); }
    }
  });
  window.addEventListener('pageshow',() => openMobile(false));
  const copy = get('button.copy');
  if (copy) copy.addEventListener('click', async () => {
    const el = document.getElementById(copy.dataset.copy);
    let success = false;
    try { await navigator.clipboard.writeText(el.textContent); success = true; }
    catch {
      const range = document.createRange();
      range.selectNodeContents(el);
      const sel=window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      try {success=document.execCommand('copy')} catch {}
      if (success) sel.removeAllRanges();
    }
    get('.copystatus').textContent=success?'주소를 복사했습니다.':'선택된 주소를 복사해 주세요.';
  });
  const dialog=get('.viewer');
  if (dialog) {
    const gallery = [...document.querySelectorAll('.zoom')];
    let pos=0;
    function show(index) {
      pos=(index+gallery.length)%gallery.length;
      const card=gallery[pos];
      const img=dialog.querySelector('img');
      img.src=card.querySelector('img').src;
      img.alt=card.dataset.caption;
      dialog.querySelector('p').textContent=img.alt+'　'+(pos+1)+' / '+gallery.length;
      if(!dialog.open) dialog.showModal();
    }
    gallery.forEach((item,n)=>item.addEventListener('click',()=>show(n)));
    dialog.querySelectorAll('[data-step]').forEach(b=>b.addEventListener('click',()=>show(pos+Number(b.dataset.step))));
    dialog.addEventListener('keydown',e=>{
      if(e.key==='ArrowLeft')show(pos-1);
      if(e.key==='ArrowRight')show(pos+1);
    });
    dialog.addEventListener('click', e=>{ if(e.target===dialog || e.target.closest('.dismiss')) dialog.close(); });
  }
})();
