// Results, school cards and the "See details" pop-up content.

let results = [];
// Country groups the student has opened on the Schools page.
const grpOpen = new Set();
document.addEventListener('toggle', e=>{ const k = e.target.dataset && e.target.dataset.grp; if (k) e.target.open ? grpOpen.add(k) : grpOpen.delete(k); }, true);
const INTL_NOTE = 'We list general dentistry programs that the Commission on Dental Accreditation of Canada (CDAC) treats as accredited for a licence in Canada, which includes US programs accredited by CODA. US schools are here only if they take Canadian or international applicants and accept the Canadian DAT, or publish at least 3 such admits a year. We can\u2019t score schools abroad because they use different grade scales and entry routes.';
// List or map view on the Schools page.
function setSchView(v){
  const map = v==='map'; $('map').hidden = !map; $('schList').hidden = map;
  for (const b of $('svTabs').children) b.setAttribute('aria-pressed', b.dataset.sv===v);
  if (map && mode==='globe' && G){ const m = $('mapView'); G.width(m.clientWidth).height(m.clientHeight); }
  if (map && mode==='flat' && $('pinG')) $('pinG').innerHTML = flatPins();
  if (!map) showChanges();
}
$('svTabs').addEventListener('click', e=>{ const b = e.target.closest('[data-sv]'); if (b) setSchView(b.dataset.sv); });
function drawResults(){
  const E = eff(st);
  results = SCHOOLS.map(s=>({s, r:evalSchool(s, E)}));
  const sorted = results.slice().sort((a,b)=>RANK[a.r.state]-RANK[b.r.state] || SCHOOLS.indexOf(a.s)-SCHOOLS.indexOf(b.s));
  const n = k => results.filter(x=>x.r.state===k).length;
  const matched = n('match')+n('check');
  $('sumBig').innerHTML = matched+'<small>of 10</small>';
  $('sumCap').textContent = matched===1 ? 'Canadian school you match' : 'Canadian schools you match';
  $('sumSplit').innerHTML = [['match','var(--ok)'],['check','#7ba98f'],['gaps','var(--gap)'],['qc','#a9a197']].map(([k,c])=>'<b style="width:'+(n(k)*10)+'%;background:'+c+'"></b>').join('');
  $('sumList').innerHTML = sorted.map(({s,r})=>'<li><a href="#s-'+s.id+'" data-go="'+s.id+'"><span class="dot d-'+r.state+'"></span><span class="nm">'+esc(s.name)+'</span><span class="st">'+esc(stLabel(r))+'</span></a></li>').join('');

  const shown = sorted.filter(x=> filter==='all' || (filter==='match' ? /match|check/.test(x.r.state) : x.r.state==='gaps' || x.r.state==='qc'));
  const ca = isOn('Canada'), abroad = CTY.filter(c=>c!=='Canada' && isOn(c) && HAS(c));
  $('tabs').hidden = !ca;
  if (!ca && abroad.length===1) grpOpen.add(abroad[0]);
  const none = filter==='match' ? 'No matches yet. The other schools show what\u2019s missing.' : filter==='gaps' ? 'No gaps at any Canadian school.' : 'No schools to show.';
  let ch = ca ? '<h3 class="cty-h">Canada</h3>'+(shown.length ? '<div class="cards">'+shown.map(card).join('')+'</div>' : '<p class="empty">'+none+'</p>') : '';
  if (abroad.length) ch += '<div class="abroad"><h3 class="cty-h">Schools abroad</h3><p class="soft">Their degrees count toward a licence in Canada. We list their rules but can\u2019t score them for you.</p>'
    + '<details class="lm" data-grp="note"'+(grpOpen.has('note')?' open':'')+'><summary>Learn more</summary><p>'+INTL_NOTE+'</p></details>'
    + abroad.map(c=>{ const L = INTL.filter(x=>x.country===c); return '<details class="grp" data-grp="'+esc(c)+'"'+(grpOpen.has(c)?' open':'')+'><summary>'+esc(c)+' <span>'+L.length+' school'+(L.length===1?'':'s')+'</span></summary><div class="cards">'+L.map(intlCard).join('')+'</div></details>'; }).join('')+'</div>';
  $('cards').innerHTML = ch || '<p class="empty">No countries are turned on. Choose one under Countries above.</p>';
  const onC = CTY.filter(c=>HAS(c) && isOn(c)), allC = CTY.filter(HAS);
  $('ctyNow').textContent = 'Countries: '+(onC.length===allC.length ? 'all' : onC.length ? onC.join(', ') : 'none');
  if (typeof drawMap==='function') drawMap();
  drawDeadlines();
  drawTests();
  drawExpGuide();
  drawUoGpa(E);
  if (typeof POP!=='undefined' && POP && POP.kind==='school') popRender();
  showChanges();
}
function stLabel(r){ return r.state==='gaps' ? (r.gaps+' gap'+(r.gaps>1?'s':'')) : BADGE[r.state][1]; }

function row(st2, l, why, note){
  return '<li class="req s-'+st2+'"><span class="ic" aria-hidden="true">'+ICON[st2]+'</span><div class="rt"><b>'+esc(l)+'</b><span>'+esc(why)+(note?' \u00b7 '+esc(note):'')+'</span></div></li>';
}
// Seats open to someone from Ontario (Canadian schools) or Canada (schools abroad).
function seatOf(s){
  if (SEATS[s.id]) return SEATS[s.id];
  if (s.pending) return {lv:'np', n:'Not checked yet', t:''};
  const v = ((s.rows||[]).find(r=>/^Seats for|applicants and admits$/.test(r[0]))||['',''])[1];
  return s.seat || {lv:'np', n:'Not published', t:v.replace(/^(Not published|No count published)\.\s*/, '')};
}
function seatBox(s, full){
  const x = seatOf(s), ca = !s.country;
  return '<div class="seat seat-'+x.lv+'"><span>Seats open to '+(ca ? 'Ontario residents' : 'Canadians')+'</span><b>'+esc(x.n)+'</b>'+(x.t ? '<p>'+esc(x.t)+'</p>' : '')
    + (full && ca ? '<p>'+(x.q ? '<strong>Quebec residents:</strong> '+esc(x.q) : 'Schools go by your home province, not your university.')+'</p><p class="checked">Seats checked '+esc(x.chk||SEATS_CHECKED)+oldTag(x.chk||SEATS_CHECKED)+'</p>' : '')+'</div>';
}
function card({s, r}){
  const b = BADGE[r.state], miss = missList(r), W = [];
  if (s.qc && !st.dec) W.push(['qc', s.qcNote, 'dec', 'I have a DEC']);
  if (s.stale) W.push(['w', 'Page may not reflect fall 2027 entry yet']);
  for (const t of conflictNotes(s.d.unclear)) W.push(['w', 'Conflicting dates: '+t]);
  W.push(...expReqW(s));
  return '<article class="card school sc-c" id="s-'+s.id+'">'
   + '<div class="sc-top"><div><h4>'+esc(s.name)+'</h4><p>'+esc(GEO[s.id][0])+'</p></div>'
   + '<span class="badge '+b[0]+'">'+b[2]+esc(stLabel(r))+'</span></div>'
   + seatBox(s)
   + (miss.length ? '<p class="sc-miss">'+I.x+'<span><b>Missing:</b> '+esc(miss.join(', '))+'</span></p>' : '')
   + warnHTML(W)
   + '<ul class="sc-key">'+gpaKey(s, r)+dlKey(s)+'</ul>'
   + cardChk(s)
   + detBtn(s)
   + '</article>';
}
// Full details for the "See details" pop-up.
function schoolBody(s, r){
  const b = BADGE[r.state], pc = Math.round(r.met/r.total*100), barCls = r.state==='gaps'?'g':r.state==='qc'?'q':'', d = s.d;
  const reqs = r.R.map(x=>row(x.s, x.l, x.why, x.s==='met'||x.s==='rec'?'':x.note)).join('');
  const dl = [['Minimum grade and timing',d.grade],['Which courses count',d.count],['Admissions test',d.test],['Other steps',d.other],['All seats',d.seats],['Application window',d.when],['Cycle the page describes',d.cycle]]
    .map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('');
  return '<div class="sd-top"><span class="badge '+b[0]+'">'+b[2]+esc(stLabel(r))+'</span><span class="sc-meta"><span>'+esc(s.prov)+' \u00b7 '+esc(s.prog)+'</span><a href="'+esc(s.src[0][1])+'" target="_blank" rel="noopener">Official page</a></span></div>'
   + (s.stale?'<span class="badge b-stale">'+I.alert+'Page may not reflect fall 2027 entry yet</span>':'')
   + '<div class="prog"><div class="bar"><i class="'+barCls+'" style="width:'+pc+'%"></i></div>'+r.met+' of '+r.total+' met</div>'
   + (s.qc && !st.dec ? '<div class="qc-note">'+esc(s.qcNote)+'</div>' : '')
   + '<h3 class="pop-h3">Seats for uOttawa students</h3>'+seatBox(s, 1)
   + '<h3 class="pop-h3">Requirements</h3>'
   + '<ul class="reqs">'+reqs+'<li class="req-sep" aria-hidden="true"></li>'
   + row(r.gs==='approx'?'approx':r.gs, 'GPA', r.gw, s.gpa.avg)
   + row(r.ys, 'Years of study', r.yw)
   + '</ul>'
   + cardTests(s)
   + expCardLine(s)
   + '<h3 class="pop-h3">Dates in this guide</h3>'+schoolDates(s)
   + '<h3 class="pop-h3">School details and sources</h3>'
   + '<div class="det"><dl>'+dl+'</dl>'
   + '<div class="gpa-how"><b>How this school calculates GPA</b>'+esc(GM[s.id].how)+(GM[s.id].here?' '+esc(GM[s.id].here):'')+(GM[s.id].calc||GM[s.id].est?'':' '+esc(NOPUB)+' for uOttawa grades, so no number is shown.')
   + '<div class="srcs">'+GM[s.id].src.map(([t,u])=>'<a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(t)+I.ext+'</a>').join('')+'</div><div class="checked" style="margin-top:6px">Checked '+esc(GM[s.id].chk||GPA_CHECKED)+oldTag(GM[s.id].chk||GPA_CHECKED)+'</div></div>'
   + '<div class="unclear"><b>Unclear or still changing</b>'+esc(d.unclear)+'</div>'
   + '<div class="srcs">'+s.src.map(([t,u])=>'<a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(t)+I.ext+'</a>').join('')+'</div>'
   + '<div class="checked">Last checked '+esc(mainChk(s))+', from the school\u2019s own pages'+oldTag(mainChk(s))+'</div></div>';
}
const detBtn = s => '<button type="button" class="btn btn-outline sc-det" data-det="'+s.id+'" aria-haspopup="dialog">See details<span class="sr"> for '+esc(s.name)+'</span></button>';
const missList = r => r.R.filter(x=>!x.rec && /part|miss|nolab/.test(x.s)).map(x=>x.l+(x.s==='nolab'?' (needs a lab)':x.s==='part'?' (partly)':''))
  .concat(r.gs==='miss' ? ['GPA'] : [], r.ys==='miss' ? ['Years of study'] : []);
const conflictNotes = t => (String(t||'').match(/[^.]+\.(?=\s|$)/g)||[]).map(x=>x.trim()).filter(x=>/\bconflict|\bboth\b.+\band\b/i.test(x));
// Required experiences that aren't logged yet stay visible on the card.
const expReqW = s => expCompare(s).filter(c=>c.it.lv==='req' && c.st!=='met').map(c=>['w', c.it.h ? c.msg : EXT[c.it.t]+' is required. '+c.msg]);
const warnHTML = W => W.length ? '<ul class="sc-warn">'+W.map(([k,t,opt,lab])=>'<li'+(k==='qc'?' class="qc"':'')+'>'+I.alert+'<span>'+esc(t)+(opt ? ' <a href="#courses" data-more-opt="'+opt+'">'+esc(lab)+'</a>' : '')+'</span></li>').join('')+'</ul>' : '';
function gpaKey(s, r){
  const G = s.gpa, m = GM[s.id], cg = calcGPA(s, st), g = parseFloat(st.gpa), p = parseFloat(st.pct);
  let mine = null;
  if (m.calc && cg.n) mine = cg.gpa.toFixed(2);
  else if (G.none || G.cr) mine = '';
  else if (r.est) return estKey(s, r.est);
  else if (G.pctOnly) mine = !isNaN(p) ? p+'% average (you typed)' : null;
  else if (!isNaN(p) && G.pct) mine = p+'% average';
  else if (!isNaN(g)) mine = g.toFixed(2)+' (the GPA you typed)';
  const cls = r.gs==='miss' ? 'k-bad' : (r.gs==='met'||r.gs==='approx') ? 'k-ok' : '';
  return '<li class="'+cls+'"><span>GPA</span><div>'+(mine===''
    ? '<b>'+esc(G.t)+'</b>'
    : '<b>'+(mine===null ? '<a href="#courses">Add your grades</a>' : esc(mine)+(r.gs==='miss' ? ', below the minimum' : r.gs==='met' ? ', meets the minimum' : r.gs==='approx' ? ', likely meets it' : ''))+'</b><small>'+esc(G.t)+'</small>'+(mine===null && m.est ? typeLink(G) : ''))+'</div></li>';
}
const typeLink = G => '<small><a href="#courses" data-more-opt="'+(G.pctOnly ? 'pct' : 'gpa')+'">Type '+(G.pctOnly ? 'an average' : 'a GPA')+' instead</a></small>';
// An estimate says so, and never shows a firm pass.
function estKey(s, e){
  const say = e.sci ? 'but your higher sciences are '+(e.sci==='low' ? 'likely below the minimum' : 'too close to tell') : {ok:'likely meets the minimum', low:'likely below the minimum', close:'too close to tell'}[e.lv];
  return '<li class="'+(e.need ? '' : {ok:'k-ok', low:'k-bad', close:'k-warn'}[e.lv])+'"><span>GPA</span><div><b>'+esc(e.need ? 'No estimate yet' : e.txt+', '+say)+'</b><small>'
    + (e.need ? esc(e.need)+(e.need===NEED_TERMS ? ' <a href="#courses">Go to My courses</a>' : '') : 'Estimate from your grades.')+'</small><small>'+esc(s.gpa.t)+'</small>'+typeLink(s.gpa)+'</div></li>';
}
const nextDl = s => { const t = todayD(), L = DL.filter(x=>x && x.s===s.id);
  return {up: L.filter(x=>x.d && pd(x.e||x.d) >= t).sort((a,b)=>a.d.localeCompare(b.d))[0], un: L.filter(x=>!x.d)}; };
function dlKey(s){
  const nd = nextDl(s); let v, cls = '', sm = '';
  if (nd.up){ v = dlWhen(nd.up)+': '+nd.up.t; if (nd.un.length) sm = nd.un.length+' more date'+(nd.un.length>1?'s':'')+' not confirmed'; }
  else if (nd.un.length){ const x = nd.un[0]; v = x.when+': '+x.t; cls = 'k-warn'; sm = 'Year not confirmed'+(nd.un.length>1 ? ', plus '+(nd.un.length-1)+' more date'+(nd.un.length>2?'s':'')+' like this' : ''); }
  else if (s.nodates || s.pending) return '';
  else v = 'No upcoming dates in this guide';
  return '<li class="'+cls+'"><span>Next date</span><div><b>'+esc(v)+'</b>'+(sm ? '<small class="warn">'+esc(sm)+'</small>' : '')+'</div></li>';
}
function schoolDates(s){
  const t = todayD(), L = DL.filter(x=>x && x.s===s.id).sort((a,b)=>(a.d||'9').localeCompare(b.d||'9'));
  if (!L.length) return '<p class="checked">No dates for this school in this guide'+(s.nodates ? ', because its 2028 dates aren\u2019t posted yet' : '')+'.</p>';
  return '<ul class="sd-dates">'+L.map(x=>{ const past = x.d && pd(x.e||x.d) < t;
    return '<li'+(past?' class="past"':'')+'><b>'+esc(dlWhen(x))+'</b>: '+esc(x.t)+(past?' (passed)':'')+(x.y?'<small>'+esc(x.y)+'</small>':'')+(x.w?'<small class="warn">Year not confirmed. '+esc(x.w)+'</small>':'')+'</li>'; }).join('')
    + '</ul><p class="checked" style="margin:0"><a href="#deadlines">See all deadlines</a></p>';
}

function update(){
  save(); syncFields(); drawResults();
}
