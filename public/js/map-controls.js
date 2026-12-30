// Map legend, list and buttons.

// legend and list
function drawLegend(){
  const ks = ['match','check','gaps','qc','intl'];
  $('legend').innerHTML = ks.map(k=>'<li><i class="dot d-'+k+'"></i>'+esc(KLAB[k])+'</li>').join('');
}
function drawMapList(){
  const groups = CTY.filter(c=>HAS(c) && isOn(c));
  const n = pinList().length;
  $('mapListT').textContent = 'Schools on the map ('+n+')';
  $('mapList').innerHTML = groups.length ? groups.map(c=>'<h4>'+esc(c)+'</h4><ul>'+pinList().filter(p=>cOf(p.s)===c).map(p=>
    '<li><span class="dot d-'+p.k+'" aria-hidden="true"></span><div><b>'+esc(p.s.name)+'</b><span>'+esc(GEO[p.s.id][0])+' \u00b7 '+esc(p.t)+'</span></div>'
    + '<div class="ml-act"><button type="button" class="btn btn-ghost sm" data-show="'+p.s.id+'" aria-label="Show '+esc(p.s.name)+' on the map">Show on map</button><button type="button" class="btn btn-outline sm" data-card="'+p.s.id+'" aria-label="See the full card for '+esc(p.s.name)+'">See card</button></div></li>').join('')+'</ul>').join('')
    : '<p class="checked">No countries are turned on.</p>';
}
function drawMap(){
  if (!$('mapView')) return;
  drawCty(); drawLegend(); drawMapList();
  if (popId && !isOn(cOf(SBY[popId]))) closePop(); else if (popId) openPop(popId, null);
  if (mode==='flat' && $('pinG')){ $('pinG').innerHTML = flatPins(); tintFlat(); }
  if (mode==='globe' && G){ regroupGlobe(true); if (landTex) paintLand(); else if (G.polygonsData().length) G.polygonCapColor(G.polygonCapColor()); }
  for (const b of document.querySelectorAll('[data-mv]')){ b.setAttribute('aria-pressed', b.dataset.mv===(mode||wantMode())); }
}
let modeRun = 0; // the latest map style asked for wins, even if the globe finishes loading later
async function setMode(m){
  const run = ++modeRun;
  closePop(); zoomed = null; $('mapBack').hidden = true; vb = VB0.slice(); markRegion(null);
  await loadLand(); if (run!==modeRun) return;
  if (m==='globe'){
    if (mode!=='flat'){ mode='flat'; drawFlat(); }
    $('mapStatus').textContent = 'Loading the 3D globe\u2026'; $('mapNote').textContent = 'Loading the 3D globe\u2026 The flat map works in the meantime.';
    try { await loadGlobeLib(); if (run!==modeRun) return; mode='globe'; buildGlobe(); $('mapStatus').textContent = ''; $('mapNote').textContent = 'Drag to turn, pinch or scroll to zoom, and tap a pin to see a school.'; }
    catch(e){ if (run!==modeRun) return; globeFailed = true; mode='flat'; drawFlat(); $('mapStatus').textContent = ''; $('mapNote').textContent = 'The 3D globe couldn\u2019t load here, so this is the flat map.'; }
  } else {
    mode='flat'; G=null; drawFlat(); $('mapStatus').textContent = '';
    $('mapNote').textContent = 'Tap a pin to see a school.';
  }
  if (!LAND.length) $('mapNote').textContent = 'The country outlines couldn\u2019t load, so only the pins show.';
  drawMap();
}
let mapStarted = false;
function startMap(){ if (mapStarted || !$('mapView')) return; mapStarted = true; drawMap(); setMode(wantMode()); }
if ($('mapView')){
  if ('IntersectionObserver' in window){ const mapIO = new IntersectionObserver(es=>{ if (es.some(x=>x.isIntersecting)){ mapIO.disconnect(); startMap(); } }, {rootMargin:'500px 0px'}); mapIO.observe($('map')); }
  else startMap();
}
$('mapView')?.addEventListener('click', e=>{
  const p = e.target.closest('[data-pin]'); if (p){ openPop(p.dataset.pin, null); return; }
  const g = e.target.closest('[data-cl]'); if (g){ tapGroup(g.dataset.cl.split(','), null); return; }
  const l = e.target.closest('.land'); if (l && mode==='flat') zoomCountry(l.dataset.cn);
});
$('mapBack')?.addEventListener('click', backToWorld);
$('mapRegions')?.addEventListener('click', async e=>{ const b = e.target.closest('[data-rg]'); if (!b) return; await loadLand(); goRegion(b.dataset.rg); });
$('mapPop')?.addEventListener('click', e=>{ const b = e.target.closest('[data-popone]'); if (b) openPop(b.dataset.popone, b); });
document.addEventListener('click', e=>{
  const c = e.target.closest && e.target.closest('[data-card]'); if (c){ goCard(c.dataset.card); return; }
  const s = e.target.closest && e.target.closest('[data-show]'); if (s){ const id=s.dataset.show; showOnMap(id); openPop(id, s); $('map').scrollIntoView({behavior:RM()?'auto':'smooth', block:'start'}); return; }
  const x = e.target.closest && e.target.closest('[data-popx]'); if (x){ const f=popFrom; closePop(); f?.focus(); return; }
  const v = e.target.closest && e.target.closest('[data-mv]'); if (v){ mapSt.view = v.dataset.mv; saveMap(); if (v.dataset.mv==='globe') globeFailed=false; setMode(wantMode()); }
});
document.addEventListener('keydown', e=>{ if (e.key==='Escape' && popId){ const f=popFrom; closePop(); f?.focus(); } });
$('mapListBtn')?.addEventListener('click', e=>{ const b=e.currentTarget, on=b.getAttribute('aria-expanded')!=='true'; b.setAttribute('aria-expanded', on); $('mapList').hidden = !on; });
