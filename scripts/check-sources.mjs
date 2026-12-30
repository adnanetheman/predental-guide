// Visits every official source link in the site's data and compares each page with the last run.
// Usage: node scripts/check-sources.mjs --state state.json --out report-folder [--list]
// It never changes the site's data. REVIEW.md explains what to do with the result.

import fs from 'node:fs';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../public/', import.meta.url));
const AGENT = 'Mozilla/5.0 (compatible; source-link-check/1.0; weekly)';
const TIMEOUT = 30000, MAX_BYTES = 40e6, SAME_SITE_GAP = 2500, SITES_AT_ONCE = 12;
// Pages that are new every day by design. Only the link itself is checked.
const LINK_ONLY = [/bankofcanada\.ca\/rates/, /acuityinsights\.app\/dates-times/];
// How many runs in a row a page has to fail before it's reported as a problem.
const DOWN_RUNS = 2, BLOCKED_RUNS = 4;

const sleep = ms => new Promise(r => setTimeout(r, ms));
const hash = s => createHash('sha256').update(s).digest('hex').slice(0, 12);

// ---------- 1. Collect the links ----------
export function kindOf(label, url, fallback) {
  const t = label + ' ' + url;
  if (/tuition|\bfees?\b|cost|charges|financ|budget/i.test(t)) return 'Tuition and fees';
  if (/exchange rate/i.test(t)) return 'Exchange rates';
  if (/accredit|CDAC|Dental Council|CODA/i.test(label)) return 'Accreditation';
  if (/deadline|timeline|\bdates?\b/i.test(label)) return 'Dates';
  return fallback;
}
export function collect() {
  const html = fs.readFileSync(ROOT + 'index.html', 'utf8');
  const files = [...html.matchAll(/<script src="\/?(data\/[^"?]+\.js)/g)].map(m => m[1]);
  const uo = fs.readFileSync(ROOT + 'js/uottawa-gpa.js', 'utf8').match(/^const UO_RE[GP] = .*$/gm) || [];
  const src = files.map(f => fs.readFileSync(ROOT + f, 'utf8')).concat(uo).join('\n;');
  const D = vm.runInNewContext(src + '\n;({SCHOOLS, INTL, GM, EXP, TESTS, PROGRAMS, FX_SRC, OUAC_URL, UO_REG, UO_REP})');
  const pages = new Map();
  const add = (who, kind, [label, link]) => {
    const url = link.split('#')[0];
    const p = pages.get(url) || { url, link, label, kinds: new Set(), who: new Set() };
    p.kinds.add(kindOf(label, url, kind)); p.who.add(who); pages.set(url, p);
  };
  const names = {};
  for (const s of [...D.SCHOOLS, ...D.INTL]) {
    names[s.id] = s.name;
    for (const l of s.src || []) add(s.name, 'Admission requirements', l);
    for (const l of s.recSrc || []) add(s.name, 'Accreditation', l);
  }
  for (const id in D.GM) for (const l of D.GM[id].src) add(names[id], 'GPA method', l);
  for (const id in D.EXP) for (const l of D.EXP[id].src) add(names[id], 'Experiences', l);
  for (const t of D.TESTS) {
    const who = 'Admission test: ' + (t.name || t.n || t.t || t.id);
    for (const l of t.src || []) add(who, 'Test information', l);
    for (const r of t.res || []) if (r.g === 'official') add(who, 'Test information', [r.n, r.u]);
  }
  for (const p of D.PROGRAMS) for (const c of p.cohorts) add('uOttawa: ' + p.n, 'Program courses', [c.n || c.label || p.n, c.url]);
  for (const m of html.matchAll(/href="(https:\/\/catalogue\.uottawa\.ca\/[^"]+)"[^>]*>([^<]*)/g)) add('uOttawa', 'Course catalogue', [m[2], m[1]]);
  add('uOttawa', 'GPA method', D.UO_REG); add('uOttawa', 'GPA method', D.UO_REP);
  add('Ontario schools', 'GPA method', ['OUAC grade conversion table', D.OUAC_URL]);
  add('Schools abroad', 'Exchange rates', D.FX_SRC);
  return [...pages.values()].map(p => ({ ...p, kinds: [...p.kinds], who: [...p.who] }));
}

// ---------- 2. Turn a page into its main text ----------
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…', eacute: 'é', egrave: 'è', agrave: 'à', ccedil: 'ç', ecirc: 'ê', ocirc: 'ô', deg: '°' };
const point = n => { try { return String.fromCodePoint(n); } catch { return ' '; } };
const decode = s => s.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(\w+));/gi, (m, h, d, n) => h ? point(parseInt(h, 16)) : d ? point(+d) : ENT[n] ?? ENT[n.toLowerCase()] ?? ' ');
const DROP = new Set(['script', 'style', 'noscript', 'template', 'svg', 'nav', 'footer', 'iframe', 'button', 'select', 'dialog', 'video', 'audio']);
const BLOCK = new Set(['p', 'div', 'li', 'ul', 'ol', 'tr', 'table', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'section', 'article', 'dt', 'dd', 'dl', 'br', 'hr', 'blockquote', 'main', 'aside', 'header', 'details', 'summary', 'figcaption', 'caption']);
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const JUNK = /^(nav|navbar|navigation|menu|submenu|breadcrumbs?|cookies?|cookie-?(banner|notice|consent|bar)|ads?|advert\w*|social(-?(links|media|share|icons))?|share(-?(links|buttons|bar))?|skip-?links?|pagination|sr-only|visually-hidden)$/i;

export function mainText(html) {
  html = html.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1\s*>/gi, ' ');
  const run = strict => {
    const hasMain = /<main\b|role=["']?main\b/i.test(html);
    const out = []; let line = '', linkChars = 0, skip = null, main = null, inA = 0;
    const flush = () => {
      const t = line.replace(/\s+/g, ' ').trim();
      // A line that is only links and has no numbers is a menu.
      if (t && !(linkChars >= t.length * 0.9 && !/\d/.test(t))) out.push(t);
      line = ''; linkChars = 0;
    };
    for (const m of html.matchAll(/<(\/?)([a-z][a-z0-9-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>|([^<]+|<)/gi)) {
      if (m[4] !== undefined) {
        if (skip || (hasMain && !main)) continue;
        const t = decode(m[4]); line += t; if (inA) linkChars += t.replace(/\s+/g, ' ').trim().length; continue;
      }
      const close = !!m[1], tag = m[2].toLowerCase(), at = m[3] || '', isVoid = VOID.has(tag) || (/\/$/.test(at) && !BLOCK.has(tag));
      if (skip) { if (tag === skip.tag && !isVoid) { skip.n += close ? -1 : 1; if (!skip.n) skip = null; } continue; }
      if (hasMain) {
        if (main) { if (tag === main.tag) { main.n += close ? -1 : 1; if (!main.n) { flush(); main = null; continue; } } }
        else { if (!close && (tag === 'main' || /role=["']?main\b/i.test(at))) main = { tag, n: 1 }; continue; }
      }
      if (!close && !isVoid) {
        const names = ((at.match(/\b(?:class|id)\s*=\s*("[^"]*"|'[^']*')/gi) || []).join(' ').replace(/\b(class|id)\s*=/gi, ' ').replace(/["']/g, ' ')).split(/\s+/);
        if (DROP.has(tag) || (tag === 'header' && !main) || /role=["']?(navigation|banner|contentinfo|search)\b/i.test(at)
          || (strict && ['div', 'ul', 'section', 'aside', 'span', 'p'].includes(tag) && names.some(n => JUNK.test(n)))) { flush(); skip = { tag, n: 1 }; continue; }
      }
      if (tag === 'a') inA = close ? 0 : 1;
      if (tag === 'td' || tag === 'th') line += ' '; else if (BLOCK.has(tag)) flush();
    }
    flush(); return out;
  };
  // If the filter removed most of the page, its names were misleading, so keep everything.
  const a = run(true), b = run(false), size = x => x.join(' ').length;
  return size(a) >= size(b) * 0.4 ? a : b;
}

// ---------- 3. Turn the text into a fingerprint ----------
const MON = '(?:jan(?:uary|vier)?|feb(?:ruary)?|f[ée]vr(?:ier)?|mar(?:ch|s)?|apr(?:il)?|avr(?:il)?|may|mai|june?|juin|july?|juillet|aug(?:ust)?|ao[uû]t|sep(?:t(?:ember|embre)?)?|oct(?:ober|obre)?|nov(?:ember|embre)?|dec(?:ember)?|d[ée]c(?:embre)?)';
const DATES = new RegExp([
  '(?:(?:mon|tues|wednes|thurs|fri|satur|sun)day,?\\s+)?\\b' + MON + '\\.?\\s+\\d{1,2}(?:st|nd|rd|th)?(?:,?\\s+\\d{4})?\\b',
  '\\b\\d{1,2}(?:st|nd|rd|th|er)?\\s+' + MON + '\\.?(?:\\s+\\d{4})?\\b', '\\b\\d{4}-\\d{2}-\\d{2}\\b', '\\b\\d{1,2}/\\d{1,2}/\\d{2,4}\\b',
  '\\b\\d{1,2}:\\d{2}(?:\\s*[ap]\\.?m\\.?)?', '\\b\\d+\\s+(?:seconds?|minutes?|hours?|days?|weeks?|months?)\\s+ago\\b'].join('|'), 'gi');
const HOUSEKEEPING = /^(page )?(last )?(updated|modified|reviewed|published|posted|revised|mise? à jour|dernière (mise|modification))\b|©|\bcopyright\b|all rights reserved|\bcookies?\b|^share\b|^print\b|\bviews?$/i;
// Dates are kept in sentences like these, because a moved deadline is what this check is for.
const DATE_MATTERS = /deadline|\bdue\b|\bappl(y|ying|ication|ications|icants?)\b|admission|submi|\bcloses?\b|\bclosing\b|interview|tuition|\bfees?\b|registration|test date|\bDAT\b|casper|transcript|date limite|\bdemande|\bdépôt|\bconcours/i;

export function sentences(lines) {
  const out = new Map();
  for (const l of lines) for (const raw of l.split(/(?<=[.!?;])\s+(?=[A-ZÀ-Ý“"(])/)) {
    let s = raw.trim(); if (HOUSEKEEPING.test(s)) continue;
    if (!DATE_MATTERS.test(s)) s = s.replace(DATES, ' ');
    const n = s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}.,$€£%+]+/gu, ' ').replace(/[.,](?!\d)/g, ' ').replace(/\s+/g, ' ').trim();
    if (n.length < 3 || (n.length < 15 && !/\d/.test(n))) continue;
    out.set(hash(n), { n, s: raw.trim() });
  }
  return out;
}
const bag = S => hash([...S.values()].map(x => x.n).join(' ').split(' ').sort().join(' '));

// ---------- 4. Visit a page ----------
const WALL = /browser verification|just a moment|attention required|access denied|are you (a )?(human|robot)|verify(ing)? you are (a )?human|security check|request unsuccessful|pardon our interruption|captcha/i;
const GONE = /page (was |can(not|’t|'t) be |could not be )?not found|page can(not|’t|'t) be found|\b404\b|page introuvable/i;
const norm = u => { try { const x = new URL(u); return x.hostname.replace(/^www\./, '') + decodeURI(x.pathname).replace(/\/+$/, '').toLowerCase() + x.search; } catch { return u; } };

async function body(res) {
  const parts = []; let n = 0;
  if (res.body) for await (const c of res.body) { n += c.length; if (n > MAX_BYTES) throw new Error('page is too large'); parts.push(c); }
  return Buffer.concat(parts);
}
const pdfText = buf => execFileSync('pdftotext', ['-q', '-enc', 'UTF-8', '-', '-'], { input: buf, maxBuffer: 64e6, timeout: 60000 }).toString();
export async function visit(url) {
  let res, buf;
  try {
    res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(TIMEOUT), headers: { 'user-agent': AGENT, accept: 'text/html,application/pdf;q=0.9,*/*;q=0.8', 'accept-language': 'en-CA,en;q=0.9,fr;q=0.5' } });
    buf = await body(res);
  } catch (e) {
    const code = e.cause?.code || e.name;
    if (/CERT|ERR_TLS/.test(code)) return { st: 'broken', why: code === 'CERT_HAS_EXPIRED' ? 'the site’s security certificate has expired, so browsers show a warning' : 'the site’s security certificate has a problem (' + code + ')' };
    return code === 'ENOTFOUND' ? { st: 'broken', why: 'the site’s address no longer exists' } : { st: 'down', why: code === 'TimeoutError' ? 'the page took too long to answer' : 'the connection failed (' + (code === 'Error' ? e.message : code) + ')' };
  }
  const s = res.status, final = res.url || url, type = res.headers.get('content-type') || '';
  if (s === 404 || s === 410) {
    const wall = buf.length < 20000 && WALL.test(buf.toString().match(/<title[^>]*>([^<]*)/i)?.[1] || '');
    return wall ? { st: 'blocked', why: 'the site refuses automated visits' } : { st: 'broken', why: 'page not found (' + s + ')', final };
  }
  if ([401, 403, 405, 406, 429, 202, 999].includes(s)) return { st: 'blocked', why: 'the site refuses automated visits (' + s + ')' };
  if (s >= 400) return { st: 'down', why: 'the site returned an error (' + s + ')' };
  const moved = norm(final) !== norm(url) ? final : null;
  if (/pdf/i.test(type) || buf.subarray(0, 5).toString() === '%PDF-') {
    try { return { st: 'ok', moved, S: sentences(pdfText(buf).split(/\n\s*\n|\f/).map(x => x.replace(/\s+/g, ' '))) }; }
    catch { return { st: 'ok', moved, S: new Map([[hash(buf), { n: hash(buf), s: 'The PDF file was replaced.' }]]) }; }
  }
  const html = buf.toString(), title = decode(html.match(/<title[^>]*>([^<]*)/i)?.[1] || ''), lines = mainText(html), text = lines.join(' ');
  if (WALL.test(title) || (text.length < 1500 && WALL.test(text))) return { st: 'blocked', why: 'the site asks visitors to prove they’re human' };
  if (GONE.test(title)) return { st: 'broken', why: 'the page says “not found”', final };
  if (/\.pdf($|\?)/i.test(url)) return { st: 'broken', why: 'the link no longer opens a PDF', final };
  if (text.length < 200) return { st: 'blocked', why: 'the text only appears in a real browser' };
  return { st: 'ok', moved, S: sentences(lines) };
}

// ---------- 5. Compare with the last run ----------
export function compare(old, a, b) {
  // Sentences that differ between two visits a moment apart (rotating quotes, promotions) don't count.
  const now = new Map([...a].filter(([h]) => !b || b.has(h)));
  if (!old?.lines) return { now, added: [], removed: 0 };
  if (old.bag === bag(now)) return { now, added: [], removed: 0 };
  const was = new Set(old.lines);
  return { now, added: [...now].filter(([h]) => !was.has(h)).map(([, x]) => x.s), removed: old.lines.filter(h => !a.has(h) && !(b && b.has(h))).length };
}
async function checkPage(p, old) {
  let v = await visit(p.url);
  if (v.st !== 'ok') { await sleep(8000); const again = await visit(p.url); if (again.st === 'ok' || v.st === 'down') v = again; }
  const was = old || {}, r = { ...p, st: v.st, why: v.why || '', moved: v.moved || null, added: [], removed: 0, flags: [] };
  const keep = { lines: was.lines, bag: was.bag, moved: was.moved || null };
  if (v.st !== 'ok') {
    const miss = was.st === v.st ? (was.miss || 1) + 1 : 1;
    r.miss = miss; r.next = { st: v.st, miss, ...keep };
    if (v.st === 'broken' && was.st !== 'broken') r.flags.push('broken');
    if (v.st === 'down' && miss === DOWN_RUNS) r.flags.push('broken');
    if (v.st === 'blocked' && was.lines && miss === BLOCKED_RUNS) r.flags.push('broken');
    return r;
  }
  if (v.moved && norm(v.moved) !== norm(was.moved || '')) r.flags.push('moved');
  if (LINK_ONLY.some(x => x.test(p.url))) { r.next = { st: 'ok', moved: v.moved }; return r; }
  let c = compare(was, v.S);
  if (!was.lines || c.added.length || c.removed) {
    await sleep(6000); const w = await visit(p.url);
    c = compare(was, v.S, w.st === 'ok' ? w.S : null);
  }
  r.added = c.added; r.removed = c.removed; r.read = c.now.size;
  if (c.added.length || c.removed) r.flags.push('changed');
  r.next = { st: 'ok', moved: v.moved, bag: bag(c.now), lines: [...c.now.keys()] };
  return r;
}
export async function checkAll(pages, state) {
  const sites = Object.values(Object.groupBy(pages, p => new URL(p.url).hostname.split('.').slice(-2).join('.'))), out = [];
  await Promise.all(Array.from({ length: SITES_AT_ONCE }, async () => {
    for (let g; (g = sites.shift());) for (const p of g) { out.push(await checkPage(p, state[p.url])); await sleep(SAME_SITE_GAP); }
  }));
  return out.sort((a, b) => a.who[0].localeCompare(b.who[0]) || a.url.localeCompare(b.url));
}

// ---------- 6. Write the report ----------
// Text from other sites is shown as plain text: no links, mentions or formatting.
const plain = s => String(s).replace(/[\p{C}`<>]/gu, ' ').replace(/\s+/g, ' ').trim();
const quote = s => { const t = plain(s); return '`' + (t.length > 220 ? t.slice(0, 220) + '…' : t) + '`'; };
const link = u => '<' + new URL(u).href.replace(/[<>\s]/g, encodeURIComponent) + '>';
const count = (n, one, many) => n + ' ' + (n === 1 ? one : many);
const who = w => w.length > 4 ? w.slice(0, 3).join(', ') + ' and ' + (w.length - 3) + ' more' : w.join(', ');

export function report(R, { first, today }) {
  const pick = f => R.filter(r => r.flags.includes(f)), ch = pick('changed'), br = pick('broken'), mv = pick('moved');
  const parts = [ch.length && count(ch.length, 'page', 'pages') + ' changed', br.length && count(br.length, 'broken link', 'broken links'), mv.length && count(mv.length, 'link', 'links') + ' moved'].filter(Boolean);
  const head = r => '- [ ] **' + plain(who(r.who)) + '** · ' + r.kinds.join(', ') + ' · ' + plain(r.label) + '\n  ' + link(r.link);
  const still = R.filter(r => !r.flags.includes('broken') && (r.st === 'broken' || (r.st === 'down' && r.miss > DOWN_RUNS)));
  const hidden = R.filter(r => r.st === 'blocked' || (r.st === 'down' && r.miss < DOWN_RUNS));
  const B = [];
  if (first) B.push('This is the first run, so there was nothing to compare with yet. Page changes are reported from the next run on.');
  if (ch.length) B.push('## Changed pages', ch.map(r => head(r) + '\n' + [...r.added.slice(0, 3).map(a => '  - New wording: ' + quote(a)), r.added.length > 3 && '  - ' + count(r.added.length - 3, 'more new sentence', 'more new sentences'), r.removed && '  - ' + count(r.removed, 'earlier sentence is', 'earlier sentences are') + ' gone or reworded'].filter(Boolean).join('\n')).join('\n'));
  if (br.length) B.push('## Broken links', br.map(r => head(r) + '\n  - ' + plain(r.why) + (r.st === 'broken' ? '' : ', ' + r.miss + ' runs in a row')).join('\n'));
  if (mv.length) B.push('## Links that now go somewhere else', mv.map(r => head(r) + '\n  - Now goes to ' + link(r.moved)).join('\n'));
  if (still.length) B.push('## Still broken from an earlier check', still.map(r => head(r).replace('- [ ] ', '- ')).join('\n'));
  if (hidden.length) B.push('<details><summary>' + count(hidden.length, 'page', 'pages') + ' couldn’t be read this time</summary>\n\nThese may work fine in your browser, so they aren’t counted as broken. Open them by hand when you review the school.\n\n' + hidden.map(r => head(r).replace('- [ ] ', '- ') + '\n  - ' + plain(r.why)).join('\n') + '\n\n</details>');
  let bodyText = B.concat('---\nWhat to do: follow [REVIEW.md](../blob/main/REVIEW.md). Checked ' + count(R.length, 'link', 'links') + ' on ' + today + '.').join('\n\n');
  if (bodyText.length > 60000) bodyText = bodyText.slice(0, 59000).replace(/\n[^\n]*$/, '') + '\n\nThis list was too long to show in full. The rest is in the run’s log.';
  return { title: parts.length ? 'Source check: ' + parts.join(', ') : null, body: bodyText };
}

// ---------- Run ----------
async function run() {
  const arg = n => { const i = process.argv.indexOf('--' + n); return i < 0 ? null : process.argv[i + 1] || ''; };
  const pages = collect();
  if (process.argv.includes('--list')) { for (const p of pages) console.log([p.who.length > 3 ? p.who.length + ' schools' : p.who.join(', '), p.kinds.join(', '), p.link].join(' | ')); console.log(pages.length + ' links'); return; }
  const file = arg('state'), out = arg('out');
  if (!file || !out) throw new Error('Use --state <file> and --out <folder>, or --list.');
  const had = fs.existsSync(file), state = had ? JSON.parse(fs.readFileSync(file, 'utf8')).pages : {};
  const R = await checkAll(pages, state);
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', dateStyle: 'long' }).format(new Date());
  const { title, body: text } = report(R, { first: !had, today });
  for (const r of R) console.log([r.flags.join('+') || '-', r.st, r.read ?? '', r.who[0], r.link, r.why, r.moved ? '-> ' + r.moved : ''].join(' | '));
  const ok = R.filter(r => r.st === 'ok').length;
  console.log(ok + ' of ' + R.length + ' pages opened. ' + (title || 'Nothing changed.'));
  // If hardly anything opened, the problem is this machine's connection, not the schools.
  if (ok < R.length / 3) throw new Error('Fewer than a third of the pages opened, so this run was thrown away.');
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(out + '/state.json', JSON.stringify({ made: today, pages: Object.fromEntries(R.map(r => [r.url, r.next])) }));
  fs.writeFileSync(out + '/summary.md', '# ' + (title || 'Source check: nothing changed') + '\n\n' + text + '\n');
  if (title) { fs.writeFileSync(out + '/title.txt', title); fs.writeFileSync(out + '/issue.md', text); }
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) await run();
