// Reads the text of a uOttawa unofficial transcript. Text in, courses out: nothing here touches the page or saves anything.

// What each symbol in the transcript's legend becomes in this guide's grade list.
// skip: left out unless the student ticks it. note: shown beside the course.
const TR_SYM = {
  S:{g:'S'}, P:{g:'S', note:'P (pass) is shown as S.'}, CR:{g:'S', note:'CR (credited) is shown as S.'},
  NS:{g:'NS'}, NC:{g:'NS', note:'NC (no credit) is shown as NS.'},
  EIN:{g:'F', note:'EIN (failure, incomplete) counts as an F.'}, ABS:{g:'F', note:'ABS (absent) counts as an F.'}, DNW:{g:'F', note:'DNW (absent) counts as an F.'},
  DR:{g:'W', skip:1, note:'Withdrawn. It doesn\u2019t count toward your GPA or school requirements, so it\u2019s left out.'},
  AEC:{g:'IP'}, CTN:{g:'IP', note:'Continuing, so it\u2019s shown as in progress.'}, DFR:{g:'IP', note:'Deferred, so it\u2019s shown as in progress.'}, INC:{g:'IP', note:'Incomplete, so it\u2019s shown as in progress.'},
  AUD:{g:'', skip:1, note:'Audited, with no credit, so it\u2019s left out.'},
  Q:{g:'S', noTerm:1, note:'Transfer credit. It counts toward school requirements, but not your GPA.'},
  X:{g:'', skip:1, noTerm:1, note:'Exemption, with no credit, so it\u2019s left out.'}
};
const TR_G = '(?:[A-D]\\+|[A-C]-|EIN|ABS|DNW|AEC|CTN|DFR|INC|AUD|DR|NS|NC|CR|[A-FSPQX])';
const TR_U = '(?:\\d{1,2}\\.\\d{1,2}|CR|NC|N\\/A)';
const TR_FULL = new RegExp('(?:^|\\s)('+TR_G+')\\s+('+TR_U+')(?=\\s|$)');      // grade, then units
const TR_LAST = new RegExp('(?:^|\\s)('+TR_G+')\\s*$');                         // grade at the end of the line
const TR_CODE = /^([A-Z]{3})\s*-?\s*(\d{4})(?!\d)[A-Z]?\s*/;
const TR_SEAS = {fall:'Fall', automne:'Fall', winter:'Winter', hiver:'Winter', summer:'Summer', 'spring/summer':'Summer', spring:'Summer', '\u00e9t\u00e9':'Summer', ete:'Summer', 'printemps/\u00e9t\u00e9':'Summer', printemps:'Summer'};
const TR_SEAS_RE = '(spring\\s*\\/\\s*summer|printemps\\s*\\/\\s*\u00e9t\u00e9|fall|winter|summer|spring|automne|hiver|\u00e9t\u00e9|ete|printemps)';
const TR_T1 = new RegExp('^(\\d{4})\\s+(?:trimestre\\s+(?:d[\u2019\']\\s*|de\\s+)?)?'+TR_SEAS_RE+'(?:\\s+(?:term|session))?$', 'i');
const TR_T2 = new RegExp('^(?:trimestre\\s+(?:d[\u2019\']\\s*|de\\s+l[\u2019\']\\s*)?)?'+TR_SEAS_RE+'(?:\\s+term)?\\s+(\\d{4})$', 'i');
const TR_STOP = /^(?:TGPA|CGPA|MPT|MPC|Earned|Course\b|Cours\b|Description|Page \d|Academic standing|Dean|Scholarships|End of|Start of|Name|Student ID|OEN|Print Date|Unofficial|Honours|Bachelor|Baccalaur|Transfer Credit|LEGEND|GRADES|SYMBOLS|UNITS)/i;

function trTerm(line){
  let m = TR_T1.exec(line), y, s;
  if (m) [, y, s] = m; else if ((m = TR_T2.exec(line))) [, s, y] = m; else return null;
  return TR_SEAS[s.toLowerCase().replace(/\s*\/\s*/,'/')]+' '+y;
}
// Tidies pasted text into one trimmed line per row.
function trLines(text){
  let t = String(text).normalize('NFC').replace(/[\u2212\u2013\u2014\u2010\u2011]/g,'-').replace(/\r\n?/g,'\n').replace(/[^\S\n]+/g,' ');
  // Some apps paste each table cell on its own line: put the two halves of a course code back together.
  t = t.replace(/^ ?([A-Z]{3}) ?\n+ ?(\d{4})(?=\s|$)/gm, '$1 $2');
  const split = x => x.split('\n').map(l=>l.trim()).filter(Boolean);
  let L = split(t);
  // Others paste everything on one line: start a new line at each course code, term and total.
  if (L.length<4 || !L.some(l=>TR_CODE.test(l))) L = split(t.replace(/(^|\s)(?=[A-Z]{3} ?\d{4}\s)/g,'\n').replace(/\s(?=\d{4} (?:Fall|Winter|Summer|Spring)\b)/g,'\n').replace(/(\bTerm)\s/g,'$1\n').replace(/\s(?=(?:TGPA|CGPA|Earned|Course|Dean's|Academic standing)\b)/g,'\n'));
  return L;
}
function trRow(cur){
  const s = cur.s, first = cur.first;
  let m = TR_FULL.exec(s), sym = '', units = null, title = '', zero = false;
  if (m){ sym = m[1]; title = s.slice(0, m.index); if (/^\d/.test(m[2])) units = +m[2]; else zero = m[2]==='CR'; }
  else if ((m = TR_LAST.exec(first))){ sym = m[1]; title = first.slice(0, m.index); }
  else { const n = /\s(\d{1,2}\.\d{2})(?=\s|$)/.exec(first); title = n ? first.slice(0, n.index) : first; if (n) units = +n[1]; }
  if (units!==null && (!units || units>30 || units*2%1)) units = null; // no units earned, or an average read by mistake
  title = title.replace(/\s+/g,' ').trim();
  return {code:cur.code, title, units, zero, sym, term:cur.term, earned: m && units ? units : 0};
}
// Returns the courses found, and any term whose units don't add up to the transcript's own total.
function parseTranscript(text){
  const rows = [], checks = [];
  let term = '', cur = null, tgpa = {};
  const flush = () => { if (cur) rows.push(trRow(cur)); cur = null; };
  for (const line of trLines(text)){
    const t = trTerm(line), c = TR_CODE.exec(line);
    if (t){ flush(); term = t; }
    else if (c){ flush(); const rest = line.slice(c[0].length); cur = {code:c[1]+' '+c[2], first:rest, s:rest, term, n:0}; }
    else if (TR_STOP.test(line)){
      flush();
      const m = /^TGPA\b.*?\bTotal (\d+\.\d\d)\b/.exec(line); if (m && term) tgpa[term] = (tgpa[term]||0) + +m[1];
      if (/^Transfer Credit/i.test(line)) term = '';
    }
    else if (cur && !TR_FULL.test(cur.s) && cur.n<8){ cur.s += ' '+line; cur.n++; }
    // A row with a grade and units but no code we can read. Average and class size follow on a real one.
    else if (/\s(?:\d{1,2}\.\d{2}|N\/A)(?:\s|$)/.test(line) && TR_FULL.test(line) && /[a-z]{3}/.test(line)){ flush(); rows.push({...trRow({code:'', first:line, s:line, term}), bad:1}); }
  }
  flush();
  for (const t in tgpa){ const got = rows.filter(r=>r.term===t).reduce((a,r)=>a+r.earned, 0); if (Math.abs(got-tgpa[t])>.01) checks.push({term:t, want:tgpa[t], got}); }
  return {rows, checks};
}
