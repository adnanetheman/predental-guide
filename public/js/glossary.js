// Adds the small "i" buttons and their pop-ups.

const JG_RE = /\b(OMSAS|OUAC|cote R|CDAC|CODA|MMI|AADSAS|Atlantic Bridge)\b/g;
const JG_SKIP = 'a,button,select,option,textarea,input,label,summary,script,style,svg,nav,.tabbar,.strip,.jg,.dl-date,[aria-hidden="true"],#changelog,#popHold,h1';
function jgScan(){
  const roots = [document.querySelector('.page:not([hidden])'), DLG.pop.el.open ? DLG.pop.b : null].filter(Boolean);
  for (const root of roots){
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode:n=>{ JG_RE.lastIndex = 0; return JG_RE.test(n.data) && !n.parentElement.closest(JG_SKIP) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; }});
    const L = []; let n; while ((n = tw.nextNode())) L.push(n);
    for (let node of L){
      let pos = 0;
      for (;;){
        JG_RE.lastIndex = pos; const m = JG_RE.exec(node.data); if (!m) break;
        const term = m[1], scope = node.parentElement.closest('.pop-bd,.card,.dl-item,.dl-warn li,section,.page');
        if (!scope || scope.querySelector('.jg[data-jg="'+term+'"]')){ pos = m.index + term.length; continue; }
        const after = node.splitText(m.index + term.length);
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'jg'; b.dataset.jg = term; b.textContent = 'i';
        b.setAttribute('aria-label', 'What is '+term+'?'); b.setAttribute('aria-haspopup', 'dialog');
        node.parentNode.insertBefore(b, after);
        node = after; pos = 0;
      }
    }
  }
}
let jgRaf = 0;
function jgSoon(){ if (!jgRaf) jgRaf = (window.requestAnimationFrame||setTimeout)(()=>{ jgRaf = 0; jgScan(); }); }
if (typeof MutationObserver!=='undefined') new MutationObserver(ms=>{ if (ms.some(m=>!(m.target.closest && m.target.closest('.ptimer,#mapView')))) jgSoon(); }).observe(document.body, {childList:true, subtree:true});
function tipOpen(term, btn){
  const was = TIP; TIP = {term, from:btn, pushed:was ? was.pushed : false};
  DLG.tip.t.textContent = term;
  DLG.tip.b.innerHTML = '<p style="margin:0">'+esc(JG[term])+'</p>';
  dlgShow(DLG.tip, TIP);
  const el = DLG.tip.el;
  if (wideScreen()){
    const r = btn.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
    let top = r.bottom + 8; if (top + h > innerHeight - 12) top = Math.max(12, r.top - h - 8);
    el.style.left = Math.round(Math.min(Math.max(12, r.left + r.width/2 - w/2), innerWidth - w - 12))+'px'; el.style.top = Math.round(top)+'px';
  } else { el.style.left = el.style.top = ''; }
  DLG.tip.t.focus({preventScroll:true});
}
document.addEventListener('click', e=>{ const b = e.target.closest && e.target.closest('.jg'); if (b){ e.preventDefault(); tipOpen(b.dataset.jg, b); } });
