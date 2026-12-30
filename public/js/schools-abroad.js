// Cards and details for schools outside Canada.

const money = (cur, n) => FX[cur][0]+n.toLocaleString('en-CA');
function intlCard(s){
  const W = [];
  if (s.nodates) W.push(['w', '2028 dates not posted yet']);
  if (s.feeLink) W.push(['w', 'International tuition not confirmed']);
  for (const t of conflictNotes(s.unclear)) W.push(['w', 'Conflicting dates: '+t]);
  W.push(...expReqW(s));
  return '<article class="card school intl sc-c" id="s-'+s.id+'">'
   + '<div class="sc-top"><div><h4>'+esc(s.name)+'</h4><p>'+esc(schLoc(s))+'</p></div>'
   + (s.pending ? '<span class="badge b-pend">Details not yet confirmed</span>' : '<span class="badge b-intl">'+esc(s.country)+'</span>')+'</div>'
   + warnHTML(W)
   + '<ul class="sc-key">'
   + (s.qual ? '<li'+(/only|through/i.test(s.qual)?' class="k-warn"':'')+'><span>Why listed</span><div><b>'+esc(s.qual)+'</b></div></li>' : '')
   + dlKey(s)+'</ul>'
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
   + '<div class="rec"><b>Recognized for licensure in Canada</b>'+esc(s.rec)+lk(s.recSrc)+'</div>'
   + '<div class="unclear"><b>Details not yet confirmed</b>I couldn\u2019t open La Trobe\u2019s site to check its requirements, tuition or dates, so none are shown. Check the official page.</div>'
   + '<div class="ndeb">'+esc(NDEB)+'</div>'
   + lk(s.src);
  return '<div class="sd-top"><span class="badge b-intl">'+esc(s.country)+'</span><span class="sc-meta"><span>Checked '+(s.qual?US_CHECKED:INTL_CHECKED)+'</span><a href="'+esc(s.src[0][1])+'" target="_blank" rel="noopener">Official page</a></span></div>'
   + (s.nodates ? '<span class="badge b-stale">'+I.alert+'2028 dates not posted yet</span>' : '')
   + '<div class="rec"><b>Recognized for licensure in Canada</b>'+esc(s.rec)+lk(s.recSrc)+'</div>'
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
   + '<div class="checked">Last checked '+(s.qual?US_CHECKED+', from official school, CODA and ADEA pages':INTL_CHECKED+', from official school, council and application service pages')+'. Exchange rate from the Bank of Canada, '+FX_DATE+'.</div></div>';
}
const ALL_S = SCHOOLS.concat(INTL);
const SBY = Object.fromEntries(ALL_S.map(x=>[x.id,x]));
