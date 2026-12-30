// Shared helpers and icons, the student's saved entries, and the category counters.

// ---------- rendering ----------
const esc = v => String(v??'').replace(/[&<>"']/g, ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const I = {
  check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
  x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  half:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M5 12h14"/></svg>',
  flask:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6L5 19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2l-5-10V3"/></svg>',
  info:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 16v-5M12 8h.01"/></svg>',
  chev:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  ext:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M9 7h8v8"/></svg>',
  minus:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 12h14"/></svg>',
  plus:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  pen:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="m13.5 6.5 4 4"/></svg>',
  trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  alert:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>'
};
const ICON = {met:I.check, approx:I.check, part:I.half, nolab:I.flask, miss:I.x, info:I.info, qc:I.info, rec:I.info};
const BADGE = {
  match:['b-match','You match',I.check],
  check:['b-check','Matches, with notes',I.check],
  gaps:['b-gaps',null,I.half],
  qc:['b-qc','Quebec college needed',I.info]
};
const RANK = {match:0, check:1, gaps:2, qc:3};

let st = JSON.parse(JSON.stringify(BLANK));
let editing = null, optIdx = -1, optList = [];
let filter = 'all';
const open = new Set();
const $ = id => document.getElementById(id);

function save(){
  try { localStorage.setItem('pdg-v2', JSON.stringify(st)); } catch(e){}
}
function load(){
  try { const v = JSON.parse(localStorage.getItem('pdg-v2')); if (v && v.c) return v; } catch(e){}
  return null;
}

function drawCourses(){
  $('catCounts').innerHTML = CATS.map(c=>{
    const v = +st.c[c.id] || 0;
    const ext = [];
    if (c.lab && v>0) ext.push('<label class="chk"><button type="button" class="switch sm" role="switch" data-lab="'+c.id+'" aria-checked="'+(!!st.l[c.id])+'" aria-label="'+esc(c.n)+' included a lab"></button>Included a lab</label>');
    if (c.upper && v>0) ext.push('<label class="chk"><button type="button" class="switch sm" role="switch" data-up="1" aria-checked="'+(!!st.up)+'" aria-label="Some biochemistry was upper-year"></button>Some was upper-year</label>');
    return '<div class="course'+(v>0?' on':'')+'"><div class="cn" id="cn-'+c.id+'">'+esc(c.n)+'</div>'
      + '<div class="stepper" role="group" aria-labelledby="cn-'+c.id+'"><button type="button" data-d="-1" data-c="'+c.id+'" aria-label="Less '+esc(c.n)+'"'+(v<=0?' disabled':'')+'>'+I.minus+'</button><output aria-live="polite">'+short(v)+'</output><button type="button" data-d="1" data-c="'+c.id+'" aria-label="More '+esc(c.n)+'"'+(v>=6?' disabled':'')+'>'+I.plus+'</button></div>'
      + (c.h?'<div class="ch">'+esc(c.h)+'</div>':'')
      + (ext.length?'<div class="extra">'+ext.join('')+'</div>':'')
      + '</div>';
  }).join('');
}

function syncFields(){
  $('gpa').value = st.gpa; $('pct').value = st.pct; $('yrs').value = st.yrs;
  $('dec').setAttribute('aria-checked', !!st.dec);
  $('exTop').hidden = $('exMid').hidden = $('exCourses').hidden = !st.ex;
  const any = hasInput(st);
  document.body.classList.toggle('has-input', any); // the first-visit steps show only without it
  $('summary').hidden = $('toSchools').hidden = !any;
  $('startCard').hidden = $('schPrompt').hidden = any;
  $('pickEmpty').hidden = st.p.length + st.x.length > 0;
  $('schAct').textContent = any ? 'See deadlines' : 'Add my courses';
  $('schAct').href = any ? '#deadlines' : '#courses';
  const used = [st.gpa!=='', st.pct!=='', st.dec, Object.values(st.c).some(v=>+v>0)].filter(Boolean).length;
  $('moreUse').textContent = used ? used+' in use' : '';
}
// Opens "More options" on My courses at one field: gpa, pct, dec or catCounts.
function openMore(id){
  $('moreOpt').open = true;
  if (curPage!=='courses') window.location.hash = 'courses';
  setTimeout(()=>{ const el = $(id); el.scrollIntoView({behavior:'instant', block:'center'}); (id==='catCounts' ? el.querySelector('button:not([disabled])') : el).focus({preventScroll:true}); }, 120);
}
document.addEventListener('click', e=>{
  const m = e.target.closest && e.target.closest('[data-more-opt]'); if (m){ e.preventDefault(); popCloseAll(true); openMore(m.dataset.moreOpt); return; }
  if (e.target.closest && e.target.closest('[data-pick-cty]')) $('ctyD').open = true;
});
