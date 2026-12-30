// Practice boxes and timers.

const shuffle = a => { const b = a.slice(); for (let i=b.length-1; i>0; i--){ const j = Math.floor(Math.random()*(i+1)); [b[i],b[j]] = [b[j],b[i]]; } return b; };
const fmtT = s => Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
// Timers keep time from the clock, so they stay right if the phone screen sleeps.
const TIMERS = {};
function timerHTML(id, secs, label){ return '<div class="ptimer" id="tm-'+id+'" data-secs="'+secs+'"><span class="pt-l">'+esc(label)+'</span><svg class="pt-r" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17"/><circle class="pt-a" cx="20" cy="20" r="17" pathLength="100"/></svg><b class="pt-v" role="timer" aria-live="off">'+fmtT(secs)+'</b><button type="button" class="btn btn-outline sm" data-tm="'+id+'">Start</button><button type="button" class="btn btn-ghost sm" data-tmr="'+id+'">Reset</button></div>'; }
// The ring shows the share of time left.
const tmRing = (el, left) => { el.querySelector('.pt-a').style.strokeDashoffset = 100 - 100*left/el.dataset.secs; };
function tmTick(id){
  const t = TIMERS[id], el = $('tm-'+id); if (!t || !el){ if (t) clearInterval(t.iv); delete TIMERS[id]; return; }
  const left = Math.max(0, Math.ceil((t.end - Date.now())/1000)); el.querySelector('.pt-v').textContent = fmtT(left);
  tmRing(el, Math.max(0, (t.end - Date.now())/1000));
  if (!left){ clearInterval(t.iv); delete TIMERS[id]; el.classList.add('done'); el.querySelector('[data-tm]').textContent = 'Start'; el.querySelector('.pt-v').setAttribute('aria-live','polite'); el.querySelector('.pt-v').textContent = 'Time\u2019s up'; el.dispatchEvent(new CustomEvent('timeup', {bubbles:true})); }
}
function tmToggle(id){
  const el = $('tm-'+id); if (!el) return; const b = el.querySelector('[data-tm]');
  if (TIMERS[id]){ const t = TIMERS[id]; clearInterval(t.iv); el.dataset.left = Math.max(0, Math.ceil((t.end-Date.now())/1000)); delete TIMERS[id]; b.textContent = 'Resume'; return; }
  const left = el.dataset.left ? +el.dataset.left : +el.dataset.secs; if (!left) return;
  el.classList.remove('done'); el.querySelector('.pt-v').setAttribute('aria-live','off');
  TIMERS[id] = {end:Date.now()+left*1000, iv:setInterval(()=>tmTick(id), 250)}; b.textContent = 'Pause'; tmTick(id);
}
function tmReset(id){ const el = $('tm-'+id); if (TIMERS[id]){ clearInterval(TIMERS[id].iv); delete TIMERS[id]; } if (!el) return; tmRing(el, +el.dataset.secs); delete el.dataset.left; el.classList.remove('done'); el.querySelector('.pt-v').textContent = fmtT(+el.dataset.secs); el.querySelector('[data-tm]').textContent = 'Start'; }
const tmClear = root => { for (const id of Object.keys(TIMERS)) if (!document.getElementById('tm-'+id) || root.contains(document.getElementById('tm-'+id))){ clearInterval(TIMERS[id].iv); delete TIMERS[id]; } };
document.addEventListener('visibilitychange', ()=>{ for (const id of Object.keys(TIMERS)) tmTick(id); });
// practice state
const PR = {casper:null, cdat:null, adat:null, mmi:null};
const PR_NOTE = '<p class="pr-note">Quick practice only. Use the study resources on this page for real prep.</p>';
const prHead = (id, h) => '<div class="pr-head"><h4>'+esc(h)+'</h4><div class="pr-btns"><button type="button" class="btn btn-outline sm" data-prnew="'+id+'">New questions</button><button type="button" class="btn btn-ghost sm" data-prstart="'+id+'">Start over</button></div></div>'+PR_NOTE;
function prNew(id){
  if (id==='casper') PR.casper = {set:shuffle(CASPER_Q).slice(0,3), done:{}, txt:{}};
  else if (id==='mmi') PR.mmi = {set:shuffle(MMI_Q).slice(0,3), ans:300};
  else { const D = DAT_SET[id], must = D.secs.map(s=>({...shuffle(DAT_Q[s])[0], s})); const rest = shuffle(D.secs.flatMap(s=>DAT_Q[s].map(q=>({...q, s})))).filter(q=>!must.some(m=>m.q===q.q));
    PR[id] = {set:shuffle(must.concat(rest.slice(0, D.n-must.length))).map(q=>{ const ord = shuffle(q.o.map((_,i)=>i)); return {...q, o:ord.map(i=>q.o[i]), a:ord.indexOf(q.a)}; }), i:0, picks:[]}; }
}
function prStart(id){
  if (!PR[id]) return prNew(id);
  if (id==='casper'){ PR.casper.done = {}; PR.casper.txt = {}; }
  else if (id!=='mmi'){ PR[id].i = 0; PR[id].picks = []; }
}
function csBlock(i){
  const P = PR.casper, c = P.set[i];
  return '<div class="pr-q" id="csq-'+i+'"><p class="pr-s"><b>Scenario '+(i+1)+'.</b> '+esc(c.s)+'</p><ol>'+c.q.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>'
    + (P.done[i] ? '' : timerHTML('cs'+i, 210, 'Time to answer'))
    + '<label class="sr" for="cst'+i+'">Your answer to scenario '+(i+1)+'</label><textarea class="input pr-txt" id="cst'+i+'" data-cst="'+i+'" rows="4" placeholder="Type your answer">'+esc(P.txt[i]||'')+'</textarea>'
    + (P.done[i] ? '<div class="pr-look" role="status"><b>What a strong response usually considers</b><ul>'+CASPER_LOOK.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><p><b>For this scenario:</b> '+esc(c.k)+'</p></div>'
      : '<button type="button" class="btn btn-primary sm" data-csdone="'+i+'">I\u2019m done</button>')+'</div>';
}
function csDone(i){ const P = PR.casper; if (!P || P.done[i]) return; P.done[i] = 1; tmReset('cs'+i); const el = $('csq-'+i); if (el){ const ta = el.querySelector('textarea'); if (ta) P.txt[i] = ta.value; el.outerHTML = csBlock(i); } }
function drawPrac(id){
  const box = $('prac-'+id); if (!box) return; if (!PR[id]) prNew(id); tmClear(box);
  const P = PR[id];
  if (id==='casper'){
    box.innerHTML = prHead(id, 'Are you ready? Casper practice')
      + '<p class="pr-sub">Read each scenario, start the timer and type your answer. Casper\u2019s typed section gives 3.5 minutes for two questions per scenario, so the timer matches that. There\u2019s no single right answer, so nothing is scored.</p>'
      + P.set.map((c,i)=>csBlock(i)).join('');
    return;
  }
  if (id==='mmi'){
    box.innerHTML = prHead(id, 'MMI practice')
      + '<p class="pr-sub">Pick a prompt, use the 2-minute timer to plan, then answer out loud with the answer timer. Times vary by school, so you can change the answer time. Nothing is scored.</p>'
      + '<div class="pr-len"><label for="mmiLen">Answer time</label><select class="select" id="mmiLen" data-mmilen>'+[180,300,420].map(v=>'<option value="'+v+'"'+(v===P.ans?' selected':'')+'>'+(v/60)+' minutes</option>').join('')+'</select></div>'
      + P.set.map((q,i)=>'<div class="pr-q"><p class="pr-s"><b>Prompt '+(i+1)+'.</b> '+esc(q)+'</p><div class="pr-tms">'+timerHTML('mp'+i, 120, 'Think')+timerHTML('ma'+i, P.ans, 'Answer')+'</div></div>').join('')
      + '<div class="pr-look"><b>A simple way to structure an answer</b><ol>'+MMI_TIPS.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol></div>';
    return;
  }
  const name = TESTS.find(t=>t.id===id).name, n = P.set.length;
  if (P.i >= n){
    const sc = P.picks.filter((p,j)=>p===P.set[j].a).length;
    box.innerHTML = prHead(id, 'Are you ready? '+name+' practice')+'<div class="pr-end" role="status"><b>'+sc+' of '+n+'</b> right.<p>'+P.set.map((q,j)=>'<span class="pr-dot '+(P.picks[j]===q.a?'ok':'no')+'" title="'+esc(SECT[q.s])+'"></span>').join('')+'</p><p class="checked">Try New questions for a different set, or Start over to redo these.</p></div>';
    return;
  }
  const q = P.set[P.i], pk = P.picks[P.i], ans = pk!==undefined;
  box.innerHTML = prHead(id, 'Are you ready? '+name+' practice')
    + '<p class="pr-sub">'+n+' quick questions from the '+esc(name)+'\u2019s sections: '+esc(DAT_SET[id].secs.map(s=>SECT[s]).join(', '))+'.</p>'
    + '<div class="pr-q"><p class="pr-meta">Question '+(P.i+1)+' of '+n+' \u00b7 '+esc(SECT[q.s])+'</p><p class="pr-s" id="pq-'+id+'">'+esc(q.q)+'</p>'
    + '<div class="pr-opts" role="group" aria-labelledby="pq-'+id+'">'+q.o.map((o,j)=>'<button type="button" class="pr-opt'+(ans ? (j===q.a ? ' right' : j===pk ? ' wrong' : '') : '')+'" data-pick="'+id+':'+j+'"'+(ans?' disabled':'')+'>'+esc(o)+'</button>').join('')+'</div>'
    + (ans ? '<div class="pr-fb '+(pk===q.a?'ok':'no')+'" role="status"><b>'+(pk===q.a?'Right.':'Not quite.')+'</b> '+esc(q.e)+'</div><button type="button" class="btn btn-primary sm" data-prnext="'+id+'">'+(P.i+1<n?'Next question':'See my score')+'</button>' : '')
    + '</div>';
}
function drawMmiSchools(){
  const el = $('mmiSchools'); if (!el) return;
  const txt = s => s.country ? (s.rows||[]).map(r=>r[1]).join(' ') : s.d.other;
  const on = ALL_S.filter(s=>isOn(cOf(s)));
  const L = on.filter(s=>/\bMMI\b|multiple mini/i.test(txt(s)));
  const lk = ([t,u]) => '<a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(t)+I.ext+'</a>';
  const onC = CTY.filter(c=>HAS(c) && isOn(c));
  el.innerHTML = '<p class="cty-now">Showing '+esc(onC.length ? onC.join(', ') : 'no countries')+'. <a href="#schools" data-pick-cty>Change countries</a></p>'
    + (L.length ? '<ul class="tg-list">'+L.map(s=>{ const m = s.country ? ((s.rows||[]).find(r=>/\bMMI\b|multiple mini/i.test(r[1]))||['',''])[1] : s.d.other; return '<li><a href="#schools" data-card="'+s.id+'">'+esc(s.name)+'</a><span class="tg-c">'+esc(cOf(s))+'</span><p>'+esc(m)+'</p><div class="srcs sm">'+s.src.slice(0,2).map(lk).join('')+'</div></li>'; }).join('')+'</ul>'
      : '<p class="checked">None of the schools shown mention an MMI.</p>')
    + '<p class="checked">Found by searching each school\u2019s details in this guide for an MMI. Other schools use panel, structured or video interviews, or none; see each school card.</p>';
}
document.addEventListener('click', e=>{
  const g = (a) => e.target.closest && e.target.closest('['+a+']');
  let b;
  if ((b = g('data-tm'))) return tmToggle(b.dataset.tm);
  if ((b = g('data-tmr'))) return tmReset(b.dataset.tmr);
  if ((b = g('data-prnew'))){ const id = b.dataset.prnew; prNew(id); drawPrac(id); $('prac-'+id).querySelector('[data-prnew]')?.focus(); return; }
  if ((b = g('data-prstart'))){ const id = b.dataset.prstart; prStart(id); drawPrac(id); $('prac-'+id).querySelector('[data-prstart]')?.focus(); return; }
  if ((b = g('data-csdone'))){ const i = +b.dataset.csdone; csDone(i); $('csq-'+i)?.querySelector('.pr-look')?.setAttribute('tabindex','-1'); $('csq-'+i)?.querySelector('.pr-look')?.focus(); return; }
  if ((b = g('data-pick'))){ const [id, j] = b.dataset.pick.split(':'); const P = PR[id]; if (P.picks[P.i]===undefined){ P.picks[P.i] = +j; drawPrac(id); $('prac-'+id).querySelector('[data-prnext]')?.focus(); } return; }
  if ((b = g('data-prnext'))){ const id = b.dataset.prnext; PR[id].i++; drawPrac(id); ($('prac-'+id).querySelector('.pr-opt') || $('prac-'+id).querySelector('[data-prnew]'))?.focus(); return; }
});
document.addEventListener('input', e=>{ const t = e.target.closest && e.target.closest('[data-cst]'); if (t && PR.casper) PR.casper.txt[+t.dataset.cst] = t.value; });
document.addEventListener('change', e=>{ const t = e.target.closest && e.target.closest('[data-mmilen]'); if (t && PR.mmi){ PR.mmi.ans = +t.value; drawPrac('mmi'); $('mmiLen')?.focus(); } });
document.addEventListener('timeup', e=>{ const m = /^tm-cs(\d+)$/.exec(e.target.id||''); if (m) setTimeout(()=>csDone(+m[1]), 1200); });
