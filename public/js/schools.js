// Results, school cards and the "See details" pop-up content.

let results = [];
function drawResults(){
  const E = eff(st);
  results = SCHOOLS.map(s=>({s, r:evalSchool(s, E)}));
  const sorted = results.slice().sort((a,b)=>RANK[a.r.state]-RANK[b.r.state] || SCHOOLS.indexOf(a.s)-SCHOOLS.indexOf(b.s));
  const n = k => results.filter(x=>x.r.state===k).length;
  const matched = n('match')+n('check');
  $('sumBig').innerHTML = matched+'<small>of 10</small>';
  $('sumCap').textContent = matched===1 ? 'Canadian school you match' : 'Canadian schools you match';
  $('sumSplit').innerHTML = [['match','var(--ok)'],['check','#7ba98f'],['gaps','var(--accent)'],['qc','#a9a197']].map(([k,c])=>'<b style="width:'+(n(k)*10)+'%;background:'+c+'"></b>').join('');
  $('sumList').innerHTML = sorted.map(({s,r})=>'<li><a href="#s-'+s.id+'" data-go="'+s.id+'"><span class="dot d-'+r.state+'"></span><span class="nm">'+esc(s.name)+'</span><span class="st">'+esc(stLabel(r))+'</span></a></li>').join('');

  const shown = sorted.filter(x=> filter==='all' || (filter==='match' ? /match|check/.test(x.r.state) : x.r.state==='gaps' || x.r.state==='qc'));
  const ca = isOn('Canada'), abroad = CTY.filter(c=>c!=='Canada' && isOn(c) && HAS(c));
  $('tabs').hidden = !ca; $('intlNote').hidden = true;
  $('schoolsH').textContent = ca && !abroad.length ? 'Canadian dental schools' : !ca && abroad.length===1 ? 'Dental schools in '+(abroad[0]==='United States'?'the United States':abroad[0]) : 'Dental schools';
  let ch = ca ? (abroad.length ? '<h4 class="cty-h">Canada</h4>' : '') + (shown.length ? shown.map(card).join('') : '<div class="card empty">No schools here yet. Try adding courses.</div>') : '';
  if (abroad.length) ch += '<p class="intl-note cty-h" style="margin:8px 0 0;font:400 13px/1.45 var(--body)">'+esc($('intlNote').textContent)+'</p>' + abroad.map(c=>'<h4 class="cty-h">'+esc(c)+'</h4>'+INTL.filter(x=>x.country===c).map(intlCard).join('')).join('');
  $('cards').innerHTML = ch || '<div class="card empty">No countries are turned on. Turn one on above.</div>';
  const onC = CTY.filter(c=>HAS(c) && isOn(c));
  $('ctyNow').innerHTML = 'Showing '+esc(onC.length ? onC.join(', ') : 'no countries')+'. <a href="#schools">Change countries</a>';
  if (typeof drawMap==='function') drawMap();
  drawDeadlines();
  drawTests();
  drawExpGuide();
  drawUoGpa(E);
  if (typeof POP!=='undefined' && POP && POP.kind==='school') popRender();
}
function stLabel(r){ return r.state==='gaps' ? (r.gaps+' gap'+(r.gaps>1?'s':'')) : BADGE[r.state][1]; }

function row(st2, l, why, note){
  return '<li class="req s-'+st2+'"><span class="ic" aria-hidden="true">'+ICON[st2]+'</span><div class="rt"><b>'+esc(l)+'</b><span>'+esc(why)+(note?' \u00b7 '+esc(note):'')+'</span></div></li>';
}
function card({s, r}){
  const b = BADGE[r.state], miss = missList(r), W = [];
  if (s.qc && !st.dec) W.push(['qc', s.qcNote]);
  if (s.stale) W.push(['w', 'Page may not reflect fall 2027 entry yet']);
  for (const t of conflictNotes(s.d.unclear)) W.push(['w', 'Conflicting dates: '+t]);
  W.push(...expReqW(s));
  const seats = /resident|Manitobans|Maritime|citizen|very unlikely/i.test(s.d.seats) ? s.d.seats : '';
  return '<article class="card school sc-c" id="s-'+s.id+'">'
   + '<div class="sc-top"><div><h4>'+esc(s.name)+'</h4><p>'+esc(schLoc(s))+'</p></div>'
   + '<span class="badge '+b[0]+'">'+b[2]+esc(stLabel(r))+'</span></div>'
   + warnHTML(W)
   + (miss.length ? '<p class="sc-miss"><b>Missing:</b> '+esc(miss.join(', '))+'.</p>' : '')
   + '<ul class="sc-key">'+gpaKey(s, r)+dlKey(s)+(seats ? '<li><span>Seats</span><div>'+esc(seats)+'</div></li>' : '')+'</ul>'
   + detBtn(s)
   + '</article>';
}
// Full details for the "See details" pop-up.
function schoolBody(s, r){
  const b = BADGE[r.state], pc = Math.round(r.met/r.total*100), barCls = r.state==='gaps'?'g':r.state==='qc'?'q':'', d = s.d;
  const reqs = r.R.map(x=>row(x.s, x.l, x.why, x.s==='met'||x.s==='rec'?'':x.note)).join('');
  const dl = [['Minimum grade and timing',d.grade],['Which courses count',d.count],['Admissions test',d.test],['Other steps',d.other],['Seats and residency',d.seats],['Application window',d.when],['Cycle the page describes',d.cycle]]
    .map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('');
  return '<div class="sd-top"><span class="badge '+b[0]+'">'+b[2]+esc(stLabel(r))+'</span><span class="sc-meta"><span>'+esc(s.prov)+' \u00b7 '+esc(s.prog)+'</span><a href="'+esc(s.src[0][1])+'" target="_blank" rel="noopener">Official page</a></span></div>'
   + (s.stale?'<span class="badge b-stale">'+I.alert+'Page may not reflect fall 2027 entry yet</span>':'')
   + '<div class="prog"><div class="bar"><i class="'+barCls+'" style="width:'+pc+'%"></i></div>'+r.met+' of '+r.total+' met</div>'
   + (s.qc && !st.dec ? '<div class="qc-note">'+esc(s.qcNote)+'</div>' : '')
   + '<h3 class="pop-h3">Requirements</h3>'
   + '<ul class="reqs">'+reqs+'<li class="req-sep" aria-hidden="true"></li>'
   + row(r.gs==='approx'?'approx':r.gs, 'GPA', r.gs==='approx' ? (r.gw.startsWith(NOPUB) ? NOPUB+', so this uses the GPA you typed. ' : '')+'Likely meets. '+s.gpa.t : r.gw, s.gpa.avg)
   + row(r.ys, 'Years of study', r.yw)
   + '</ul>'
   + cardTests(s)
   + expCardLine(s)
   + '<h3 class="pop-h3">Dates in this guide</h3>'+schoolDates(s)
   + '<h3 class="pop-h3">School details and sources</h3>'
   + '<div class="det"><dl>'+dl+'</dl>'
   + '<div class="gpa-how"><b>How this school calculates GPA</b>'+esc(GM[s.id].how)+(GM[s.id].here?' '+esc(GM[s.id].here):'')+(GM[s.id].calc?'':' '+esc(NOPUB)+' for uOttawa grades, so no number is shown.')
   + '<div class="srcs">'+GM[s.id].src.map(([t,u])=>'<a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(t)+I.ext+'</a>').join('')+'</div><div class="checked" style="margin-top:6px">Checked '+GPA_CHECKED+'</div></div>'
   + '<div class="unclear"><b>Unclear or still changing</b>'+esc(d.unclear)+'</div>'
   + '<div class="srcs">'+s.src.map(([t,u])=>'<a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(t)+I.ext+'</a>').join('')+'</div>'
   + '<div class="checked">Last checked '+esc(fmtDate(CHECKED[s.id]))+', from the school\u2019s own pages</div></div>';
}
const schLoc = s => { const l = (GEO[s.id] && GEO[s.id][0]) || s.prov || s.country; return String(s.prog||'').includes(l) ? s.prog : l+' \u00b7 '+s.prog; };
const detBtn = s => '<button type="button" class="btn btn-outline sc-det" data-det="'+s.id+'" aria-haspopup="dialog">See details<span class="sr"> for '+esc(s.name)+'</span></button>';
const missList = r => r.R.filter(x=>!x.rec && /part|miss|nolab/.test(x.s)).map(x=>x.l+(x.s==='nolab'?' (needs a lab)':x.s==='part'?' (partly)':''))
  .concat(r.gs==='miss' ? ['GPA'] : [], r.ys==='miss' ? ['Years of study'] : []);
const conflictNotes = t => (String(t||'').match(/[^.]+\.(?=\s|$)/g)||[]).map(x=>x.trim()).filter(x=>/\bconflict|\bboth\b.+\band\b/i.test(x));
// Required experiences that aren't logged yet stay visible on the card.
const expReqW = s => expCompare(s).filter(c=>c.it.lv==='req' && c.st!=='met').map(c=>['w', c.it.h ? c.msg : EXT[c.it.t]+' is required. '+c.msg]);
const warnHTML = W => W.length ? '<ul class="sc-warn">'+W.map(([k,t])=>'<li'+(k==='qc'?' class="qc"':'')+'>'+(k==='qc'?I.info:I.alert)+'<span>'+esc(t)+'</span></li>').join('')+'</ul>' : '';
function gpaKey(s, r){
  const G = s.gpa, m = GM[s.id], cg = calcGPA(s, st), g = parseFloat(st.gpa), p = parseFloat(st.pct);
  let mine = null;
  if (m.calc && cg.n) mine = cg.gpa.toFixed(2)+' by '+m.short+'\u2019s method';
  else if (G.none || G.cr) mine = '';
  else if (G.pctOnly) mine = !isNaN(p) ? p+'% average' : null;
  else if (!isNaN(p) && G.pct) mine = p+'% average';
  else if (!isNaN(g)) mine = g.toFixed(2)+' (the GPA you typed)';
  const cls = r.gs==='miss' ? 'k-bad' : (r.gs==='met'||r.gs==='approx') ? 'k-ok' : '';
  return '<li class="'+cls+'"><span>GPA</span><div>'+(mine===''
    ? '<b>'+esc(G.t)+'</b>'
    : '<b>'+esc(mine===null ? 'Not entered yet' : mine)+'</b><small>'+(r.gs==='miss' ? 'Below the minimum. ' : r.gs==='met' ? 'Meets the minimum. ' : r.gs==='approx' ? 'Likely meets. ' : '')+esc(G.t)+'</small>')+'</div></li>';
}
const nextDl = s => { const t = todayD(), L = DL.filter(x=>x && x.s===s.id);
  return {up: L.filter(x=>x.d && pd(x.e||x.d) >= t).sort((a,b)=>a.d.localeCompare(b.d))[0], un: L.filter(x=>!x.d)}; };
function dlKey(s){
  const nd = nextDl(s); let v, cls = '', sm = '';
  if (nd.up){ v = dlWhen(nd.up)+': '+nd.up.t; if (nd.un.length) sm = nd.un.length+' more date'+(nd.un.length>1?'s':'')+' without a confirmed year'; }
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
