// Tests page.

const TLAB = {req:['Required','The school requires this test.'], acc:['Accepted','The school takes this test or another one.'], ns:['A DAT is required, version not stated','The school asks for the DAT but doesn\u2019t say which one.'], no:['Not used','The school says it doesn\u2019t use or accept this test.'], nm:['Not mentioned on the pages checked','That doesn\u2019t mean the school doesn\u2019t use it. Check its official page.']};
const TCARD = {req:'required', acc:'accepted', no:'not used', ns:'version not stated'};
function tText(s, k){
  if (!s.country) return k==='casper' ? (/casper/i.test(s.d.test) ? s.d.test : /casper/i.test(s.d.other) ? s.d.other : '') : s.d.test;
  const row = (s.rows||[]).find(r=>r[0]==='Admissions test');
  if (k==='casper') { const c = (s.rows||[]).find(r=>/casper/i.test(r[1])); return c ? c[1] : ''; }
  return row ? row[1] : '';
}
function cardTests(s){
  const parts = TKEYS.map(k=>[k, ttOf(s,k)]).filter(([,v])=>v!=='nm');
  if (!parts.length) return '<p class="sc-tests"><b>Tests</b>None of the <a href="#tests">three tests on the Tests page</a> is mentioned.</p>';
  return '<p class="sc-tests"><b>Tests</b>'+parts.map(([k,v])=>'<span><a href="#tests-'+k+'">'+esc(TESTS.find(t=>t.id===k).name)+'</a> '+esc(TCARD[v])+'</span>').join('')+'</p>';
}
const tDates = k => DL.filter(x=>x.tl && (x.tl.includes(k) || (x.tl.includes('dat') && k!=='casper')) && isOn(cOf(SBY[x.s])));
const TLINK = {dat:['#tests-compare','About the DAT'], cdat:['#tests-cdat','About the Canadian DAT'], adat:['#tests-adat','About the American DAT'], casper:['#tests-casper','About Casper']};
const dlTl = x => x.tl ? '<span class="dl-tl">'+x.tl.map(k=>'<a href="'+TLINK[k][0]+'">'+TLINK[k][1]+'</a>').join(' \u00b7 ')+'</span>' : '';
const dlWhen = x => x.when || (MON3[pd(x.d).getMonth()]+' '+pd(x.d).getDate()+', '+pd(x.d).getFullYear());
function drawTests(){
  if (!$('testsBody')) return;
  const on = ALL_S.filter(s=>isOn(cOf(s)));
  const onC = CTY.filter(c=>HAS(c) && isOn(c));
  const lk = (l, cls) => '<div class="srcs'+(cls?' '+cls:'')+'">'+l.map(([t,u])=>'<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+esc(t)+I.ext+'</a>').join('')+'</div>';
  const val = v => Array.isArray(v) ? '<ul>'+v.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>' : esc(v);
  const res = r => '<li class="res"><div class="res-top"><a href="'+esc(r.u)+'" target="_blank" rel="noopener noreferrer nofollow">'+esc(r.n)+I.ext+'</a><span class="badge '+(r.p==='Free'?'b-free':'b-intl')+'">'+(r.p==='Free'?'Free':r.p==='Cost not stated'?'Cost not stated':'Paid')+'</span>'+(r.rec?'<span class="badge b-rec">Recommended by students</span>':'')+'</div>'
    + '<p class="res-meta">'+esc(r.ty)+(r.p==='Free'||r.p==='Cost not stated'?'':' \u00b7 '+esc(r.p)+(/\d/.test(r.p)?', checked '+TESTS_CHECKED:''))+'</p><p>'+esc(r.l)+'</p></li>';
  const built = $('testsBody').dataset.built;
  const dyn = TESTS.map(t=>{
    const groups = ['req','acc','ns','no','nm'].map(g=>[g, on.filter(s=>ttOf(s,t.id)===g)]).filter(([,L])=>L.length);
    const dates = tDates(t.id);
    const sch = groups.map(([g,L])=>'<div class="tg"><h5>'+esc(TLAB[g][0])+' <span>('+L.length+')</span></h5><p class="checked">'+esc(TLAB[g][1])+'</p>'
      + (g==='nm' ? '<p class="tg-nm">'+L.map(s=>'<a href="#schools" data-card="'+s.id+'">'+esc(dlNm(s))+'</a>').join(', ')+'</p>'
        : '<ul class="tg-list">'+L.map(s=>{ const tx = tText(s,t.id); return '<li><a href="#schools" data-card="'+s.id+'">'+esc(s.name)+'</a><span class="tg-c">'+esc(cOf(s))+'</span>'+(tx?'<p>'+esc(tx)+'</p>':'')+lk(s.src.slice(0,3),'sm')+'</li>'; }).join('')+'</ul>')
      + '</div>').join('');
    const grp = (g, h) => { const L = t.res.filter(r=>r.g===g); return L.length ? '<h5>'+h+'</h5><ul class="res-list">'+L.map(res).join('')+'</ul>' : ''; };
    const dd = (dates.length ? 'Dates in this guide: '+dates.map(x=>esc(SBY[x.s].name)+': '+esc(x.t)+', '+esc(dlWhen(x))).join('; ')+'. <a href="#deadlines">See all deadlines</a>. ' : '')+'Each school sets its own date, so check its page.';
    const sb = '<p class="cty-now">Showing '+esc(onC.length ? onC.join(', ') : 'no countries')+'. <a href="#schools" data-pick-cty>Change countries</a></p>' + (on.length ? '<div class="tgs">'+sch+'</div>' : '<p class="checked">No countries are turned on.</p>');
    if (built){ $('tdt-'+t.id).innerHTML = dd; $('tsch-'+t.id).innerHTML = sb; return ''; }
    const fact = ([k,v]) => '<div><dt>'+esc(k)+'</dt><dd>'+val(v)+'</dd></div>', top = ['What it is','Length','How to register'];
    const fold = (h, body) => '<details class="fold"><summary>'+h+'</summary>'+body+'</details>';
    return '<section class="tst card" id="tests-'+t.id+'" aria-labelledby="th-'+t.id+'" hidden>'
      + '<div class="tst-head"><div><h3 id="th-'+t.id+'">'+esc(t.name)+'</h3><p>Run by '+esc(t.by)+'</p></div><button type="button" class="btn btn-primary" data-pracopen="'+t.id+'" aria-haspopup="dialog">Start practice</button></div>'
      + '<dl class="tst-dl">'+t.rows.filter(x=>top.includes(x[0])).map(fact).join('')+'</dl>'
      + fold('Cost, scoring and other facts', '<dl class="tst-dl">'+t.rows.filter(x=>!top.includes(x[0])).map(fact).join('')+'</dl>')
      + fold('Schools and dates', '<p class="tst-p" id="tdt-'+t.id+'">'+dd+'</p><div id="tsch-'+t.id+'">'+sb+'</div>')
      + fold('Study resources', (t.resNote ? '<p class="checked">'+esc(t.resNote)+'</p>' : '')
        + grp('official','Official materials') + grp('free','Free') + grp('paid','Paid'))
      + fold('Official sources', lk(t.src))
      + '<p class="checked">'+esc(PRAC_L[t.id][1])+'</p>'
      + '<p class="checked">Last checked '+TESTS_CHECKED+', from official pages.'+oldTag(TESTS_CHECKED)+'</p>'
      + '</section>';
  }).join('');
  if (!built){ $('testsBody').innerHTML = dyn; $('testsBody').dataset.built = '1'; for (const t of TESTS) drawPrac(t.id); drawPrac('mmi'); }
  drawMmiSchools();
}
// The Tests page shows one test at a time.
let curTest = 'casper';
function showTest(k){
  curTest = $('tests-'+k) ? k : 'casper';
  for (const el of document.querySelectorAll('.tst')) el.hidden = el.id!=='tests-'+curTest;
  for (const a of document.querySelectorAll('.tst-jump a')) a.getAttribute('href')==='#tests-'+curTest ? a.setAttribute('aria-current','true') : a.removeAttribute('aria-current');
}
