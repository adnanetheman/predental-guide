// Deadlines page and calendar file.

const dlSrc = x => x.src || SBY[x.s].src[0];
const dlNm = sc => sc.name + (sc.country ? ' ('+sc.country+')' : '');
const MON3 = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const pd = iso => { const [y,m,d] = iso.split('-').map(Number); return new Date(y,m-1,d); };
const todayD = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
const dlId = x => x.s+'|'+x.t+'|'+(x.d||x.when);
const dls = {f:'all', pick:new Set(), off:new Set()};
const dlSchools = () => {
  if (dls.f==='match') return new Set(isOn('Canada') ? results.filter(x=>/match|check/.test(x.r.state)).map(x=>x.s.id) : []);
  if (dls.f==='pick') return new Set([...dls.pick].filter(id=>isOn(cOf(SBY[id]))));
  return new Set(ALL_S.filter(x=>isOn(cOf(x))).map(x=>x.id));
};
function dlShown(){
  const set = dlSchools(), t = todayD();
  const dated = DL.filter(x=>x.d && set.has(x.s)).sort((a,b)=>a.d.localeCompare(b.d) || a.s.localeCompare(b.s));
  const up = dated.filter(x=>pd(x.e||x.d) >= t), past = dated.filter(x=>pd(x.e||x.d) < t).reverse();
  return {up, past, warn: DL.filter(x=>!x.d && set.has(x.s))};
}
function dlRow(x, past){
  const sc = SBY[x.s], id = dlId(x), un = !x.d, D = un ? null : pd(x.d), days = un ? 0 : Math.round((D - todayD())/864e5), on = !dls.off.has(id);
  const when = x.when || (MON3[D.getMonth()]+' '+D.getDate()+', '+D.getFullYear()+(x.e ? ' to '+MON3[pd(x.e).getMonth()]+' '+pd(x.e).getDate() : ''));
  const tag = un ? '<span class="dl-tag soon">Not confirmed</span>' : past ? '' : (days<=0 ? '<span class="dl-tag soon">Now</span>' : days<=60 ? '<span class="dl-tag'+(days<=14?' soon':'')+'">In '+days+' day'+(days>1?'s':'')+'</span>' : '');
  const box = un ? '' : '<div class="dl-date" aria-hidden="true"><small>'+(x.e?'From ':'')+MON3[D.getMonth()]+'</small><b>'+D.getDate()+'</b><small>'+D.getFullYear()+'</small></div>';
  return '<li class="dl-item'+(past?' past':'')+(un?' un':'')+'">'+box
    + '<button type="button" class="dl-open" data-dlopen="'+esc(id)+'" aria-haspopup="dialog"><b>'+esc(sc.name)+'</b><span>'+esc(x.t)+(un || x.e || x.when ? ' \u00b7 '+esc(when) : '<span class="sr">, '+esc(when)+'</span>')+'</span></button>'
    + '<div class="dl-side">'+tag+(past || un ? '' : '<label class="chk"><button type="button" class="switch sm" role="switch" data-cal="'+esc(id)+'" aria-checked="'+on+'" aria-label="Add '+esc(dlNm(sc)+', '+x.t+', '+when)+' to the calendar file"></button></label>')+'</div></li>';
}
function drawDeadlines(){
  const {up, past, warn} = dlShown();
  $('dlPick').hidden = dls.f!=='pick';
  $('dlPick').innerHTML = ALL_S.filter(x=>isOn(cOf(x))).map(x=>'<button type="button" class="chip" data-dp="'+x.id+'" aria-pressed="'+dls.pick.has(x.id)+'">'+esc(dlNm(x))+'</button>').join('');
  for (const b of $('dlTabs').children) b.setAttribute('aria-pressed', b.dataset.df===dls.f);
  const empty = dls.f==='pick' && !dls.pick.size ? 'Pick one or more schools above to see their dates.' : dls.f==='match' && !dlSchools().size ? 'You don\u2019t match a Canadian school yet. <a href="#courses">'+(hasInput(st) ? 'Update my courses' : 'Add my courses')+'</a>' : 'No confirmed dates coming up for these schools.';
  $('dlList').innerHTML = up.length ? up.map(x=>dlRow(x,false)).join('') : '<li class="empty">'+empty+'</li>';
  $('dlPast').innerHTML = past.map(x=>dlRow(x,true)).join('');
  $('dlPastT').textContent = 'Past dates ('+past.length+')'; $('dlPastD').hidden = !past.length;
  $('dlWarn').innerHTML = warn.map(x=>dlRow(x,false)).join('');
  $('dlWarnBox').hidden = !warn.length; $('dlChoose').hidden = !up.length;
  const sel = calSel();
  $('calCount').textContent = sel.length ? sel.length+' upcoming date'+(sel.length>1?'s':'') : 'No dates selected';
  $('calBtn').disabled = !sel.length;
}
function dlClick(e){
  const o=e.target.closest('[data-dlopen]'); if (o){ const id=o.dataset.dlopen; popOpen('dl', id, o, {small:1, refind:()=>[...document.querySelectorAll('[data-dlopen]')].find(b=>b.dataset.dlopen===id)}); return; }
  const b=e.target.closest('[data-cal]'); if(!b){ const l=e.target.closest('label.chk'); if(l){ e.preventDefault(); l.querySelector('button').click(); } return; }
  const id=b.dataset.cal; dls.off.has(id)?dls.off.delete(id):dls.off.add(id); drawDeadlines();
  [...document.querySelectorAll('[data-cal]')].find(x=>x.dataset.cal===id)?.focus();
}
const calSel = () => dlShown().up.filter(x=>!dls.off.has(dlId(x)));
const icsEsc = t => String(t).replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\n/g,'\\n');
const icsDay = iso => iso.replace(/-/g,'');
const nextDay = iso => { const D = pd(iso); D.setDate(D.getDate()+1); return D.getFullYear()+String(D.getMonth()+1).padStart(2,'0')+String(D.getDate()).padStart(2,'0'); };
const fold = l => { const out=[]; let cur=''; for (const ch of l){ if (new TextEncoder().encode(cur+ch).length > 74){ out.push(cur); cur=' '+ch; } else cur+=ch; } out.push(cur); return out.join('\r\n'); };
function buildIcs(list){
  const n = new Date(), stamp = n.getUTCFullYear()+String(n.getUTCMonth()+1).padStart(2,'0')+String(n.getUTCDate()).padStart(2,'0')+'T'+String(n.getUTCHours()).padStart(2,'0')+String(n.getUTCMinutes()).padStart(2,'0')+'00Z';
  const L = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Predental Guide//Deadlines//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:Dental school deadlines'];
  for (const x of list){
    const sc = SBY[x.s], sum = dlNm(sc)+': '+x.t, sr = dlSrc(x);
    L.push('BEGIN:VEVENT','UID:'+icsDay(x.d)+'-'+x.s+'-'+x.t.replace(/[^a-z0-9]+/gi,'').toLowerCase().slice(0,30)+'@predental-guide','DTSTAMP:'+stamp,
      'DTSTART;VALUE=DATE:'+icsDay(x.d),'DTEND;VALUE=DATE:'+nextDay(x.e||x.d),'SUMMARY:'+icsEsc(sum),
      'DESCRIPTION:'+icsEsc(x.t+(x.when?' ('+x.when+')':'')+'.\nSource: '+sr[0]+', '+sr[1]+'\nAlways confirm dates on the school\u2019s official page.'),
      'URL:'+sr[1],'TRANSP:TRANSPARENT',
      'BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:-P14D','DESCRIPTION:'+icsEsc('In two weeks: '+sum),'END:VALARM','END:VEVENT');
  }
  L.push('END:VCALENDAR');
  return L.map(fold).join('\r\n')+'\r\n';
}
const gcal = x => 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(dlNm(SBY[x.s])+': '+x.t)+'&dates='+icsDay(x.d)+'/'+nextDay(x.e||x.d)+'&details='+encodeURIComponent('Source: '+dlSrc(x)[1]+'\nAlways confirm dates on the school\u2019s official page.');
function saveFile(filename, text, type){
  const url = URL.createObjectURL(new Blob([text], {type})), a = document.createElement('a');
  a.href = url; a.download = filename; a.hidden = true;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url), 60000);
}
function calFallback(list, ics, why){
  const fb = $('calFb'); fb.hidden = false;
  fb.innerHTML = '<p style="margin:0">'+esc(why)+' You can add each date to Google Calendar instead, or copy the calendar file\u2019s text into a file named deadlines.ics.</p><ul>'
    + list.map(x=>'<li><a href="'+esc(gcal(x))+'" target="_blank" rel="noopener">'+esc(dlNm(SBY[x.s])+': '+x.t)+'</a></li>').join('')
    + '</ul><button type="button" class="btn btn-outline" id="calCopy" style="margin-top:8px">Copy calendar file</button><textarea id="calTxt" readonly aria-label="Calendar file text">'+esc(ics)+'</textarea>';
}
$('calBtn').addEventListener('click', ()=>{
  const list = calSel(); if (!list.length) return;
  const ics = buildIcs(list);
  $('calFb').hidden = true;
  try { saveFile('dental-school-deadlines.ics', ics, 'text/calendar;charset=utf-8'); $('calFb').hidden=false; $('calFb').textContent='Saved '+list.length+' date'+(list.length>1?'s':'')+'. Open the file to add them to your calendar.'; }
  catch(e){ calFallback(list, ics, 'The download didn\u2019t work here.'); }
});
$('calFb').addEventListener('click', async e=>{
  if (!e.target.closest('#calCopy')) return;
  try { await navigator.clipboard.writeText($('calTxt').value); e.target.textContent='Copied'; }
  catch(err){ $('calTxt').select(); e.target.textContent='Select the text below and copy it'; }
});
$('dlTabs').addEventListener('click', e=>{ const b=e.target.closest('[data-df]'); if(!b) return; dls.f=b.dataset.df; drawDeadlines(); b.focus(); });
$('dlPick').addEventListener('click', e=>{ const b=e.target.closest('[data-dp]'); if(!b) return; const id=b.dataset.dp; dls.pick.has(id)?dls.pick.delete(id):dls.pick.add(id); drawDeadlines(); document.querySelector('[data-dp="'+id+'"]')?.focus(); });
for (const id of ['dlList','dlWarn','dlPast']) $(id).addEventListener('click', dlClick);
$('dlChoose').addEventListener('click', e=>{ const on = $('dlList').classList.toggle('choosing'); e.currentTarget.setAttribute('aria-pressed', on); e.currentTarget.textContent = on ? 'Done' : 'Choose dates'; });
