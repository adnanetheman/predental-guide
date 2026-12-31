// GPA estimates for schools that say which courses count, but not how they convert uOttawa grades.
// Percentages stay a range, because a uOttawa letter grade covers one (A- is 80 to 84%).

const isGraded = a => a.g in UO10;
const estUnits = L => L.reduce((n,a)=>n+a.units, 0);
// Units a student was enrolled in, for the full-time and 30-unit rules. Withdrawn and ungraded courses don't count.
const enrolled = L => estUnits(L.filter(a=>a.g && a.g!=='W'));
const yrName = y => y+'-'+(y+1);
function pctRange(L){
  const u = estUnits(L); if (!u) return null;
  const f = i => L.reduce((n,a)=>n+a.units*UO_PCT[a.g][i], 0)/u;
  return {lo:f(0), hi:f(1)};
}
const midOf = L => { const r = pctRange(L); return (r.lo+r.hi)/2; };
const lowestBy = (keys, val) => keys.reduce((a,b)=> a===null || val(b)<val(a) ? b : a, null);

// Each rule returns {L: the courses that count, on: what they are, notes} or {need: what's missing}.
const NEED_TERMS = 'Add a term to every graded course, because this school\u2019s rule depends on when you took them.';
const EST = {
  // Last 60 credit hours, going back one whole term at a time.
  dal(A){
    const G = A.filter(isGraded), notes = [];
    if (estUnits(G) <= 60){
      if (estUnits(G) < 60) notes.push('You have fewer than 60 graded units, so all of them count here.');
      return {L:G, on:'your last 60 units', notes};
    }
    if (G.some(a=>!a.t)) return {need:NEED_TERMS};
    const terms = [...new Set(G.map(a=>a.t))].sort((a,b)=>TORD(b)-TORD(a)), L = [];
    for (const t of terms){ if (estUnits(L) >= 60) break; L.push(...G.filter(a=>a.t===t)); }
    if (estUnits(L) > 60) notes.push('Dalhousie doesn\u2019t say how it splits a term, so whole terms are used ('+estUnits(L)+' units).');
    if (L.some(a=>acYear(a.t) < todayD().getFullYear()-10)) notes.push('Some of these may be over 10 years old, and Dalhousie doesn\u2019t count those.');
    return {L, on:'your last 60 units', notes};
  },
  // Full-time periods only: 18+ units over Fall and Winter, or 12+ units in Summer.
  alberta(A){
    if (A.some(a=>isGraded(a) && !a.t)) return {need:NEED_TERMS};
    const key = t => acYear(t)+(/^Summer/.test(t) ? '.5' : ''), T = A.filter(a=>a.t), by = k => T.filter(a=>key(a.t)===k);
    const all = [...new Set(T.filter(isGraded).map(a=>key(a.t)))].sort((a,b)=>a-b);
    const full = all.filter(k=>enrolled(by(k)) >= (k.endsWith('.5') ? 12 : 18));
    if (!full.length) return {need:'No full-time year found yet. Alberta counts only years with 18 or more units over Fall and Winter, or 12 or more in Summer.'};
    const notes = [];
    let use = full;
    if (full.length < all.length) notes.push('Part-time terms are left out.');
    if (full.length >= 4){
      const big = full.filter(k=>!k.endsWith('.5') && enrolled(by(k)) >= 30);
      const can = full.slice(0,-1).filter(k=>!(big.length <= 2 && big.includes(k)));
      const low = lowestBy(can, k=>avgOf(by(k).filter(isGraded)));
      if (low!==null){ use = full.filter(k=>k!==low); notes.push('Your lowest full-time period ('+(low.endsWith('.5') ? 'Summer '+(parseInt(low)+1) : yrName(+low))+') is left out.'); }
    }
    return {L:use.flatMap(by).filter(isGraded), on:'your full-time courses', notes};
  },
  // Two best Fall and Winter years with 30+ units each. A year still under way doesn't count.
  sask(A){
    if (A.some(a=>isGraded(a) && !a.t)) return {need:NEED_TERMS};
    const by = y => A.filter(a=>a.t && !/^Summer/.test(a.t) && acYear(a.t)===y);
    const ok = [...new Set(A.map(a=>acYear(a.t)).filter(y=>y!==null))]
      .filter(y=>todayD() >= new Date(y+1, 4, 1) && !by(y).some(a=>a.g==='IP') && by(y).some(isGraded) && enrolled(by(y)) >= 30);
    if (ok.length < 2) return {need:'Needs two finished years with 30 or more units each over Fall and Winter. You have '+(ok.length ? 'one' : 'none')+' so far.'};
    const best = ok.sort((a,b)=>midOf(by(b).filter(isGraded))-midOf(by(a).filter(isGraded))).slice(0,2).sort((a,b)=>a-b);
    return {L:best.flatMap(by).filter(isGraded), on:'your two best years ('+best.map(yrName).join(' and ')+')', notes:[]};
  },
  // Everything since high school, failed courses included.
  ubc(A, st){
    const G = A.filter(isGraded), yrs = [...new Set(G.map(a=>acYear(a.t)).filter(y=>y!==null))].sort((a,b)=>a-b);
    if (G.some(a=>!a.t) && (yrs.length >= 4 || +st.yrs >= 4)) return {need:NEED_TERMS};
    if (yrs.length < 4) return {L:G, on:'all your courses', notes:[]};
    const low = lowestBy(yrs.slice(0,-1), y=>midOf(G.filter(a=>acYear(a.t)===y)));
    return {L:G.filter(a=>acYear(a.t)!==low), on:'all your courses', notes:['Your lowest year ('+yrName(low)+') is left out.']};
  }
};
// lv: ok (above the minimum), low (below it) or close (too close to tell). Ranges are widened to whole numbers, never narrowed.
function rangeOf(L, min){
  const r = pctRange(L), lo = Math.floor(r.lo+1e-9), hi = Math.ceil(r.hi-1e-9);
  return {txt:'About '+lo+' to '+hi+'%', lv: r.lo+1e-9 >= min ? 'ok' : r.hi < min ? 'low' : 'close'};
}
function estGPA(s, st){
  const m = GM[s.id]; if (!m.est) return null;
  const A = attempts(st); if (!A.some(isGraded)) return null;
  const x = EST[s.id](A, st); if (x.need) return x;
  const e = {on:x.on, n:x.L.length, units:estUnits(x.L), notes:x.notes, min:m.min+(m.est==='pct' ? '%' : '')};
  if (m.est==='pct') Object.assign(e, rangeOf(x.L, m.min));
  else { const v = Math.round(avgOf(x.L)*100)/100; e.txt = 'About '+v.toFixed(1); e.lv = v >= m.min+.1 ? 'ok' : v < m.min-.1 ? 'low' : 'close'; }
  if (s.id==='dal'){
    // Dalhousie needs the same average in biochemistry, microbiology and human physiology.
    const S = [];
    for (const p of st.p||[]) if (UOBY[p.code] && /^(biochem|micro|physio)$/.test(pickView(p).cat)) S.push(...attempts({p:[p]}).filter(isGraded));
    if (S.length){
      const h = rangeOf(S, m.min);
      e.notes.push('Biochemistry, microbiology and physiology need 80% too. Yours: '+h.txt.toLowerCase()+' from '+S.length+' course'+(S.length>1?'s':'')+'.');
      if (h.lv==='low' || (h.lv==='close' && e.lv==='ok')){ if (e.lv==='ok') e.sci = h.lv; e.lv = h.lv; }
    } else e.notes.push('Biochemistry, microbiology and physiology need 80% too. Add those grades to check them.');
  }
  return e;
}
const EST_SAY = {ok:m=>'likely meets the '+m+' minimum', low:m=>'likely below the '+m+' minimum', close:m=>'too close to the '+m+' minimum to tell'};
const estLine = e => e.need ? 'No estimate yet. '+e.need
  : 'Estimate: '+e.txt.toLowerCase()+' on '+e.on+', '+EST_SAY[e.sci ? 'ok' : e.lv](e.min)+(e.sci ? ', but your higher sciences are '+(e.sci==='low' ? 'likely below it' : 'too close to tell') : '')+'. From '+e.n+' graded course'+(e.n>1?'s':'')+' ('+e.units+' units).'+(e.notes.length ? ' '+e.notes.join(' ') : '');
