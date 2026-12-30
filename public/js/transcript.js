// Transcript import on My courses: choose a PDF or paste text, check the list, then add the courses.
// Everything happens in the browser. The file and text are never sent or saved, and are dropped as soon as they're read.

const TR_PDF = '/vendor/pdfjs-6.5.438/'; // loaded only when a student picks a PDF
const TR_PRIV = 'Your transcript is read on your device only. It\u2019s never uploaded or stored. You can remove your name and student number first if you like.';
const TR_HAND = 'You can paste the text instead, or close this and add your courses by hand.';
let TR = null; // {step:'start'|'busy'|'check'|'ask', rows, checks, err}
let trRun = 0; // closing the pop-up or starting over cancels a read in progress

// ---------- reading the file ----------
class TrError extends Error {}
async function pdfText(file){
  if (/^image\//.test(file.type)) throw new TrError('That\u2019s a picture, so there\u2019s no text to read.');
  if (file.size > 15e6) throw new TrError('That file is too big to be a transcript.');
  const data = new Uint8Array(await file.arrayBuffer());
  if (!new TextDecoder('latin1').decode(data.subarray(0, 1024)).includes('%PDF-')) throw new TrError('That file isn\u2019t a PDF.');
  let lib;
  try { lib = await import(TR_PDF+'pdf.min.mjs'); lib.GlobalWorkerOptions.workerSrc = TR_PDF+'pdf.worker.min.mjs'; }
  catch(e){ throw new TrError('This browser couldn\u2019t open the PDF reader.'); }
  const task = lib.getDocument({data, isEvalSupported:false, verbosity:0});
  try {
    const doc = await task.promise, out = [];
    for (let n=1; n<=Math.min(doc.numPages, 30); n++){
      const {items} = await (await doc.getPage(n)).getTextContent(), rows = [];
      // Put words that sit at the same height back on one line, left to right.
      for (const i of items){
        if (!i.str || !i.str.trim()) continue;
        const x = i.transform[4], y = i.transform[5];
        let r = rows.find(r=>Math.abs(r.y-y)<2.5); if (!r) rows.push(r = {y, w:[]});
        r.w.push({x, s:i.str});
      }
      out.push(...rows.sort((a,b)=>b.y-a.y).map(r=>r.w.sort((a,b)=>a.x-b.x).map(w=>w.s).join(' ')));
    }
    return out.join('\n');
  } catch(e){
    throw new TrError(e && e.name==='PasswordException' ? 'That PDF is locked with a password.' : 'We couldn\u2019t open that PDF. It may be damaged.');
  } finally { task.destroy(); }
}
async function trFile(file){
  const run = ++trRun; TR = {step:'busy'}; trDraw('#trBusy');
  let text = '', err = '';
  try { text = await pdfText(file); if (!text.trim()) err = 'This PDF looks like a scanned image, so there\u2019s no text to read.'; }
  catch(e){ err = e instanceof TrError ? e.message : 'We couldn\u2019t read that file.'; }
  if (run!==trRun || !TR) return;
  err ? trFail(err) : trRead(text);
}
function trFail(msg, pasted){ TR = {step:'start', err:msg+' '+(pasted ? 'Or close this and add your courses by hand.' : TR_HAND)}; trDraw('#trErr'); }
function trRead(text, pasted){
  const {rows, checks} = parseTranscript(text);
  if (!rows.some(r=>r.code)) return trFail(pasted ? 'We couldn\u2019t find any uOttawa courses in that text. Copy the whole transcript, including the course codes and grades.' : 'We couldn\u2019t find any uOttawa courses. This may not be a uOttawa transcript, or its layout is different.', pasted);
  const seen = new Set();
  TR = {step:'check', checks, rows:rows.map(r=>{
    const sy = TR_SYM[r.sym], u = UOBY[r.code], term = TERMS.includes(r.term) ? r.term : '';
    const row = {code:r.code, title:r.title, units:r.units || u?.units || 3, uq:!r.units && !u, term, old:r.term && !term ? r.term : '',
      g:sy ? sy.g : r.sym, note:sy?.note || '', noTerm:!!sy?.noTerm, miss:!r.sym, bad:!!r.bad, on:!sy?.skip};
    if (r.zero && !u){ row.on = false; row.uq = false; row.note = 'Passed, with no units. It doesn\u2019t affect your GPA, so it\u2019s left out.'; }
    const key = [r.code,r.term,r.sym,r.units].join('|');
    if (r.code && seen.has(key)){ row.on = false; row.note = 'Listed twice in the same term, so the second one is left out.'; } seen.add(key);
    return row;
  })};
  trDraw('t');
}

// ---------- the list to check ----------
const trKey = r => canon(r.code) || r.title;
const TR_FAIL = ['E','F','NS'];
// The attempts at one course that will be added, oldest first. A withdrawn attempt isn't a repeat.
const trTries = r => TR.rows.map((x,i)=>({x,i})).filter(o=>o.x.on && o.x.g!=='W' && trKey(o.x)===trKey(r)).sort((a,b)=>TORD(a.x.term)-TORD(b.x.term) || a.i-b.i).map(o=>o.x);
// [text, needs a look]
function trFlags(r){
  const F = [], u = UOBY[r.code], T = r.on && trKey(r) ? trTries(r) : [];
  if (r.bad && !u) F.push(['We couldn\u2019t read this course code. Please fix it.', 1]);
  else if (!/^[A-Z]{3} \d{4}$/.test(r.code)) F.push(['Check the course code.', 1]);
  else if (!u) F.push(['Not in our course list. If added, it counts toward your GPA only.', 1]);
  if (r.miss && !r.g) F.push(['We couldn\u2019t find a grade. Pick one if you have it.', 1]);
  if (r.old && !r.term) F.push(['The term says '+r.old+', which is earlier than our list, so it\u2019s blank.', 1]);
  else if (!r.term && !r.noTerm) F.push(['We couldn\u2019t find the term.', 1]);
  if (r.uq) F.push(['Check the units. The transcript doesn\u2019t show any earned.', 1]);
  else if (u && r.units!==u.units) F.push(['Our course list says '+u.units+' units. Check which is right.', 1]);
  if (r.note) F.push([r.note, 0]);
  if (T.length>1) F.push([T.at(-1)===r ? 'Repeated. This is your latest attempt, the one uOttawa counts.' : 'Repeated. This is an earlier attempt.', 0]);
  if (r.on && u && TR_FAIL.includes(r.g) && !T.some(x=>x.g && x.g!=='IP' && !TR_FAIL.includes(x.g))) F.push(['Not passed, so it won\u2019t count toward school requirements.', 0]);
  return F;
}
const trFlagHTML = r => trFlags(r).map(([t,w])=>'<li'+(w?' class="w"':'')+'>'+(w?I.alert:'')+'<span>'+esc(t)+'</span></li>').join('');
const trUnits = r => [...new Set([1.5,3,6,r.units])].sort((x,y)=>x-y).map(v=>'<option value="'+v+'"'+(v===r.units?' selected':'')+'>'+v+' units</option>').join('');
function trRowHTML(r, i){
  const n = r.code || 'course '+(i+1), a = k => ' data-tr="'+k+'" data-i="'+i+'" id="tr-'+k+'-'+i+'" aria-label="'+esc({code:'Course code',title:'Title',units:'Units',term:'Term',g:'Grade'}[k]+' for '+n)+'"';
  const listed = UOBY[r.code];
  return '<li class="tr-row'+(r.on?'':' off')+'" id="tr-row-'+i+'"><div class="tr-l1"><label class="tr-on"><input type="checkbox" data-tr="on" data-i="'+i+'" id="tr-on-'+i+'"'+(r.on?' checked':'')+' aria-label="Add '+esc(n)+'"></label>'
    + '<input class="input tr-code" maxlength="9" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="Code" value="'+esc(r.code)+'"'+a('code')+'>'
    + '<input class="input tr-title" maxlength="80" autocomplete="off" placeholder="Title" value="'+esc(listed ? listed.title : r.title)+'"'+(listed?' readonly':'')+a('title')+'></div>'
    + '<div class="tr-l2"><select class="select"'+a('g')+'>'+gOpts(r.g)+'</select><select class="select"'+a('term')+'>'+tOpts(r.term)+'</select>'
    + '<select class="select"'+a('units')+'>'+trUnits(r)+'</select></div>'
    + '<ul class="tr-fl" id="tr-fl-'+i+'">'+trFlagHTML(r)+'</ul></li>';
}
function trHead(){
  const n = TR.rows.length, w = TR.rows.filter(r=>r.on && trFlags(r).some(f=>f[1])).length, off = TR.rows.filter(r=>!r.on).length;
  return '<b>'+n+' course'+(n>1?'s':'')+' found.</b> '+(w ? w+' need'+(w>1?'':'s')+' a look. ' : '')+(off ? off+' left out. ' : '')+'Check them against your transcript. Nothing is added yet.';
}
const trHas = () => !st.ex && (st.p.length>0 || st.x.length>0);
function trHTML(){
  if (TR.step==='busy') return '<p id="trBusy" tabindex="-1" role="status">Reading your transcript\u2026</p>';
  if (TR.step==='start') return '<p class="soft-card tr-priv">'+esc(TR_PRIV)+'</p>'
    + (TR.err ? '<p class="unclear" id="trErr" role="alert" tabindex="-1">'+esc(TR.err)+'</p>' : '')
    + '<div><label class="btn btn-primary tr-file"><input type="file" id="trFile" class="sr" accept="application/pdf,.pdf">Choose PDF</label><p class="soft" style="margin-top:8px">Use your uOttawa unofficial transcript.</p></div>'
    + '<div class="field"><label for="trText">Or paste the text</label><textarea class="input tr-text" id="trText" rows="6" autocomplete="off" spellcheck="false" placeholder="Open your transcript, select everything, copy it and paste it here"></textarea></div>'
    + '<div><button type="button" class="btn btn-outline" data-tra="paste">Read this text</button><p class="ex-err" id="trPErr" role="alert"></p></div>';
  const on = TR.rows.filter(r=>r.on).length;
  return '<div class="tr-check"><p id="trHead" role="status">'+trHead()+'</p>'
    + (TR.checks.length ? '<div class="unclear"><b>Something may be missing</b>'+TR.checks.map(c=>esc(c.term+': your transcript shows '+c.want+' units earned, but we read '+c.got+'.')).join('<br>')+'</div>' : '')
    + '<ul class="tr-list">'+TR.rows.map(trRowHTML).join('')+'</ul>'
    + '<div class="tr-foot">'+(TR.step==='ask'
      ? '<p id="trAsk" tabindex="-1"><b>You already have courses here.</b> Merge keeps them, and uses the transcript\u2019s grade and term for courses in both. Replace removes all the courses you have now.</p><div class="lp-row"><button type="button" class="btn btn-primary" data-tra="merge">Merge</button><button type="button" class="btn btn-outline" data-tra="replace">Replace</button><button type="button" class="btn btn-ghost" data-tra="back">Back</button></div>'
      : (st.ex ? '<p class="soft">The example student will be cleared.</p>' : '')+'<div class="lp-row"><button type="button" class="btn btn-primary" data-tra="add"'+(on?'':' disabled')+'>Add these courses</button><button type="button" class="btn btn-ghost" data-tra="over">Start over</button></div>')
    + '<p class="ex-err" id="trErr2" role="alert"></p></div></div>';
}
POPR.tr = () => TR ? {t:TR.step==='check' || TR.step==='ask' ? 'Check your courses' : 'Import your transcript', h:trHTML()} : null;
function trDraw(focus){
  if (!POP || POP.kind!=='tr') return;
  popRender();
  if (focus==='t') DLG.pop.b.scrollTop = 0;
  (focus==='t' ? DLG.pop.t : DLG.pop.b.querySelector(focus))?.focus({preventScroll:focus==='t'});
}
// After an edit, refresh the notes without moving the student's place in the list.
function trNotes(){
  TR.rows.forEach((r,i)=>{ $('tr-fl-'+i).innerHTML = trFlagHTML(r); $('tr-row-'+i).classList.toggle('off', !r.on); });
  $('trHead').innerHTML = trHead();
  const b = DLG.pop.b.querySelector('[data-tra="add"]'); if (b) b.disabled = !TR.rows.some(r=>r.on);
}

// ---------- adding ----------
function trAdd(replace){
  const rows = TR.rows.filter(r=>r.on), done = new Set(), n = new Set(rows.map(trKey)).size;
  if (st.ex){ st = JSON.parse(JSON.stringify(BLANK)); lpSync(); }
  else if (replace){ st.p = []; st.x = []; st.lp = null; lpSync(); }
  for (const r of rows){
    const key = trKey(r); if (done.has(key)) continue; done.add(key);
    const u = UOBY[r.code], same = rows.filter(x=>trKey(x)===key), T = trTries(r);
    const L = T.length ? T : [same.at(-1)], last = L.at(-1), final = last.g in UO10; // only withdrawn attempts: keep the latest
    const xn = x => ((x.code+' '+x.title).trim() || 'Added course').slice(0,80);
    // A course typed in earlier under "isn't listed" gives way to the transcript's version.
    if (r.code) st.x = st.x.filter(x=>canon((/^[A-Za-z]{3} ?\d{4}/.exec(x.n||'')||[''])[0].toUpperCase().replace(/^(\w{3}) ?/,'$1 '))!==key);
    const old = x => st.x.push({n:xn(x), u:x.units, g:x.g, t:x.term, ...(final ? {early:1} : {})});
    if (!u){ L.slice(0,-1).forEach(old); st.x.push({n:xn(last), u:last.units, g:last.g, t:last.term}); continue; }
    let p = st.p.find(y=>canon(y.code)===u.code); if (!p) st.p.push(p = {code:u.code});
    delete p.src; p.tr = 1;
    if (last.g || !p.g) p.g = last.g;
    if (last.term || !p.t) p.t = last.term;
    if (!p.g) delete p.g; if (!p.t) delete p.t;
    if (L.length>1){ const e = L.at(-2); p.rep = true; p.g0 = e.g; p.t0 = e.term; L.slice(0,-2).forEach(old); }
    if (last.units!==u.units){ p.units = last.units; p.w = Math.round(last.units/6*100)/100; } else if (p.units){ delete p.units; delete p.w; }
  }
  $('trMsg').textContent = 'Added '+n+' course'+(n>1?'s':'')+' from your transcript.';
  $('cqMsg').textContent = ''; $('lpMsg').textContent = '';
  POP.from = $('toSchools'); POP.refind = null;
  popClose();
  drawCourses(); drawPicked(); drawX(); drawLP(); update(true);
  $('toSchools').focus({preventScroll:true}); $('trCard').scrollIntoView({behavior:'instant', block:'center'});
}

// ---------- clicks and edits ----------
$('trOpen').addEventListener('click', e=>{ $('trMsg').textContent = ''; TR = {step:'start'}; popOpen('tr', 'tr', e.currentTarget); });
DLG.pop.el.addEventListener('close', ()=>{ TR = null; trRun++; });
DLG.pop.b.addEventListener('click', e=>{
  const b = e.target.closest('[data-tra]'); if (!b || !TR) return;
  const k = b.dataset.tra;
  if (k==='paste'){ const t = $('trText').value; if (!t.trim()){ $('trPErr').textContent = 'Paste your transcript\u2019s text first.'; $('trText').focus(); return; } $('trText').value = ''; trRead(t, true); }
  else if (k==='over'){ TR = {step:'start'}; trDraw('t'); }
  else if (k==='back'){ TR.step = 'check'; trDraw('[data-tra="add"]'); }
  else if (k==='add'){
    const i = TR.rows.findIndex(r=>r.on && !r.code && !r.title);
    if (i>=0){ $('trErr2').textContent = 'One course has no code or title. Fill it in or untick it.'; $('tr-code-'+i).focus(); return; }
    if (trHas()){ TR.step = 'ask'; trDraw('#trAsk'); } else trAdd(false);
  }
  else trAdd(k==='replace');
});
DLG.pop.b.addEventListener('change', e=>{
  if (!TR) return;
  if (e.target.id==='trFile'){ const f = e.target.files[0]; if (f) trFile(f); return; }
  const k = e.target.dataset.tr, i = +e.target.dataset.i, r = TR.rows && TR.rows[i]; if (!k || !r) return;
  const v = e.target.value;
  if (k==='on') r.on = e.target.checked;
  else if (k==='units'){ r.units = +v; r.uq = false; }
  else if (k==='g'){ r.g = v; r.miss = !v; r.note = ''; }
  else if (k==='code'){
    r.code = v.toUpperCase().replace(/\s+/g,'').replace(/^([A-Z]{3})-?(\d{4}).*$/,'$1 $2'); r.bad = false;
    const u = UOBY[r.code], ti = $('tr-title-'+i);
    e.target.value = r.code; ti.value = u ? u.title : r.title; ti.readOnly = !!u;
    if (u && r.uq){ r.units = u.units; r.uq = false; $('tr-units-'+i).innerHTML = trUnits(r); }
  }
  else r[k] = v;
  trNotes();
});
