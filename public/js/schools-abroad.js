// Cards and details for schools outside Canada.

const money = (cur, n) => FX[cur][0]+n.toLocaleString('en-CA');
// Each school's date, and the oldest date among its details, GPA method and experiences.
const mainChk = s => CHECKED[s.id] ? fmtDate(CHECKED[s.id]) : s.chk || (s.qual ? US_CHECKED : INTL_CHECKED);
const schoolChk = s => [mainChk(s), GM[s.id] && (GM[s.id].chk || GPA_CHECKED), EXP[s.id] && (EXP[s.id].chk || EXP_CHECKED)].filter(Boolean).sort((a,b)=>chkDay(a)-chkDay(b))[0];
const cardChk = s => '<p class="checked sc-chk">'+(s.pending ? 'Details not checked yet' : 'Last checked '+esc(schoolChk(s))+oldTag(schoolChk(s)))+'</p>';
function intlCard(s){
  // The first sentence of the school's GPA rules. The rest is in the details.
  const gr = (s.rows||[]).find(r=>r[0]==='GPA rules'), gpa = gr && gr[1].match(/^.*?\.(?=\s|$)/)?.[0];
  const W = [];
  if (s.nodates) W.push(['w', '2028 dates not posted yet']);
  if (s.feeLink) W.push(['w', 'International tuition not confirmed']);
  for (const t of conflictNotes(s.unclear)) W.push(['w', 'Conflicting dates: '+t]);
  // A limit on the Canadian DAT stays on the card. The usual "Accepts the Canadian DAT" is in the details.
  if (s.qual && /only|through/i.test(s.qual)) W.push(['w', s.qual]);
  W.push(...expReqW(s));
  return '<article class="card school intl sc-c" id="s-'+s.id+'">'
   + '<div class="sc-top"><div><h4>'+esc(s.name)+'</h4><p>'+esc(GEO[s.id][0])+'</p></div>'
   + (s.pending ? '<span class="badge b-pend">Details not yet confirmed</span>' : '<span class="badge b-intl">Not scored</span>')+'</div>'
   + seatBox(s)
   + warnHTML(W)
   + '<ul class="sc-key">'
   + (gpa ? '<li><span>GPA</span><div>'+esc(gpa)+'</div></li>' : '')
   + dlKey(s)+'</ul>'
   + cardChk(s)
   + detBtn(s)
   + '</article>';
}
function intlBody(s){
  const cad = s.fee ? Math.round(s.fee.amt*FX[s.fee.cur][1]) : null;
  const fee = s.fee ? esc(money(s.fee.cur, s.fee.amt)+' a year, '+s.fee.t+'. About C$'+cad.toLocaleString('en-CA')+' at the Bank of Canada rate for '+FX_DATE+' ('+FX[s.fee.cur][0]+'1 = C$'+FX[s.fee.cur][1]+').')
    : s.feeLink ? 'International tuition not confirmed, check the <a href="'+esc(s.src[0][1])+'" target="_blank" rel="noopener">official page</a>.' : esc(s.feeT);
  const fact = (k,v,raw)=>'<div><dt>'+esc(k)+'</dt><dd>'+(raw?v:esc(v))+'</dd></div>';
  const lk = l => '<div class="srcs">'+l.map(([t,u])=>'<a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(t)+I.ext+'</a>').join('')+'</div>';
  if (s.pending) return '<div class="sd-top"><span class="badge b-pend">Details not yet confirmed</span><span class="sc-meta"><span>'+esc(s.country)+' \u00b7 '+esc(s.prog)+'</span></span></div>'
   + '<div class="rec"><b>Counts toward a licence in Canada</b>'+esc(s.rec)+lk(s.recSrc)+'</div>'
   + '<div class="unclear"><b>Details not yet confirmed</b>I couldn\u2019t open La Trobe\u2019s site to check its requirements, tuition or dates, so none are shown. Check the official page.</div>'
   + '<div class="ndeb">'+esc(NDEB)+'</div>'
   + lk(s.src);
  return '<div class="sd-top"><span class="badge b-intl">'+esc(s.country)+'</span><span class="sc-meta"><span>'+esc(s.prog)+'</span><a href="'+esc(s.src[0][1])+'" target="_blank" rel="noopener">Official page</a></span></div>'
   + (s.nodates ? '<span class="badge b-stale">'+I.alert+'2028 dates not posted yet</span>' : '')
   + '<div class="rec"><b>Counts toward a licence in Canada</b>'+esc(s.rec)+lk(s.recSrc)+'</div>'
   + (s.qual ? '<div class="qual"><b>Why it\u2019s listed: '+esc(s.qual)+'</b>'+esc(s.qualSrc)+'</div>' : '')
   + '<dl class="ifacts">'+fact('Tuition for international students', fee, 1)+fact('Entry', s.entry)+fact('How Canadians apply', s.apply)+'</dl>'
   + '<div class="ndeb">'+esc(NDEB)+'</div>'
   + cardTests(s)
   + expCardLine(s)
   + '<h3 class="pop-h3">Dates in this guide</h3>'+schoolDates(s)
   + '<h3 class="pop-h3">School details and sources</h3>'
   + '<div class="det"><dl>'+s.rows.map(([k,v])=>fact(k,v)).join('')+'</dl>'
   + '<div class="unclear"><b>Unclear or not published</b>'+esc(s.unclear)+'</div>'
   + lk(s.src.concat([FX_SRC]))
   + '<div class="checked">Last checked '+esc(mainChk(s))+', from official school, '+(s.qual?'CODA and ADEA pages':'council and application service pages')+'. Exchange rate from the Bank of Canada, '+FX_DATE+'.'+oldTag(mainChk(s))+'</div></div>';
}
const ALL_S = SCHOOLS.concat(INTL);
const SBY = Object.fromEntries(ALL_S.map(x=>[x.id,x]));
