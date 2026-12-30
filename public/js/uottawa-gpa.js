// uOttawa GPA out of 10.

// ---------- uOttawa GPA (out of 10) ----------
// From uOttawa Academic Regulation A-3 (Grading system) and B-4.5 (Repeating a course), read December 23, 2026.
const UO_REG = ['uOttawa Academic Regulation A-3: Grading system','https://www.uottawa.ca/about-us/leadership-governance/policies-regulations/a-3-grading-system'];
const UO_REP = ['uOttawa Academic Regulation B-4: Registration (B-4.5, repeating a course)','https://www.uottawa.ca/about-us/leadership-governance/policies-regulations/b-4-registration'];
const UO_REG_CHECKED = 'December 23, 2026';
const UO10 = {'A+':10, 'A':9, 'A-':8, 'B+':7, 'B':6, 'C+':5, 'C':4, 'D+':3, 'D':2, 'E':1, 'F':0};
const r2 = x => Math.round((x + 1e-9) * 100) / 100; // two decimals, half up on the third decimal (A-3.3)
const TORD = t => { const m = /^(Winter|Summer|Fall) (\d{4})$/.exec(t||''); return m ? +m[2]*3 + ['Winter','Summer','Fall'].indexOf(m[1]) : 1e9; };
function uoGPA(st){
  const A = [], skip = {pf:0, dr:0, ip:0, none:0}, flags = [];
  for (const p of st.p||[]){
    const u = UOBY[p.code]; if (!u) continue;
    const last = {c:u.code, units:p.units||u.units, g:p.g||'', t:p.t||''};
    if (p.rep){
      const first = {c:u.code, units:p.units||u.units, g:p.g0||'', t:p.t0||'', early:1};
      A.push(first);
      // B-4.5: only the last grade counts in the CGPA, once it is official.
      if (last.g in UO10){ first.drop = 1; }
      else if (first.g in UO10){ flags.push(u.code+': your latest attempt has no final grade yet, so your earlier grade is used until it does. uOttawa counts the last attempt once its result is official.'); }
    }
    A.push(last);
  }
  for (const x of st.x||[]) A.push({c:x.n||'Added course', units:+x.u||3, g:x.g||'', t:x.t||'', ...(x.early ? {early:1, drop:1} : {})});
  for (const a of A){ if (a.early && a.drop) continue; if (a.g in UO10) continue;
    if (a.g==='S' || a.g==='NS') skip.pf++; else if (a.g==='W') skip.dr++; else if (a.g==='IP') skip.ip++; else skip.none++; }
  const cg = A.filter(a=>a.g in UO10 && !a.drop), u = cg.reduce((s,a)=>s+a.units,0);
  const cgpa = u ? r2(cg.reduce((s,a)=>s+a.units*UO10[a.g],0)/u) : null;
  const terms = new Map();
  for (const a of A) if (a.g in UO10){ const k = a.t || ''; (terms.get(k) || terms.set(k, []).get(k)).push(a); }
  const T = [...terms].sort((x,y)=>TORD(x[0])-TORD(y[0])).map(([t,L])=>{ const uu = L.reduce((s,a)=>s+a.units,0); return {t, units:uu, gpa:r2(L.reduce((s,a)=>s+a.units*UO10[a.g],0)/uu), rep:L.some(a=>a.early)}; });
  if (T.some(x=>x.rep)) flags.push('uOttawa doesn\u2019t say whether an earlier attempt of a repeated course still counts in that term\u2019s GPA. Here it does, since a term GPA covers \u201call courses in a given term.\u201d');
  if (T.some(x=>!x.t)) flags.push('Some graded courses have no term set, so they count in the cumulative GPA but sit under \u201cTerm not set.\u201d');
  return {cgpa, units:u, n:cg.length, terms:T, skip, flags};
}
function drawUoGpa(E){
  const el = $('uoGpa'); if (!el) return;
  const g = uoGPA(E), lk = ([t,u]) => '<a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(t)+I.ext+'</a>';
  el.hidden = !g.n && !(E.p||[]).length && !(E.x||[]).length; if (el.hidden) return;
  const wasOpen = !!el.querySelector('details[open]');
  const sk = [g.skip.ip && g.skip.ip+' in progress', g.skip.pf && g.skip.pf+' pass/fail', g.skip.dr && g.skip.dr+' withdrawn', g.skip.none && g.skip.none+' with no grade yet'].filter(Boolean);
  el.innerHTML = '<div class="uo-top"><div><h3>Your uOttawa GPA</h3><p class="soft">'+(g.cgpa===null ? 'Add a grade to a course to see it.' : 'From '+g.n+' graded course'+(g.n===1?'':'s')+(sk.length ? '. Not counted: '+esc(sk.join(', ')) : '')+'.')+'</p></div>'
    + (g.cgpa===null ? '' : '<div class="uo-big"><b>'+g.cgpa.toFixed(2)+'</b><small>out of 10</small></div>')+'</div>'
    + (g.flags.length ? '<div class="unclear uo-flags"><b>Good to know</b><ul>'+g.flags.map(f=>'<li>'+esc(f)+'</li>').join('')+'</ul></div>' : '')
    + '<details class="lm uo-how"'+(wasOpen?' open':'')+'><summary>'+(g.terms.length ? 'GPA by term, and how it\u2019s calculated' : 'How it\u2019s calculated')+'</summary>'
    + (g.terms.length ? '<ul class="uo-terms">'+g.terms.map(x=>'<li><span>'+esc(x.t || 'Term not set')+'</span><b>'+x.gpa.toFixed(2)+'</b><small>'+x.units+' units</small></li>').join('')+'</ul>' : '')
    + '<p>Each dental school converts this differently. Your GPA for each one is on its card.</p><ul>'
    + '<li>Each letter grade has a value: A+ 10, A 9, A\u2212 8, B+ 7, B 6, C+ 5, C 4, D+ 3, D 2, E 1, F 0 (EIN and ABS also count as 0).</li>'
    + '<li>Each course is weighted by its units: units \u00d7 grade value, added up, then divided by the total units of graded courses, passed or failed.</li>'
    + '<li>Pass/fail (S or NS) and withdrawn (DR) courses don\u2019t count. In-progress courses count once they have a final grade.</li>'
    + '<li>For a repeated course, only the last grade counts in the cumulative GPA, even if it\u2019s lower.</li>'
    + '<li>Each term\u2019s GPA uses only that term\u2019s courses. The cumulative GPA is rounded to two decimals. uOttawa doesn\u2019t say how a term GPA is rounded, so it\u2019s shown to two decimals here too.</li></ul>'
    + '<div class="srcs">'+lk(UO_REG)+lk(UO_REP)+'</div><p class="checked" style="margin:6px 0 0">Checked '+UO_REG_CHECKED+oldTag(UO_REG_CHECKED)+'. The repeat rule has exceptions, such as Telfer School of Management courses and some faculties listed in B-4.5.</p></details>';
}
