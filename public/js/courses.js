// My courses page: course search, picked courses, added courses, program loader.

// ---------- uOttawa course picker ----------
const CATNAME = Object.fromEntries(CATS.map(c=>[c.id,c.n]));
const LABCAT = Object.fromEntries(CATS.map(c=>[c.id,!!c.lab]));
const norm = t => t.toLowerCase().replace(/\s+/g,' ').trim();
function search(q){
  q = norm(q); if (!q) return [];
  const words = q.split(' '), qs = q.replace(/ /g,'');
  return UO.map(u=>{
    const code = u.code.toLowerCase(), fr = (u.fr||'').toLowerCase(), hay = norm(u.code+' '+(u.fr||'')+' '+u.title+' '+CATNAME[u.cat]);
    let score = -1;
    if (code.replace(' ','').startsWith(qs) || (fr && fr.replace(' ','').startsWith(qs))) score = 0;
    else if (words.every(w=>hay.includes(w))) score = 1;
    return {u, score};
  }).filter(x=>x.score>=0).sort((a,b)=>a.score-b.score || a.u.code.localeCompare(b.u.code)).slice(0,30).map(x=>x.u);
}
const yrText = u => u.now ? 'Former course, '+u.yrs+' catalogue, now '+u.now : (u.yrs.includes(' and ') ? 'In the '+u.yrs+' catalogues' : 'In the '+u.yrs+' catalogue');
const mapText = v => v.u.code+' counts as '+CATNAME[v.cat]+', '+short(v.w)+', '+(v.lab?'with lab':'no lab')+(v.cat==='biochem'&&v.up?', upper-year':'');
const wTxt = w => w===.5 ? '0.5' : String(w);
// Several codes at once: "BIO 1130, CHM 1311 BCH2333". Returns null unless there are two or more.
function parseCodes(q){
  const re = /([A-Za-z]{3})\s*-?\s*(\d{4})/g, codes = [];
  let m; while ((m = re.exec(q))) { const c = m[1].toUpperCase()+' '+m[2]; if (!codes.includes(c)) codes.push(c); }
  const bad = q.replace(re,' ').split(/[\s,;]+/).filter(t=>/\d/.test(t)).map(t=>t.toUpperCase());
  if (codes.length + bad.length < 2) return null;
  return {found: codes.filter(c=>UOBY[c]), miss: [...codes.filter(c=>!UOBY[c]), ...bad]};
}
function addMany(){
  const pc = parseCodes($('cq').value); if (!pc) return false;
  const r = lpAddCodes(pc.found, false);
  const names = pc.found.map(canon);
  $('cqMsg').textContent = (r.added ? 'Added '+r.added+' course'+(r.added>1?'s':'')+'.' : (pc.found.length ? 'No new courses added.' : 'None of those codes were found.'))
    + (r.had ? ' '+r.had+' '+(r.had>1?'were':'was')+' already on your list.' : '')
    + (pc.miss.length ? ' Couldn\u2019t find '+andList(pc.miss)+'. Check '+(pc.miss.length>1?'those codes':'that code')+', or count '+(pc.miss.length>1?'them':'it')+' under More options.' : '');
  $('cq').value = pc.miss.join(', '); optIdx = -1; drawOpts(); $('opts').hidden = true; $('cq').setAttribute('aria-expanded','false');
  return names;
}
function drawOpts(){
  const q = $('cq').value, box = $('opts');
  const pc = parseCodes(q);
  if (pc){
    optList = [];
    box.innerHTML = '<li class="opt-multi" role="presentation"><b>'+pc.found.length+' of '+(pc.found.length+pc.miss.length)+' codes found</b><ul>'
      + pc.found.map(c=>'<li>'+esc(UOBY[c].code)+' '+esc(UOBY[c].title)+'</li>').join('')
      + pc.miss.map(c=>'<li>'+esc(c)+': not found</li>').join('')
      + '</ul>'+(pc.found.length ? '<button type="button" class="btn btn-primary" data-addall="1">Add '+pc.found.length+' course'+(pc.found.length>1?'s':'')+'</button>' : '')+'</li>';
    box.hidden = false; $('cq').setAttribute('aria-expanded','true'); $('cq').setAttribute('aria-activedescendant','');
    return;
  }
  optList = search(q);
  if (!norm(q)){ box.hidden = true; $('cq').setAttribute('aria-expanded','false'); return; }
  const added = new Set(st.p.map(p=>p.code));
  box.innerHTML = optList.length ? optList.map((u,i)=>'<li class="opt'+(added.has(u.code)?' added':'')+'" role="option" id="opt-'+i+'" data-code="'+esc(u.code)+'" aria-selected="'+(i===optIdx)+'"><b>'+esc(u.code)+(u.fr?' <small style="font-weight:500;color:var(--muted-foreground)">/ '+esc(u.fr)+'</small>':'')+'</b><span>'+esc(u.title)+' \u00b7 '+esc(CATNAME[u.cat])+(u.unc?' (unclear)':'')+' \u00b7 '+esc(u.units)+' units = '+wTxt(u.w)+' \u00b7 '+(u.lab?'lab':'no lab')+' \u00b7 '+esc(u.now?'former course, '+u.yrs:u.yrs)+'</span><em>'+(added.has(u.code)?'Added':'Add')+'</em></li>').join('')
    : '<li class="opt-empty" role="presentation">We couldn\u2019t find that course. Use \u201cAdd a course that isn\u2019t listed\u201d for your GPA, or count it under More options.</li>';
  box.hidden = false; $('cq').setAttribute('aria-expanded','true');
  $('cq').setAttribute('aria-activedescendant', optIdx>=0 && optList[optIdx] ? 'opt-'+optIdx : '');
}
function addCourse(code){
  if (!UOBY[code]) return;
  $('cqMsg').textContent='';
  if (!st.p.some(p=>p.code===code)) st.p.push({code});
  $('cq').value=''; optIdx=-1; drawOpts(); drawPicked(); drawLP(); update(true); $('cq').focus();
}
const gOptsS = v => gOpts(v).replace('>No grade yet<','>Grade<');
function drawPicked(){
  $('picked').innerHTML = st.p.filter(p=>UOBY[p.code]).map(p=>{
    const v = pickView(p), u = v.u, id = u.code.replace(' ',''), C = esc(u.code);
    const bits = [p.t ? esc(p.t) : 'No term yet'];
    if (p.rep) bits.push('Repeated');
    if (noCredit(p)) bits.push('Not counted for schools');
    if (v.changed) bits.push('Changed by you'); else if (u.unc) bits.push('Category unclear');
    return '<div class="pk-row"><button type="button" class="pk-open" data-pkopen="'+C+'" aria-haspopup="dialog"><span class="pk-l1"><b>'+C+'</b><span>'+esc(u.title)+'</span></span>'
      + '<span class="pk-l2"><span class="pk-cat">'+esc(CATNAME[v.cat])+'</span><span>'+bits.join(' \u00b7 ')+'</span></span></button>'
      + '<select class="select pk-g" id="rg-'+id+'" data-gf="g" data-code="'+C+'" aria-label="Grade for '+C+'">'+gOptsS(p.g)+'</select></div>';
  }).join('');
  if (typeof POP!=='undefined' && POP && POP.kind==='course') popRender();
}
// What the course pop-up shows: how it counts, why, the other category, grade and term, and edit and remove.
function courseBody(p){
  const v = pickView(p), u = v.u, id = u.code.replace(' ',''), C = esc(u.code);
  return '<div class="pk pk-pop">'
    + '<p class="pk-facts">'+esc(p.units||u.units)+' units, so it counts as '+wTxt(p.units ? v.w : u.w)+' \u00b7 '+(u.lab?'Has a lab':'No lab')+'<br>'+esc(yrText(u))+(u.fr?' \u00b7 In French: '+esc(u.fr):'')+'</p>'
    + '<h3 class="pop-h3">How it counts</h3>'
    + '<div class="map">'+C+' counts as <i>'+esc(CATNAME[v.cat])+', '+short(v.w)+', '+(v.lab?'with lab':'no lab')+(v.cat==='biochem'&&v.up?', upper-year':'')+'</i>'+(v.changed?' (changed by you)':'')+'</div>'
    + (noCredit(p) ? '<div class="note">'+(p.g==='W' ? 'You withdrew from this course' : 'This course wasn\u2019t passed')+', so it doesn\u2019t count toward school requirements.</div>' : '')
    + (v.cat===u.cat ? '<div class="why">'+(u.unc?'<span class="tag">Unclear</span> The catalogue description doesn\u2019t make the topic clear, so it\u2019s under Other courses. ':'')+esc(u.why)+'.</div>' : '')
    + (u.alt && v.cat!==u.alt ? '<div class="alt">Could also count as '+esc(CATNAME[u.alt])+'.<button type="button" class="linkbtn" data-alt="'+C+'">Switch to '+esc(CATNAME[u.alt])+'</button></div>' : '')
    + (u.alt && v.cat===u.alt ? '<div class="alt">The catalogue sorting is '+esc(CATNAME[u.cat])+'.<button type="button" class="linkbtn" data-alt="'+C+'" data-back="1">Switch back</button></div>' : '')
    + (u.note && !v.changed ? '<div class="note">'+esc(u.note)+'</div>' : '')
    + '<h3 class="pop-h3">Grade and term</h3>'
    + '<div class="gr"><div><label for="g-'+id+'">Grade</label><select class="select" id="g-'+id+'" data-gf="g" data-code="'+C+'">'+gOpts(p.g)+'</select></div>'
      + '<div><label for="t-'+id+'">Term</label><select class="select" id="t-'+id+'" data-gf="t" data-code="'+C+'">'+tOpts(p.t)+'</select></div>'
      + '<label class="chk full"><button type="button" class="switch sm" role="switch" data-gf="rep" data-code="'+C+'" aria-checked="'+!!p.rep+'" aria-label="'+C+' is a repeated course"></button>Repeated course</label>'
      + (p.rep ? '<p class="sub">Add the earlier attempt too. The grade above is your latest one.</p><div><label for="g0-'+id+'">Earlier grade</label><select class="select" id="g0-'+id+'" data-gf="g0" data-code="'+C+'">'+gOpts(p.g0)+'</select></div>'
        + '<div><label for="t0-'+id+'">Earlier term</label><select class="select" id="t0-'+id+'" data-gf="t0" data-code="'+C+'">'+tOpts(p.t0)+'</select></div>' : '')
      + '</div>'
    + '<h3 class="pop-h3">Change how it counts</h3>'
    + '<div class="pk-edit"><div><label for="ec-'+id+'">Counts as</label><select class="select" id="ec-'+id+'" data-f="cat" data-code="'+C+'">'+CATS.map(c=>'<option value="'+c.id+'"'+(c.id===v.cat?' selected':'')+'>'+esc(c.n)+'</option>').join('')+'</select></div>'
      + '<div><label for="ew-'+id+'">Weight</label><select class="select" id="ew-'+id+'" data-f="w" data-code="'+C+'">'+[...new Set([.25,.5,1,1.5,u.w])].sort((a,b)=>a-b).map(x=>'<option value="'+x+'"'+(v.w===x?' selected':'')+'>'+wTxt(x)+'</option>').join('')+'</select></div>'
      + '<div class="full"><label class="chk"><button type="button" class="switch sm" role="switch" data-f="lab" data-code="'+C+'" aria-checked="'+v.lab+'" aria-label="'+C+' has a lab"></button>Has a lab</label>'
      + (v.cat==='biochem' ? '<label class="chk"><button type="button" class="switch sm" role="switch" data-f="up" data-code="'+C+'" aria-checked="'+v.up+'" aria-label="'+C+' is upper-year"></button>Upper-year</label>' : '')
      + (v.changed ? '<button type="button" class="linkbtn" data-reset="'+C+'">Use the catalogue details</button>' : '')
      + '</div></div>'
    + '<div class="pop-foot"><button type="button" class="btn btn-outline danger" data-rm="'+C+'">'+I.trash+'Remove '+C+'</button></div>'
    + '</div>';
}

// ---------- courses added for GPA only ----------
function drawX(){
  $('xcs').innerHTML = (st.x||[]).map((x,i)=>'<div class="pk-row"><button type="button" class="pk-open" data-xopen="'+i+'" aria-haspopup="dialog"><span class="pk-l1"><b>'+esc(x.n||'Added course')+'</b></span>'
    + '<span class="pk-l2"><span class="pk-cat">GPA only</span><span>'+esc(x.u||3)+' units \u00b7 '+(x.t ? esc(x.t) : 'No term yet')+(x.early ? ' \u00b7 Earlier attempt' : '')+'</span></span></button>'
    + '<select class="select pk-g" id="xrg-'+i+'" data-xf="g" data-i="'+i+'" aria-label="Grade for '+esc(x.n||'added course')+'">'+gOptsS(x.g)+'</select></div>').join('');
}
function xcForm(i){
  const x = (i==='new' ? null : st.x[+i]) || {n:'', u:3, g:'', t:''};
  return '<form class="xform" id="xForm" data-i="'+i+'" novalidate><div class="field"><label for="xfN">Course</label><input class="input" id="xfN" name="n" maxlength="80" autocomplete="off" placeholder="Like HIS 1110" value="'+esc(x.n||'')+'"></div>'
    + '<div class="xg"><div><label for="xfU">Units</label><select class="select" id="xfU" name="u">'+[...new Set([1.5,3,6,+x.u||3])].sort((a,b)=>a-b).map(v=>'<option value="'+v+'"'+(+x.u===v?' selected':'')+'>'+v+'</option>').join('')+'</select></div>'
    + '<div><label for="xfG">Grade</label><select class="select" id="xfG" name="g">'+gOpts(x.g)+'</select></div>'
    + '<div><label for="xfT">Term</label><select class="select" id="xfT" name="t">'+tOpts(x.t)+'</select></div></div>'
    + '<p class="cat-src" style="margin:12px 0 0">A course you add here counts toward your GPA only, not toward school requirements.</p>'
    + '<p class="ex-err" id="xfErr" role="alert"></p>'
    + '<div class="ef-act"><button type="submit" class="btn btn-primary">'+(i==='new' ? 'Add course' : 'Save changes')+'</button>'
    + (i==='new' ? '<button type="button" class="btn btn-ghost" data-popclose>Cancel</button>' : '<button type="button" class="btn btn-ghost danger" data-xdel="'+i+'">Remove this course</button>')+'</div></form>';
}
$('xAdd').addEventListener('click', e=>popOpen('xc', 'new', e.currentTarget, {focus:'#xfN'}));
$('xcs').addEventListener('change', e=>{ const el=e.target.closest('select[data-xf]'); if(!el) return; const x=st.x[+el.dataset.i]; if (!x) return; x.g = el.value; drawX(); update(true); document.getElementById(el.id)?.focus(); });
$('xcs').addEventListener('click', e=>{ const b=e.target.closest('[data-xopen]'); if(!b) return; const i=b.dataset.xopen; popOpen('xc', i, b, {focus:'#xfN', refind:()=>document.querySelector('[data-xopen="'+i+'"]')}); });

// ---------- load my program ----------
// lp is what the loader shows; st.lp is what the student last loaded (saved with their courses).
// Courses the loader adds carry src:'lp', so loading another program can replace them and keep courses added by hand.
const lp = {prog:'bhsc', coh:'cur', yrs:new Set()};
let lpOpen = false, lpPend = null;
const findPC = (pid, cid) => { const P = PROGRAMS.find(x=>x.id===pid); const C = P && P.cohorts.find(x=>x.id===cid); return P && C ? {P, C} : null; };
const lpNow = () => findPC(lp.prog, lp.coh);
const canon = c => UOBY[c]?.code || c;
const pShort = P => P.n.split(' (')[0];
const cShort = C => (/\(([^)]*)\)/.exec(C.n)||[,C.n])[1];
const yrList = ys => ys.length>1 ? 'years '+ys.slice(0,-1).join(', ')+' and '+ys.at(-1) : 'year '+ys[0];
const andList = a => a.length>1 ? a.slice(0,-1).join(', ')+' and '+a.at(-1) : a[0];
function lpSaved(){
  const v = st.lp; if (!v || typeof v!=='object') return null;
  const pc = findPC(v.prog, v.coh); if (!pc) return null;
  const yrs = (Array.isArray(v.yrs)?v.yrs:[]).map(Number).filter(y=>pc.C.lv[y]).sort();
  return yrs.length ? {...pc, yrs} : null;
}
function lpSync(){ // show the saved choice in the loader
  const v = lpSaved();
  if (v){ lp.prog = v.P.id; lp.coh = v.C.id; lp.yrs = new Set(v.yrs); }
  else { lp.prog = 'bhsc'; lp.coh = 'cur'; lp.yrs = new Set(); }
}
function drawLP(){
  const sv = lpSaved();
  if (!lpNow()) lpSync();
  const {P, C} = lpNow(), have = new Set(st.p.map(p=>canon(p.code)));
  $('lpNow').hidden = !sv;
  if (sv) $('lpNowTxt').innerHTML = '<b>Loaded:</b> '+esc(pShort(sv.P))+', '+esc(cShort(sv.C))+', '+esc(yrList(sv.yrs));
  $('lpForm').hidden = !!sv && !lpOpen;
  $('lpChange').setAttribute('aria-expanded', String(!sv || lpOpen));
  $('lpKeep').hidden = !(sv && lpOpen);
  $('lpProg').innerHTML = PROGRAMS.map(x=>'<option value="'+x.id+'"'+(x.id===lp.prog?' selected':'')+'>'+esc(x.n)+'</option>').join('');
  $('lpCoh').innerHTML = P.cohorts.map(x=>'<option value="'+x.id+'"'+(x.id===lp.coh?' selected':'')+'>'+esc(x.n)+'</option>').join('');
  $('lpSrc').innerHTML = esc(C.says)+' It doesn\u2019t say which start year each set applies to, so check which one your uoZone or academic advisor shows. <a href="'+esc(C.url)+'" target="_blank" rel="noopener">Program page</a>, checked '+esc(C.chk||UO_CHECKED)+'.'+oldTag(C.chk||UO_CHECKED);
  $('lpYears').innerHTML = '<legend>Years you finished or are taking</legend>' + Object.keys(C.lv).map(y=>{
    const on = lp.yrs.has(+y);
    return '<button type="button" class="yr" data-yr="'+y+'" aria-pressed="'+on+'">Year '+y+' <i>'+C.lv[y].length+' course'+(C.lv[y].length===1?'':'s')+'</i></button>';
  }).join('');
  $('lpAdd').disabled = !lp.yrs.size;
  const chips = list => list.map(c=>!UOBY[c] ? '<span class="chip off" title="Not in this site\u2019s course list">'+esc(c)+' (not in list)</span>'
    : '<button type="button" class="chip" data-addc="'+esc(c)+'"'+(have.has(canon(c))?' disabled aria-label="'+esc(c)+' added"':' aria-label="Add '+esc(c)+'"')+'>'+esc(c)+(have.has(canon(c))?' \u2713':'')+'</button>').join('');
  const cp = sv || {P, C};
  $('lpChoicesD').hidden = !sv;
  $('lpChoices').innerHTML = 'Also part of '+esc(pShort(cp.P))+'. Tap a course to add it.<ul>'
    + cp.C.ch.map(ch=>'<li>'+esc(ch.t)+(ch.c ? (ch.c.length>6 ? '<details><summary class="linkbtn" style="display:inline-flex;align-items:center">Show the '+ch.c.length+' courses</summary><div>'+chips(ch.c)+'</div></details>' : '<div>'+chips(ch.c)+'</div>') : '')+'</li>').join('')
    + '</ul>';
}
// Adds codes to the student's list. fromLp marks them as loaded. Returns counts and the codes not in the course list.
function lpAddCodes(codes, fromLp){
  let added = 0, had = 0; const miss = [];
  for (const c of codes){
    const u = UOBY[c]; if (!u) { if (!miss.includes(c)) miss.push(c); continue; }
    if (st.p.some(p=>canon(p.code)===u.code)) { had++; continue; }
    st.p.push(fromLp ? {code:u.code, src:'lp'} : {code:u.code}); added++;
  }
  drawPicked(); update(true); drawLP();
  return {added, had, miss};
}
const lpLoaded = () => st.p.filter(p=>p.src==='lp');
function lpDo(replace){
  const {P, C} = lpNow(), ys = [...lp.yrs].sort(), codes = ys.flatMap(y=>C.lv[y]||[]);
  const sv = lpSaved(), same = sv && sv.P.id===P.id && sv.C.id===C.id;
  let removed = 0;
  if (replace){
    const keep = new Set(codes.map(canon));
    const before = st.p.length;
    st.p = st.p.filter(p=>p.src!=='lp' || keep.has(canon(p.code)));
    removed = before - st.p.length;
    if (editing && !st.p.some(p=>p.code===editing)) editing = null;
  }
  st.lp = {prog:P.id, coh:C.id, yrs: same && !replace ? [...new Set([...sv.yrs, ...ys])].sort() : ys};
  lpOpen = false; lpPend = null; $('lpAsk').hidden = true;
  const r = lpAddCodes(codes, true);
  $('lpMsg').textContent = (removed ? 'Removed '+removed+' course'+(removed>1?'s':'')+' from your earlier program. ' : '')
    + (r.added ? 'Added '+r.added+' required course'+(r.added>1?'s':'') : 'No new courses added')
    + ' for '+yrList(ys)+' of '+pShort(P)+'.'+(r.had ? ' '+r.had+' '+(r.had>1?'were':'was')+' already on your list.' : '')
    + (r.miss.length ? ' '+andList(r.miss)+(r.miss.length>1?' aren\u2019t':' isn\u2019t')+' in this site\u2019s course list, so '+(r.miss.length>1?'they weren\u2019t':'it wasn\u2019t')+' added.' : '')
    + (r.added ? ' Now add your grades below.' : '');
  $('lpChange').focus();
}
$('lpProg').addEventListener('change', e=>{ lp.prog=e.target.value; lp.coh='cur'; lp.yrs.clear(); $('lpMsg').textContent=''; $('lpAsk').hidden=true; drawLP(); $('lpProg').focus(); });
$('lpCoh').addEventListener('change', e=>{ lp.coh=e.target.value; lp.yrs.clear(); $('lpMsg').textContent=''; $('lpAsk').hidden=true; drawLP(); $('lpCoh').focus(); });
$('lpYears').addEventListener('click', e=>{
  const b = e.target.closest('[data-yr]'); if (!b) return;
  const y = +b.dataset.yr; lp.yrs.has(y) ? lp.yrs.delete(y) : lp.yrs.add(y);
  $('lpAsk').hidden = true; drawLP(); document.querySelector('[data-yr="'+y+'"]')?.focus();
});
$('lpChange').addEventListener('click', ()=>{ lpOpen = true; lpSync(); $('lpMsg').textContent=''; drawLP(); $('lpProg').focus(); });
$('lpKeep').addEventListener('click', ()=>{ lpOpen = false; $('lpAsk').hidden = true; lpSync(); drawLP(); $('lpChange').focus(); });
$('lpAdd').addEventListener('click', ()=>{
  if (!lp.yrs.size) return;
  const {P, C} = lpNow(), sv = lpSaved(), old = lpLoaded();
  if (sv && (sv.P.id!==P.id || sv.C.id!==C.id) && old.length){
    // A different program or requirement set: ask before replacing the courses the loader added.
    $('lpAsk').innerHTML = '<p>You last loaded '+esc(pShort(sv.P))+' ('+esc(cShort(sv.C))+'). Load my program added '+old.length+' course'+(old.length>1?'s':'')+' that '+(old.length>1?'are':'is')+' still on your list. Replace '+(old.length>1?'them':'it')+' with '+esc(pShort(P))+'\u2019s courses? Courses you added yourself stay either way, and so do grades on courses both programs share.</p>'
      + '<div class="lp-row"><button type="button" class="btn btn-primary" data-lpask="replace">Replace them</button><button type="button" class="btn btn-outline" data-lpask="keep">Keep both</button><button type="button" class="btn btn-ghost" data-lpask="cancel">Cancel</button></div>';
    $('lpAsk').hidden = false; $('lpAsk').querySelector('button').focus();
    return;
  }
  lpDo(false);
});
$('lpAsk').addEventListener('click', e=>{
  const b = e.target.closest('[data-lpask]'); if (!b) return;
  const k = b.dataset.lpask;
  if (k==='cancel'){ $('lpAsk').hidden = true; $('lpAdd').focus(); return; }
  lpDo(k==='replace');
});
$('lpChoices').addEventListener('click', e=>{
  const b = e.target.closest('[data-addc]'); if (!b || b.disabled) return;
  const code = b.dataset.addc, r = lpAddCodes([code], false);
  $('lpMsg').textContent = r.added ? 'Added '+code+'.' : code+' is already on your list.';
  document.querySelector('[data-addc="'+code+'"]')?.focus();
});
