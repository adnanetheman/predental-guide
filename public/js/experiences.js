// Experiences page and log.

let exSt = {items:[], guide:1};
try { const v = JSON.parse(localStorage.getItem('pdg-exp')||'null'); if (v && Array.isArray(v.items)) exSt = Object.assign(exSt, v); } catch(e){}
const exSave = () => { try { localStorage.setItem('pdg-exp', JSON.stringify(exSt)); } catch(e){} };
const exHrs = h => Math.round((+h||0)*10)/10;
const exTot = () => { const t = Object.fromEntries(EXT_KEYS.map(k=>[k,0])); for (const x of exSt.items) t[x.t] = exHrs(t[x.t] + (+x.h||0)); return t; };
const exAll = () => exHrs(exSt.items.reduce((a,x)=>a+(+x.h||0),0));
const hTxt = n => (n===1 ? '1 hour' : n.toLocaleString('en-CA')+' hours');
function expCompare(s){
  const e = EXP[s.id]; if (!e) return [];
  const T = exTot();
  return e.items.map(it=>{
    const tot = T[it.t]||0, nm = EXT[it.t].toLowerCase(), lvw = it.lv==='req' ? 'required' : 'recommended';
    if (it.lv==='nr') return {it, st:'info', msg:'Not required.'};
    if (it.h){
      const extra = it.rh ? ' ('+it.rh+' recommended)' : '';
      if (tot>=it.h) return {it, st:'met', msg:'You have '+hTxt(tot)+', which meets the '+it.h+' '+lvw+extra+'.'};
      return {it, st: tot>0 ? 'part' : 'miss', msg:'You have '+tot+' of '+it.h+' '+lvw+' '+nm+' hours'+extra+'.'};
    }
    return tot>0 ? {it, st:'met', msg:'You have '+hTxt(tot)+' logged.'} : {it, st:'miss', msg:'None logged yet.'};
  });
}
const EXIC = {met:'check', part:'half', miss:'x', info:'info'};
function expCardLine(s){
  const e = EXP[s.id]; if (!e) return '';
  const chk = e.chk || EXP_CHECKED, src = e.src[0];
  const head = '<div class="sc-exp-h"><b>Experiences</b><a href="#experiences">Log experiences</a></div>';
  const foot = '<p class="checked sc-exp-src">Source: <a href="'+esc(src[1])+'" target="_blank" rel="noopener">'+esc(src[0])+'</a>, checked '+esc(chk)+'.</p>';
  if (!e.items.length) return '<div class="sc-exp">'+head+'<p class="sc-exp-none">'+(e.unclear ? 'Not confirmed. '+esc(e.note) : 'Not stated. '+esc(e.note||''))+'</p>'+foot+'</div>';
  return '<div class="sc-exp">'+head+'<ul>'+expCompare(s).map(c=>'<li class="ex-'+c.st+'"><span class="ic" aria-hidden="true">'+I[EXIC[c.st]]+'</span><div><b>'+esc(EXT[c.it.t])+': '+esc(EXLV[c.it.lv].toLowerCase())+(c.it.h ? ', '+c.it.h+' hours' : '')+'</b><span>'+esc(c.msg)+'</span></div></li>').join('')+'</ul>'
    + (e.partial ? '<p class="checked">Other experience types weren\u2019t rechecked.</p>' : '')+foot+'</div>';
}
const exDate = iso => { if (!iso) return ''; const [y,m,d] = iso.split('-').map(Number); return MON3[m-1]+' '+d+', '+y; };
function drawExpGuide(){
  if (!$('expTypes')) return;
  const on = ALL_S.filter(s=>isOn(cOf(s)) && EXP[s.id]);
  const lk = ([t,u]) => '<a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(t)+'</a>';
  $('expTypes').innerHTML = ['shadow','vol','res','work','lead','dex'].map(k=>{
    const L = on.filter(s=>EXP[s.id].items.some(it=>it.t===k)), none = on.filter(s=>!EXP[s.id].items.some(it=>it.t===k));
    const rows = L.map(s=>EXP[s.id].items.filter(it=>it.t===k).map(it=>'<li><span class="badge lv-'+it.lv+'">'+EXLV[it.lv]+(it.h ? ', '+it.h+' h' : '')+'</span><div><a href="#schools" data-card="'+s.id+'">'+esc(s.name)+'</a><span class="eg-c">'+esc(cOf(s))+'</span><p>'+esc(it.x)+' '+lk(EXP[s.id].src[0])+(EXP[s.id].chk ? ' (checked '+esc(EXP[s.id].chk)+')' : '')+'</p></div></li>').join('')).join('');
    return '<div class="eg-type"><h4>'+esc(EXT[k])+'</h4><p>'+esc(EXDESC[k])+'</p>'
      + '<details class="eg-sch"><summary>What schools say: '+L.length+' of '+on.length+' schools mention it</summary>'
      + (rows ? '<ul>'+rows+'</ul>' : '<p class="checked">None of the schools shown mention it.</p>')
      + (none.length ? '<p class="checked eg-none">Not stated by '+none.length+': '+none.map(s=>esc(s.name)+(EXP[s.id].unclear?' (not confirmed)':'')).join(', ')+'.</p>' : '')
      + '</details></div>';
  }).join('');
  const onC = CTY.filter(c=>HAS(c) && isOn(c));
  $('expCty').innerHTML = 'Showing schools in '+esc(onC.length ? onC.join(', ') : 'no countries')+'. <a href="#schools">Change countries</a>';
  $('expTips').innerHTML = EXP_TIPS.map(([h,t,src])=>'<li><b>'+esc(h)+'</b> '+esc(t)+' <span class="eg-src">'+src.map(lk).join(' \u00b7 ')+'</span></li>').join('');
  $('expAdvice').innerHTML = ADVICE.map(([t,ks])=>'<li>'+esc(t)+' <span class="eg-src">'+ks.map(k=>lk(ADV_SRC[k])).join(' \u00b7 ')+'</span></li>').join('');
}
let exEdit = null, exGone = null;
function drawExpLog(){
  if (!$('expList')) return;
  const T = exTot(), all = exAll();
  $('expTotals').innerHTML = '<div class="ex-all"><b>'+hTxt(all)+'</b> logged'+(exSt.items.length ? ' across '+exSt.items.length+' '+(exSt.items.length===1?'entry':'entries') : '')+'</div><ul class="ex-chips">'
    + EXT_KEYS.map(k=>'<li'+(T[k]?'':' class="zero"')+'><span>'+esc(EXT[k])+'</span><b>'+T[k]+' h</b></li>').join('')+'</ul>';
  const L = exSt.items.slice().sort((a,b)=>(b.s||'').localeCompare(a.s||''));
  $('expList').innerHTML = L.length ? L.map(x=>'<li class="ex-item"><div class="ex-main"><b>'+esc(x.place)+'</b><span>'+esc(EXT[x.t])+' \u00b7 '+esc(exDate(x.s))+' to '+esc(x.e ? exDate(x.e) : 'now')+' \u00b7 '+esc(hTxt(exHrs(x.h)))+'</span>'+(x.sup?'<span>Supervisor: '+esc(x.sup)+'</span>':'')+(x.note?'<p>'+esc(x.note)+'</p>':'')+'</div>'
      + '<div class="ex-act"><button type="button" class="btn btn-outline sm" data-exedit="'+esc(x.id)+'" aria-label="Edit '+esc(x.place)+'">Edit</button><button type="button" class="btn btn-ghost sm" data-exdel="'+esc(x.id)+'" aria-label="Delete '+esc(x.place)+'">Delete</button></div></li>').join('')
    : '<li class="card empty">No experiences yet. Add your first one above.</li>';
  $('expUndo').hidden = !exGone;
  if (exGone) $('expUndo').innerHTML = 'Deleted \u201c'+esc(exGone.x.place)+'\u201d. <button type="button" class="btn btn-outline sm" data-exundo>Undo</button>';
  if ($('expSum')) $('expSum').innerHTML = all ? '<b>'+hTxt(all)+' logged</b> in experiences. <span>See experiences</span>' : 'No experiences logged yet. <span>Log experiences</span>';
}
function exForm(x){
  const f = $('expForm'); exEdit = x ? x.id : null;
  f.t.value = x ? x.t : 'shadow'; f.place.value = x ? x.place : ''; f.s.value = x ? x.s : ''; f.e.value = x ? (x.e||'') : '';
  f.h.value = x ? x.h : ''; f.sup.value = x ? (x.sup||'') : ''; f.note.value = x ? (x.note||'') : '';
  $('expSubmit').textContent = x ? 'Save changes' : 'Add experience'; $('expCancel').hidden = false; $('expErr').textContent = '';
  $('expFormH').textContent = x ? 'Edit experience' : 'Add an experience';
}
$('expForm')?.addEventListener('submit', e=>{
  e.preventDefault(); const f = e.currentTarget, err = [];
  const v = {t:f.t.value, place:f.place.value.trim().slice(0,120), s:f.s.value, e:f.e.value, h:+f.h.value, sup:f.sup.value.trim().slice(0,80), note:f.note.value.trim().slice(0,300)};
  if (!v.place) err.push('Add the place or organization.');
  if (!v.s) err.push('Add a start date.');
  if (v.e && v.s && v.e < v.s) err.push('The end date is before the start date.');
  if (!(v.h>0) || v.h>10000) err.push('Add the hours, a number above 0.');
  if (err.length){ $('expErr').textContent = err.join(' '); return; }
  v.h = exHrs(v.h);
  if (exEdit){ const i = exSt.items.findIndex(x=>x.id===exEdit); if (i>=0) exSt.items[i] = Object.assign({id:exEdit}, v); }
  else exSt.items.push(Object.assign({id:'x'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}, v));
  exGone = null; exSave(); exForm(null); drawResults(); drawExpLog(); if (POP && POP.kind==='node'){ POP.from = $('expList'); POP.refind = null; popClose(); } else $('expList').focus?.();
});
$('expCancel')?.addEventListener('click', ()=>{ exForm(null); popClose(); });
$('expAddBtn')?.addEventListener('click', e=>expOpen(null, e.currentTarget));
document.addEventListener('click', e=>{
  const ed = e.target.closest && e.target.closest('[data-exedit]'); if (ed){ const x = exSt.items.find(y=>y.id===ed.dataset.exedit); if (x) expOpen(x, ed); return; }
  const dl = e.target.closest && e.target.closest('[data-exdel]'); if (dl){ const i = exSt.items.findIndex(y=>y.id===dl.dataset.exdel); if (i>=0){ exGone = {x:exSt.items[i], i}; exSt.items.splice(i,1); if (exEdit===exGone.x.id) exForm(null); exSave(); drawResults(); drawExpLog(); $('expUndo').querySelector('button')?.focus(); } return; }
  const un = e.target.closest && e.target.closest('[data-exundo]'); if (un && exGone){ exSt.items.splice(exGone.i, 0, exGone.x); exGone = null; exSave(); drawResults(); drawExpLog(); }
});
$('expGuide')?.addEventListener('toggle', e=>{ exSt.guide = e.currentTarget.open ? 1 : 0; exSave(); });
if ($('expGuide')) $('expGuide').open = !!exSt.guide;
