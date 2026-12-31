// Grades, GPA calculation, and matching a student to the Canadian schools.

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const fmtDate = iso => { const [y,m,d] = iso.split('-').map(Number); return MONTHS[m-1]+' '+d+', '+y; };
// "Checked" dates are written as 2026-12-19 or December 19, 2026. After 6 months they get a label.
const chkDay = x => { const w = /^\d{4}-/.test(x) ? x.split('-').map(Number) : (m=>[+m[3], MONTHS.indexOf(m[1])+1, +m[2]])(x.match(/^(\w+) (\d+), (\d+)$/)); return new Date(w[0], w[1]-1, w[2]); };
const isOld = x => { const d = chkDay(x); d.setMonth(d.getMonth()+6); d.setDate(d.getDate()+1); return new Date() >= d; };
const oldTag = x => isOld(x) ? ' <span class="badge b-old">May be out of date</span>' : '';

const EXAMPLE = {c:{other:1},
  l:{}, p:[['BIO 1131','A','Fall 2023'],['BIO 1141','A-','Winter 2024'],['BIO 1150','A+','Winter 2024'],['CHM 1311','A','Fall 2023'],['CHM 1321','B+','Winter 2024'],['MAT 1330','A-','Fall 2023'],['PSY 1101','A','Fall 2023'],['PSY 1102','A+','Winter 2024'],['ENG 1100','A','Winter 2024'],
    ['BIO 2133','A','Fall 2024'],['CHM 2120','A-','Fall 2024'],['BCH 2333','A','Winter 2025'],['STA 2392','A+','Winter 2025'],['PHY 1321','B+','Fall 2024'],['PHY 1322','A-','Winter 2025'],
    ['BCH 3120','A','Fall 2025'],['PHS 3341','A','Fall 2025'],['BIO 3124','IP','Winter 2026'],['PHS 3342','IP','Winter 2026']].map(([code,g,t])=>({code,g,t})),
  x:[], gpa:'', pct:'', yrs:'3', dec:false, up:false, ex:true};
const BLANK = {c:{}, l:{}, p:[], x:[], gpa:'', pct:'', yrs:'3', dec:false, up:false, ex:false};

// ---------- grades and GPA ----------
// uOttawa letter grades, plus the other results a transcript can show.
const GRADES = [['','No grade yet'],['A+'],['A'],['A-'],['B+'],['B'],['C+'],['C'],['D+'],['D'],['E'],['F'],['S','Pass (S)'],['NS','Fail (NS)'],['W','Withdrawn'],['IP','In progress']];
const gOpts = v => GRADES.map(([k,n])=>'<option value="'+k+'"'+(k===(v||'')?' selected':'')+'>'+(n||k)+'</option>').join('');
const TERMS = (()=>{ const t=[]; for (let y=2027; y>=2015; y--) for (const s of ['Fall','Summer','Winter']) t.push(s+' '+y); return t; })();
const tOpts = v => '<option value="">Term not set</option>'+TERMS.map(t=>'<option'+(t===v?' selected':'')+'>'+t+'</option>').join('');
// Academic year a term belongs to (September to August): Fall 2025, Winter 2026 and Summer 2026 are all 2025-2026.
const acYear = t => { const m = /^(Fall|Winter|Summer) (\d{4})$/.exec(t||''); return m ? (m[1]==='Fall' ? +m[2] : +m[2]-1) : null; };
const NOPUB = 'This school doesn\u2019t publish how it calculates GPA';
// Every attempt the student entered: picked uOttawa courses, an earlier attempt of a repeated course, and added courses.
function attempts(st){
  const A = [];
  for (const p of st.p||[]){
    const u = UOBY[p.code]; if (!u) continue;
    A.push({c:u.code, units:p.units||u.units, g:p.g||'', t:p.t||''});
    if (p.rep) A.push({c:u.code+' (earlier attempt)', units:p.units||u.units, g:p.g0||'', t:p.t0||''});
  }
  for (const x of st.x||[]) A.push({c:x.n||'Added course', units:+x.u||3, g:x.g||'', t:x.t||''});
  return A;
}
const avgOf = L => { const u = L.reduce((a,b)=>a+b.units,0); return u ? L.reduce((a,b)=>a+b.units*OUAC7[b.g],0)/u : null; };
function calcGPA(s, st){
  const m = GM[s.id], A = attempts(st);
  const out = {any: A.some(a=>a.g && a.g!=='IP'), ip:A.filter(a=>a.g==='IP').length, nog:A.filter(a=>!a.g).length, pf:A.filter(a=>a.g==='S'||a.g==='NS').length, w:A.filter(a=>a.g==='W').length};
  if (!m.calc) return out;
  let L = A.filter(a=>a.g in OUAC7);
  if (!L.length) return out;
  if (m.drop){
    const yrs = [...new Set(L.map(a=>acYear(a.t)).filter(y=>y!==null))].sort();
    const noTerm = L.filter(a=>acYear(a.t)===null).length;
    if (noTerm && (yrs.length>=4 || +st.yrs>=4)) out.dropNote = 'Add a term to every graded course so Toronto\u2019s lowest-year rule can be applied.';
    else if (!noTerm && yrs.length>=4){
      const recent = yrs.at(-1);
      let low = null, lowAvg = Infinity;
      for (const y of yrs){ if (y===recent) continue; const v = avgOf(L.filter(a=>acYear(a.t)===y)); if (v<lowAvg){ lowAvg=v; low=y; } }
      if (low!==null){ L = L.filter(a=>acYear(a.t)!==low); out.dropped = low+'-'+(low+1); }
    }
  }
  out.n = L.length; out.units = L.reduce((a,b)=>a+b.units,0);
  out.gpa = Math.round(avgOf(L)*100)/100;
  return out;
}
const unitsTxt = u => (u%1 ? u : u)+' units';
function gpaBasis(c){
  const bits = ['From '+c.n+' graded course'+(c.n>1?'s':'')+' ('+unitsTxt(c.units)+')'];
  if (c.dropped) bits.push('your '+c.dropped+' year is left out under Toronto\u2019s lowest-year rule');
  const left = [];
  if (c.ip) left.push(c.ip+' in progress');
  if (c.pf) left.push(c.pf+' pass/fail');
  if (c.w) left.push(c.w+' withdrawn');
  if (c.nog) left.push(c.nog+' with no grade yet');
  if (left.length) bits.push('not counted: '+left.join(', '));
  return bits.join('; ')+'.'+(c.dropNote ? ' '+c.dropNote : '');
}

// A picked course as it counts now: the catalogue default unless the student changed it.
function pickView(p){
  const u = UOBY[p.code];
  return {u, cat: p.cat ?? u.cat, w: p.w ?? u.w, lab: p.lab ?? u.lab, up: p.up ?? u.up, changed: p.cat!=null || p.w!=null || p.lab!=null || p.up!=null};
}
// A failed or withdrawn course earns no credit, so it can't meet a requirement, unless an earlier attempt was passed.
// No grade yet and in progress still count, so students can plan ahead.
const failed = g => /^(E|F|NS|W)$/.test(g||'');
const noCredit = p => failed(p.g) && !(p.rep && p.g0 && p.g0!=='IP' && !failed(p.g0));
// Totals used by the checker: steppers plus picked uOttawa courses.
function eff(st){
  const c = {}, l = {};
  for (const id of ALL){ c[id] = +st.c[id] || 0; l[id] = !!st.l[id]; }
  let up = !!st.up;
  for (const p of st.p || []){
    if (!UOBY[p.code] || noCredit(p)) continue;
    const v = pickView(p);
    c[v.cat] = Math.round((c[v.cat] + v.w)*10)/10;
    if (v.lab) l[v.cat] = true;
    if (v.cat==='biochem' && v.up) up = true;
  }
  return {...st, c, l, up};
}
const hasInput = st => (st.p||[]).length>0 || (st.x||[]).length>0 || Object.values(st.c).some(v=>+v>0) || st.gpa!=='' || st.pct!=='' || st.dec;

// ---------- logic ----------
const amt = x => x===.5 ? '1 one-term course' : (x%1 ? x+' full-year courses' : x+' full-year course'+(x===1?'':'s'));
const short = x => x===.5 ? '0.5' : String(x);

function evalSchool(s, st){
  const R = [];
  if (s.qc){
    for (const r of s.reqs) R.push({l:r.l, s: st.dec ? 'met' : 'qc', why: st.dec ? 'Covered by a science DEC' : r.q});
  } else {
    const av = {}; for (const id of ALL) av[id] = +st.c[id] || 0;
    const order = s.reqs.map((r,i)=>i).sort((a,b)=>{
      const A=s.reqs[a],B=s.reqs[b], ka=A.rec?2:A.el?1:0, kb=B.rec?2:B.el?1:0;
      return ka-kb || A.c.length-B.c.length || a-b;
    });
    const out = [];
    for (const i of order){
      const r = s.reqs[i]; let have=0, lab=false, onlyCalc=true;
      for (const c of r.c){
        const t = Math.min(av[c], r.n-have);
        if (t>0){ have+=t; av[c]-=t; if (st.l[c]) lab=true; onlyCalc=false; }
      }
      if (r.alt && have<r.n){
        const t = Math.min(av[r.alt.c], r.alt.max, r.n-have);
        if (t>0){ have+=t; av[r.alt.c]-=t; }
      }
      have = Math.round(have*10)/10;
      let s2, why;
      if (have>=r.n){
        if (r.lab===1 && !lab){ s2='nolab'; why='Needs a lab component'; }
        else if (r.upper && !st.up){ s2='part'; why='At least half must be upper-year (3rd or 4th year)'; }
        else { s2='met'; why = r.el ? 'Covered by your other courses' : 'Covered'; }
      } else if (have>0){ s2='part'; why='You have '+short(have)+' of '+short(r.n)+' needed'; }
      else { s2='miss'; why='Needs '+amt(r.n); }
      if (r.rec) { if (s2!=='met') { s2='rec'; why='Recommended, not required'; } else why='Recommended, and you have it'; }
      if (r.lab===1 && s2==='met') why='Covered, with lab';
      out[i] = {l:r.l, s:s2, why, note:r.note, rec:r.rec};
    }
    R.push(...out);
  }
  // GPA: the school's own method where it publishes one, otherwise a number the student typed, otherwise an estimate.
  const g = parseFloat(st.gpa), p = parseFloat(st.pct), G = s.gpa, m = GM[s.id], cg = calcGPA(s, st), est = estGPA(s, st);
  const typed = G.pctOnly ? !isNaN(p) : (!isNaN(p) && G.pct) || !isNaN(g);
  let gs, gw, byEst = false;
  if (m.calc && cg.n){
    gs = cg.gpa>=G.min ? 'met' : 'miss';
    gw = 'Your GPA for '+m.short+' ('+m.scale+'): '+cg.gpa.toFixed(2)+'. '+(gs==='met'?'Meets':'Below')+' the '+G.min.toFixed(2)+' minimum. '+gpaBasis(cg);
  }
  else if (G.none || G.cr){ gs='info'; gw=(cg.any ? NOPUB+'. ' : '')+G.t; }
  else if (est && !typed){ byEst = true; gs = est.need || est.lv==='close' ? 'info' : est.lv==='ok' ? 'approx' : 'miss'; gw = estLine(est)+(est.need ? ' '+G.t+'.' : ''); }
  else if (G.pctOnly){
    if (!isNaN(p)) { gs = p>=G.pctOnly?'met':'miss'; gw = (p>=G.pctOnly?'Meets ':'Below ')+G.t.charAt(0).toLowerCase()+G.t.slice(1); }
    else { gs='info'; gw='Add your grades, or your average %, to check. Needs '+G.t.charAt(0).toLowerCase()+G.t.slice(1); }
  } else if (!isNaN(p) && G.pct){ gs = p>=G.pct?'met':'miss'; gw=(p>=G.pct?'Meets: ':'Below: ')+G.t; }
  else if (!isNaN(g)){ gs = g>=G.min?'met':'miss'; gw=(g>=G.min?'Meets: ':'Below: ')+G.t; if (G.approx && gs==='met'){ gs='approx'; gw='Likely meets: '+G.t; } }
  else { gs='info'; gw='Add your GPA, or grades on your courses. '+G.t; }
  if (est && typed) gw = 'Uses the number you typed. '+gw+'. '+estLine(est);
  // years
  const y = +st.yrs, Y = s.yrs; let ys, yw;
  if (Y.info){ ys='info'; yw=Y.t; }
  else { const need = (st.dec && Y.dec) ? Y.dec : (s.qc && st.dec) ? 0 : Y.min; ys = y>=need?'met':'miss'; yw = Y.t; }

  const core = R.filter(r=>!r.rec);
  const gaps = core.filter(r=>/part|miss|nolab/.test(r.s)).length + (gs==='miss') + (ys==='miss');
  const total = core.length + 2;
  const met = core.filter(r=>r.s==='met').length + (gs==='met'||gs==='approx') + (ys==='met');
  let state;
  if (s.qc && !st.dec) state='qc';
  else if (gaps) state='gaps';
  else if (gs==='info' || gs==='approx' || ys==='info') state='check';
  else state='match';
  return {R, gs, gw, est: byEst ? est : null, ys, yw, gaps, met, total, state};
}
