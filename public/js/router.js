// Shows the right page for the # part of the address.

// pages (hash routing)
const PAGES = ['home','courses','experiences','schools','deadlines','tests','about'];
const PAGE_ALIAS = {top:'home', checker:'courses', map:'schools', data:'about', 'tests-casper':'tests', 'tests-cdat':'tests', 'tests-adat':'tests', 'tests-compare':'tests', 'tests-mmi':'tests'};
const PAGE_TITLE = {home:'Predental Guide', courses:'My courses \u00b7 Predental Guide', experiences:'Experiences \u00b7 Predental Guide', schools:'Schools \u00b7 Predental Guide', deadlines:'Deadlines \u00b7 Predental Guide', tests:'Tests \u00b7 Predental Guide', about:'About \u00b7 Predental Guide'};
let curPage = null, pendingCard = null;
function route(first){
  const h = ((window.location && window.location.hash) || '').slice(1);
  const pg = PAGES.includes(h) ? h : PAGE_ALIAS[h] || 'home';
  for (const el of document.querySelectorAll('.page')) el.hidden = el.dataset.page!==pg;
  for (const a of document.querySelectorAll('[data-pg]')) { if (a.dataset.pg===pg) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current'); }
  const cta = document.querySelector('.nav-cta'); if (cta) cta.hidden = pg==='courses';
  document.title = PAGE_TITLE[pg];
  const changed = curPage!==pg; curPage = pg;
  closePop(); popCloseAll(true);
  const card = pendingCard; pendingCard = null;
  const anc = /^tests-/.test(h) ? $(h) : null;
  if (anc){ const go = () => anc.scrollIntoView({behavior:'instant', block:'start'}); go(); window.requestAnimationFrame?.(go); setTimeout(go, 80); anc.setAttribute('tabindex','-1'); anc.focus({preventScroll:true}); }
  else if (!card && (changed || !first)){ const top = () => window.scrollTo?.({top:0, left:0, behavior:'instant'}); top(); window.requestAnimationFrame?.(top); setTimeout(top, 80); }
  if (!card && !anc && !first && changed){ const hd = document.querySelector('.page[data-page="'+pg+'"] h1, .page[data-page="'+pg+'"] h2'); if (hd){ hd.setAttribute('tabindex','-1'); hd.focus({preventScroll:true}); } }
  if (pg==='schools' && mode==='globe' && G){ const v=$('mapView'); G.width(v.clientWidth).height(v.clientHeight); }
  if (pg==='schools' && mode==='flat' && $('pinG')) $('pinG').innerHTML = flatPins();
  if (card){ showCard(card); setTimeout(()=>showCard(card), 80); }
  jgSoon();
}
addEventListener('hashchange', ()=>route(false));
document.addEventListener('click', e=>{ const a = e.target.closest && e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href')==='#'+curPage){ e.preventDefault(); window.scrollTo?.({top:0, left:0, behavior:'instant'}); } });
