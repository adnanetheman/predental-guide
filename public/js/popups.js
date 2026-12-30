// Pop-up dialogs, deadline details, practice pop-ups and the experience form.

// ---------- pop-ups (round 20) ----------
// One dialog for details and forms, and one small one for term explanations.
// Laptops get a centred dialog or a small popover; phones get a sheet from the bottom.
// Close with the X, Escape, a tap outside or the back button.
const DLG = {pop:{el:$('pop'), t:$('popT'), b:$('popB')}, tip:{el:$('tip'), t:$('tipT'), b:$('tipB')}};
let POP = null, TIP = null, popSkip = 0;
const wideScreen = () => !(window.matchMedia && matchMedia('(max-width:720px)').matches);
function dlgShow(D, S){
  if (!D.el.open){ try { D.el.showModal(); } catch(e){ D.el.setAttribute('open',''); } }
  document.documentElement.classList.add('pop-open');
  if (!S.pushed){ try { history.pushState({pdgPop:1}, ''); S.pushed = true; } catch(e){ S.pushed = false; } }
}
const POPR = {
  school: id => { const s = SBY[id]; if (!s) return null; if (s.country) return {t:s.name, h:intlBody(s)}; const x = results.find(y=>y.s.id===id); return x ? {t:s.name, h:schoolBody(s, x.r)} : null; },
  course: code => { const p = st.p.find(y=>y.code===code); return p && UOBY[code] ? {t:UOBY[code].code+' '+UOBY[code].title, h:courseBody(p)} : null; },
  xc: i => ({t: i==='new' ? 'Add a course that isn\u2019t in this list' : 'Edit '+((st.x[+i]||{}).n || 'added course'), h:xcForm(i)}),
  dl: id => { const x = DL.find(y=>y && dlId(y)===id); return x ? {t:dlNm(SBY[x.s]), h:dlBody(x)} : null; },
  node: () => ({t:POP.title, node:POP.node})
};
function popOpen(kind, id, from, o){
  o = o || {};
  const old = POP;
  if (old && old.node && old.node!==o.node){ old.onClose?.(); $('popHold').appendChild(old.node); }
  POP = {kind, id, from:from||document.activeElement, refind:o.refind||null, node:o.node||null, title:o.title||'', onClose:o.onClose||null, pushed:old?old.pushed:false};
  DLG.pop.el.classList.toggle('pop-sm', !!o.small);
  DLG.pop.b.scrollTop = 0;
  popRender();
  if (!POP) return;
  dlgShow(DLG.pop, POP);
  const f = o.focus && DLG.pop.b.querySelector(o.focus);
  (f || DLG.pop.t).focus({preventScroll:true});
}
function popRender(){
  if (!POP) return;
  const R = POPR[POP.kind](POP.id);
  if (!R){ popClose(); return; }
  DLG.pop.t.textContent = R.t;
  if (R.node){ if (R.node.parentNode!==DLG.pop.b) DLG.pop.b.replaceChildren(R.node); }
  else DLG.pop.b.innerHTML = R.h;
}
function popClose(nav){ if (!POP) return; POP.nav = !!nav; if (DLG.pop.el.open) DLG.pop.el.close(); else popDone(); }
function tipClose(nav){ if (!TIP) return; TIP.nav = !!nav; if (DLG.tip.el.open) DLG.tip.el.close(); }
function popCloseAll(nav){ tipClose(nav); popClose(nav); }
function popFinish(P){
  if (!DLG.pop.el.open && !DLG.tip.el.open) document.documentElement.classList.remove('pop-open');
  if (P.pushed && !P.nav && !P.hist){ popSkip++; try { history.back(); } catch(e){ popSkip--; } }
  if (!P.nav){ const f = (P.from && P.from.isConnected) ? P.from : (P.refind && P.refind()); f?.focus?.({preventScroll:true}); }
}
function popDone(){
  const P = POP; POP = null; if (!P) return;
  if (P.node){ P.onClose?.(); $('popHold').appendChild(P.node); }
  DLG.pop.b.innerHTML = '';
  popFinish(P);
}
DLG.pop.el.addEventListener('close', popDone);
DLG.tip.el.addEventListener('close', ()=>{ const P = TIP; TIP = null; if (P) popFinish(P); });
addEventListener('popstate', ()=>{
  if (popSkip){ popSkip--; return; }
  if (TIP){ TIP.hist = true; DLG.tip.el.close(); return; }
  if (POP){ POP.hist = true; DLG.pop.el.close(); }
});
for (const D of [DLG.pop, DLG.tip]){
  let down = null, y0 = null, dy = 0;
  D.el.addEventListener('pointerdown', e=>{ down = e.target; });
  D.el.addEventListener('click', e=>{
    if (e.target===D.el && down===D.el){ D===DLG.tip ? tipClose() : popClose(); return; }
    if (e.target.closest('[data-popclose]')){ D===DLG.tip ? tipClose() : popClose(); }
  });
  // Swipe the sheet down to close it on phones.
  D.el.addEventListener('touchstart', e=>{ if (wideScreen() || !e.target.closest('.pop-grab,.pop-hd') || e.target.closest('button')) return; y0 = e.touches[0].clientY; dy = 0; }, {passive:true});
  D.el.addEventListener('touchmove', e=>{ if (y0===null) return; dy = Math.max(0, e.touches[0].clientY - y0); D.el.style.transform = 'translateY('+dy+'px)'; }, {passive:true});
  D.el.addEventListener('touchend', ()=>{ if (y0===null) return; y0 = null; D.el.style.transform = ''; if (dy>80) (D===DLG.tip ? tipClose() : popClose()); });
}
// The course pop-up uses the same controls as the old course panel.
DLG.pop.b.addEventListener('click', e=>{
  if (!POP) return;
  if (POP.kind==='course') return pkClick(e);
  const xd = e.target.closest('[data-xdel]');
  if (xd && POP.kind==='xc'){ st.x.splice(+xd.dataset.xdel, 1); drawX(); update(true); POP.from = $('xAdd'); POP.refind = null; popClose(); }
});
DLG.pop.b.addEventListener('change', e=>{ if (POP && POP.kind==='course') pkChange(e); });
DLG.pop.b.addEventListener('submit', e=>{
  if (e.target.id!=='xForm') return; e.preventDefault();
  const f = e.target, i = f.dataset.i, n = f.elements.n.value.trim().slice(0,80);
  if (!n){ $('xfErr').textContent = 'Add the course code or name.'; f.elements.n.focus(); return; }
  const v = {n, u:+f.elements.u.value, g:f.elements.g.value, t:f.elements.t.value};
  let k; if (i==='new'){ st.x.push(v); k = st.x.length-1; } else { k = +i; st.x[k] = v; }
  drawX(); update(true);
  POP.from = null; POP.refind = () => document.querySelector('[data-xopen="'+k+'"]'); popClose();
});

// Deadline details
function dlBody(x){
  const D = x.d ? pd(x.d) : null, past = D && pd(x.e||x.d) < todayD();
  const when = x.d ? MON3[D.getMonth()]+' '+D.getDate()+', '+D.getFullYear()+(x.e ? ' to '+MON3[pd(x.e).getMonth()]+' '+pd(x.e).getDate()+', '+pd(x.e).getFullYear() : '') : x.when;
  return '<dl class="pop-dl"><div><dt>What</dt><dd>'+esc(x.t)+'</dd></div><div><dt>When</dt><dd>'+esc(when)+(past?' (passed)':'')+'</dd></div>'
    + (x.y ? '<div><dt>Where the year comes from</dt><dd>'+esc(x.y)+'</dd></div>' : '')
    + (x.w ? '<div><dt>Year not confirmed</dt><dd>'+esc(x.w)+'</dd></div>' : '')+'</dl>'
    + (x.tl ? '<p>'+dlTl(x)+'</p>' : '')
    + '<p><b>Source:</b> <a href="'+esc(dlSrc(x)[1])+'" target="_blank" rel="noopener">'+esc(dlSrc(x)[0])+'</a></p>'
    + '<p class="checked" style="margin:0">Always confirm dates on the school\u2019s official page.</p>'
    + '<p><a href="#schools" data-card="'+esc(x.s)+'">See '+esc(SBY[x.s].name)+' on the Schools page</a></p>';
}

// Practice opens in a pop-up. Its state stays while it's closed, and running timers pause.
const PRAC_L = {
  casper:['Are you ready? Casper practice', 'Three scenarios with a timer, like Casper\u2019s typed section. Nothing is scored.'],
  cdat:['Are you ready? Canadian DAT practice', 'Quick questions from the Canadian DAT\u2019s sections, with a score at the end.'],
  adat:['Are you ready? American DAT practice', 'Quick questions from the American DAT\u2019s sections, with a score at the end.']
};
const pracLaunch = id => '<div class="prac-l"><div><b>'+esc(PRAC_L[id][0])+'</b><p>'+esc(PRAC_L[id][1])+'</p></div><button type="button" class="btn btn-primary" data-pracopen="'+id+'" aria-haspopup="dialog">Start practice</button></div>';
const pracPause = node => { for (const el of node.querySelectorAll('.ptimer')){ const id = el.id.slice(3); if (TIMERS[id]) tmToggle(id); } };
document.addEventListener('click', e=>{
  const b = e.target.closest && e.target.closest('[data-pracopen]'); if (!b) return;
  const id = b.dataset.pracopen, node = $('prac-'+id); if (!node) return;
  popOpen('node', id, b, {node, title:(node.querySelector('.pr-head h4')||{}).textContent || 'Practice', onClose:()=>pracPause(node)});
});

// Experiences form
function expOpen(x, from){ exForm(x); popOpen('node', 'exp', from, {node:$('expForm').closest('.exp-form-card'), title:$('expFormH').textContent, focus:'#exT'}); }
