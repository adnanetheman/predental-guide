// Small animations. All of them are optional: the page is complete and correct before any of them run.
// They stay between 0.15 and 0.4 seconds, never loop, and are off when the student's device asks for less motion.
// The rest (page intro, pop-ups, hover, timer ring) is in the "motion" part of styles.css.

const EASE = 'cubic-bezier(.2,.7,.3,1)'; // starts quickly, settles gently, no bounce
const canMove = el => !!(el && el.animate && !RM() && document.visibilityState!=='hidden');
function fadePage(el){ if (canMove(el)) el.animate([{opacity:0},{opacity:1}], {duration:200, easing:'ease-out'}); }
function popIn(el){ if (canMove(el)) el.animate([{opacity:0, transform:'scale(.8)'},{opacity:1, transform:'none'}], {duration:250, easing:EASE}); }

// What the student last saw on Home and on the school cards. Results usually change on My courses,
// so the change plays when they next open the page that shows it.
const seen = {home:null, cards:null};
const homeNow = () => ({n:results.filter(x=>x.r.state==='match'||x.r.state==='check').length, bars:[...$('sumSplit').children].map(b=>b.style.width), lab:Object.fromEntries(results.map(x=>[x.s.id, stLabel(x.r)]))});
let countRun = 0;
function countTo(from, to){
  const el = $('sumBig').firstChild, run = ++countRun, t0 = performance.now(), box = $('summary');
  if (from===to || !canMove(box)) return;
  const end = () => { if (run===countRun){ countRun++; el.data = to; box.removeAttribute('aria-busy'); } };
  box.setAttribute('aria-busy','true'); // screen readers hear only the final number
  const step = t => { if (run!==countRun) return; const k = Math.min(1, Math.max(0, (t-t0)/350)); if (k===1) return end(); el.data = Math.round(from+(to-from)*(1-(1-k)*(1-k))); requestAnimationFrame(step); };
  el.data = from; requestAnimationFrame(step); setTimeout(end, 400); // the number is right even if the browser skips frames
}
// Called after results are drawn and after a page opens.
function showChanges(){
  if (!results.length) return;
  if (!seen.home){ seen.home = homeNow(); seen.cards = {...seen.home.lab}; return; } // first load: nothing has changed yet
  if (curPage==='home'){
    const a = seen.home, b = homeNow(); seen.home = b;
    if (!$('summary').hidden){
      countTo(a.n, b.n);
      [...$('sumSplit').children].forEach((el,i)=>{ if (a.bars[i]!==b.bars[i] && canMove(el)) el.animate([{width:a.bars[i]},{width:b.bars[i]}], {duration:350, easing:EASE}); });
      for (const li of $('sumList').children){ const id = li.firstChild.dataset.go; if (a.lab[id]!==b.lab[id]) popIn(li.querySelector('.dot')); }
    }
  }
  if (curPage==='schools' && !$('schList').hidden) for (const {s, r} of results){
    const lab = stLabel(r), el = $('s-'+s.id); if (!el || seen.cards[s.id]===lab) continue;
    seen.cards[s.id] = lab; popIn(el.querySelector('.badge'));
  }
}
