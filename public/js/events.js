// Clicks and typing on the My courses and Schools pages.

// events
$('catCounts').addEventListener('click', e=>{
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.c){
    const id=b.dataset.c, v=Math.max(0, Math.min(6, (+st.c[id]||0) + (+b.dataset.d)*.5));
    st.c[id]=v; if (!v) delete st.c[id];
    drawCourses(); update(true);
    const nb = document.querySelector('button[data-c="'+id+'"][data-d="'+b.dataset.d+'"]');
    (nb && !nb.disabled ? nb : document.querySelector('button[data-c="'+id+'"]:not([disabled])'))?.focus();
  } else if (b.dataset.lab){
    st.l[b.dataset.lab] = !st.l[b.dataset.lab]; b.setAttribute('aria-checked', !!st.l[b.dataset.lab]); update(true);
  } else if (b.dataset.up){
    st.up = !st.up; b.setAttribute('aria-checked', !!st.up); update(true);
  }
});
$('catCounts').addEventListener('click', e=>{ if (e.target.closest('label.chk') && !e.target.closest('button')) { e.preventDefault(); e.target.closest('label.chk').querySelector('button').click(); } });
for (const id of ['gpa','pct','yrs']) $(id).addEventListener('input', e=>{ st[id]=e.target.value; save(); syncFields(); drawResults(); });
$('dec').addEventListener('click', ()=>{ st.dec=!st.dec; update(true); });
$('form').addEventListener('submit', e=>e.preventDefault());
function setAll(x){ st=JSON.parse(JSON.stringify(x)); editing=null; $('lpMsg').textContent=''; $('cqMsg').textContent=''; $('trMsg').textContent=''; lpOpen=false; $('lpAsk').hidden=true; lpSync(); drawCourses(); drawPicked(); drawX(); drawLP(); update(false); }
document.addEventListener('click', e=>{
  if (e.target.closest('[data-try-ex]')) setAll(EXAMPLE);
  else if (e.target.closest('[data-clear-ex]')) setAll(BLANK);
  if (!e.target.closest('.picker')) { $('opts').hidden = true; $('cq').setAttribute('aria-expanded','false'); }
});
$('clrBtn').addEventListener('click', ()=>setAll(BLANK));
$('cq').addEventListener('input', ()=>{ optIdx = -1; drawOpts(); });
$('cq').addEventListener('focus', ()=>{ if ($('cq').value) drawOpts(); });
$('cq').addEventListener('keydown', e=>{
  if (e.key==='ArrowDown' || e.key==='ArrowUp'){
    if (!optList.length) return; e.preventDefault();
    optIdx = (optIdx + (e.key==='ArrowDown'?1:-1) + optList.length) % optList.length; drawOpts();
    document.getElementById('opt-'+optIdx)?.scrollIntoView({block:'nearest'});
  } else if (e.key==='Enter'){
    e.preventDefault(); if (parseCodes($('cq').value)) { addMany(); return; } const u = optList[optIdx>=0?optIdx:0]; if (u) addCourse(u.code);
  } else if (e.key==='Escape'){ $('cq').value=''; optIdx=-1; drawOpts(); }
});
$('opts').addEventListener('mousedown', e=>e.preventDefault());
$('opts').addEventListener('click', e=>{ if (e.target.closest('[data-addall]')) { addMany(); $('cq').focus(); return; } const o=e.target.closest('[data-code]'); if (o) addCourse(o.dataset.code); });
function setPick(code, f, val){
  const p = st.p.find(x=>x.code===code); if (!p) return;
  const u = UOBY[code];
  p[f] = val;
  if (p[f] === u[f]) delete p[f];
  drawPicked(); update(true);
}
function pkClick(e){
  const o = e.target.closest('[data-pkopen]'); if (o){ const c = o.dataset.pkopen; popOpen('course', c, o, {refind:()=>document.querySelector('[data-pkopen="'+c+'"]')}); return; }
  const b = e.target.closest('button'); if (!b) { const l=e.target.closest('label.chk'); if (l){ e.preventDefault(); l.querySelector('button').click(); } return; }
  if (b.dataset.gf==='rep'){ const pk = st.p.find(x=>x.code===b.dataset.code); if (!pk) return; pk.rep = !pk.rep; if (!pk.rep){ delete pk.rep; delete pk.g0; delete pk.t0; } drawPicked(); update(true); document.querySelector('[data-gf="rep"][data-code="'+b.dataset.code+'"]')?.focus(); return; }
  if (b.dataset.edit){ editing = editing===b.dataset.edit ? null : b.dataset.edit; drawPicked(); document.querySelector('[data-edit="'+b.dataset.edit+'"]')?.focus(); }
  else if (b.dataset.rm){ if (POP && POP.kind==='course'){ POP.from = $('cq'); POP.refind = null; } st.p = st.p.filter(p=>p.code!==b.dataset.rm); if (editing===b.dataset.rm) editing=null; drawPicked(); drawLP(); update(true); $('cq').focus(); }
  else if (b.dataset.alt){ const u=UOBY[b.dataset.alt]; setPick(u.code,'cat', b.dataset.back ? u.cat : u.alt); document.querySelector('[data-alt="'+u.code+'"]')?.focus(); }
  else if (b.dataset.reset){ const p=st.p.find(x=>x.code===b.dataset.reset); if (p){ delete p.cat; delete p.w; delete p.lab; delete p.up; delete p.units; } drawPicked(); update(true); }
  else if (b.dataset.f){ const v = pickView(st.p.find(x=>x.code===b.dataset.code)); setPick(b.dataset.code, b.dataset.f, !v[b.dataset.f]); document.querySelector('[data-f="'+b.dataset.f+'"][data-code="'+b.dataset.code+'"]')?.focus(); }
}
$('picked').addEventListener('click', pkClick);
function pkChange(e){
  const gsel = e.target.closest('select[data-gf]');
  if (gsel){ const pk = st.p.find(x=>x.code===gsel.dataset.code); if (!pk) return; const f = gsel.dataset.gf; if (gsel.value) pk[f]=gsel.value; else delete pk[f]; drawPicked(); update(true); document.getElementById(gsel.id)?.focus(); return; }
  const sel = e.target.closest('select[data-f]'); if (!sel) return;
  const code = sel.dataset.code, f = sel.dataset.f;
  setPick(code, f, f==='w' ? +sel.value : sel.value);
  document.querySelector('select[data-f="'+f+'"][data-code="'+code+'"]')?.focus();
}
$('picked').addEventListener('change', pkChange);
$('tabs').addEventListener('click', e=>{
  const b=e.target.closest('button'); if(!b) return; filter=b.dataset.f;
  for (const t of $('tabs').children) t.setAttribute('aria-selected', t===b);
  drawResults();
});
$('cards').addEventListener('click', e=>{
  const dt=e.target.closest('[data-det]'); if (dt){ const id=dt.dataset.det; popOpen('school', id, dt, {refind:()=>document.querySelector('[data-det="'+id+'"]')}); return; }
  const b=e.target.closest('[data-more]'); if(!b) return;
  const id=b.dataset.more, on=b.getAttribute('aria-expanded')!=='true';
  on?open.add(id):open.delete(id);
  b.setAttribute('aria-expanded', on); $('det-'+id).hidden=!on;
});
$('sumList').addEventListener('click', e=>{
  const a=e.target.closest('[data-go]'); if(!a) return; e.preventDefault(); goCard(a.dataset.go);
});
const navEl = $('nav');
addEventListener('scroll', ()=>navEl.classList.toggle('scrolled', scrollY>8), {passive:true});
