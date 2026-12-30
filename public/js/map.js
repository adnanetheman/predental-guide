// Globe, flat map and country toggles.

// ---------- map, globe and country toggles (round 8) ----------
const CTY = ['Canada','United States','Ireland','Australia','New Zealand'];
const cOf = s => s.country || 'Canada';
const HAS = c => ALL_S.some(s=>cOf(s)===c);
const mapSt = {on:{}, view:'auto', us:1}; // us: saved after US schools were added, so older saves don't keep the US switched off
for (const c of CTY) mapSt.on[c] = HAS(c);
try { const v = JSON.parse(localStorage.getItem('pdg-map')||'null'); if (v && v.on) { for (const c of CTY) if (typeof v.on[c]==='boolean' && !(c==='United States' && !v.us)) mapSt.on[c] = v.on[c] && HAS(c); if (/^(auto|globe|flat)$/.test(v.view)) mapSt.view = v.view; } } catch(e){}
const saveMap = () => { try { localStorage.setItem('pdg-map', JSON.stringify(mapSt)); } catch(e){} };
const isOn = c => !!mapSt.on[c];
const RM = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const KLAB = {match:'You match', check:'Matches, with notes', gaps:'Has gaps', qc:'Quebec college needed', intl:'Abroad, not scored'};
function pinStat(s){
  if (!s.country){ const r = results.find(x=>x.s.id===s.id)?.r; return r ? {k:r.state, t:stLabel(r)} : {k:'gaps', t:''}; }
  return {k:'intl', t:s.pending ? 'Details not yet confirmed, see the card' : 'Not scored here, see the card'};
}
const pinList = () => ALL_S.filter(s=>isOn(cOf(s)) && GEO[s.id]).map(s=>({s, lat:GEO[s.id][1], lng:GEO[s.id][2], ...pinStat(s)}));

// countries
function ctyHTML(){
  const withS = CTY.filter(c=>HAS(c)), allOn = withS.every(c=>isOn(c)), caOnly = isOn('Canada') && withS.every(c=>c==='Canada' || !isOn(c));
  return '<div class="cty-row" role="group" aria-label="Countries to show">' + CTY.map(c=>{ const has = HAS(c), lab = c==='United States' ? 'US' : c;
    return '<label class="cty-sw'+(has?'':' none')+'"><button type="button" class="switch sm" role="switch" data-ct="'+esc(c)+'" aria-checked="'+(has&&isOn(c))+'"'+(has?'':' disabled')+' aria-label="'+esc(has ? lab : lab+': no schools yet, coming in a later update')+'"></button>'+esc(lab)+(has?'':'<small>later</small>')+'</label>'; }).join('')
   + '</div><div class="cty-quick">'+[['ca','Canada only',caOnly],['all','All countries',allOn]].map(([k,t,on])=>'<button type="button" class="btn '+(on?'btn-primary':'btn-outline')+' sm" data-cq="'+k+'" aria-pressed="'+on+'">'+t+'</button>').join('')+'</div>';
}
function drawCty(){ if ($('ctyB')) $('ctyB').innerHTML = ctyHTML(); }
document.addEventListener('click', e=>{
  const b = e.target.closest && e.target.closest('[data-ct]'), q = e.target.closest && e.target.closest('[data-cq]');
  if (!b && !q) return;
  const box = (b||q).closest('#ctyA') ? 'ctyA' : 'ctyB';
  if (b){ if (b.disabled) return; mapSt.on[b.dataset.ct] = !isOn(b.dataset.ct); }
  else for (const c of CTY) mapSt.on[c] = q.dataset.cq==='all' ? HAS(c) : c==='Canada';
  saveMap(); closePop(); drawResults();
  document.querySelector('#'+box+' '+(b ? '[data-ct="'+b.dataset.ct+'"]' : '[data-cq="'+q.dataset.cq+'"]'))?.focus();
});

// land data (Natural Earth 1:50m via world-atlas 2.0.2, simplified to 35% of its points with mapshaper, shipped with the page)
let LAND = null, landP = null;
function topo2geo(t, key){
  const [kx,ky] = t.transform.scale, [dx,dy] = t.transform.translate;
  const arcs = t.arcs.map(a=>{ let x=0, y=0; return a.map(([px,py])=>[(x+=px)*kx+dx, (y+=py)*ky+dy]); });
  const arc = i => i<0 ? arcs[~i].slice().reverse() : arcs[i];
  const ring = r => { const pts=[]; r.forEach((i,k)=>{ const a=arc(i); pts.push(...(k ? a.slice(1) : a)); }); return pts; };
  return t.objects[key].geometries.filter(g=>g.type && g.properties?.name!=='Antarctica').map(g=>({type:'Feature', properties:{name:g.properties?.name||''},
    geometry: g.type==='Polygon' ? {type:'Polygon', coordinates:g.arcs.map(ring)} : {type:'MultiPolygon', coordinates:g.arcs.map(p=>p.map(ring))}}));
}
// Outline lines from the shared arcs: borders are arcs two countries share, coastlines are arcs only one country uses.
// Lines are cut where they run along or across the 180th meridian, then joined end to end so there are fewer, smoother lines.
function topoLines(t, key, shared){
  const [kx,ky] = t.transform.scale, [dx,dy] = t.transform.translate, used = new Map();
  const walk = (o, gi) => { if (typeof o==='number'){ const i = o<0 ? ~o : o; (used.get(i) || used.set(i, new Set()).get(i)).add(gi); } else o.forEach(x=>walk(x, gi)); };
  t.objects[key].geometries.forEach((g,gi)=>{ if (g.arcs && g.properties?.name!=='Antarctica') walk(g.arcs, gi); });
  const out = [];
  for (const [i, gs] of used) if ((gs.size>1)===shared){
    let x=0, y=0, cur=[];
    for (const [px,py] of t.arcs[i]){ const p=[(x+=px)*kx+dx, (y+=py)*ky+dy], q=cur[cur.length-1];
      if (q && ((Math.abs(q[0])>179.9 && Math.abs(p[0])>179.9) || Math.abs(q[0]-p[0])>180)){ if (cur.length>1) out.push(cur); cur=[]; }
      cur.push(p); }
    if (cur.length>1) out.push(cur);
  }
  return joinLines(out);
}
function joinLines(L){
  const key = p => p[0].toFixed(3)+','+p[1].toFixed(3), ends = new Map(), used = new Uint8Array(L.length), out = [];
  const add = (k,i) => (ends.get(k) || ends.set(k, []).get(k)).push(i);
  L.forEach((l,i)=>{ add(key(l[0]),i); add(key(l[l.length-1]),i); });
  const next = (k, cur) => { const c = ends.get(k); if (!c || c.length!==2) return -1; const j = c[0]===cur ? c[1] : c[0]; return used[j] || j===cur ? -1 : j; };
  for (let i=0; i<L.length; i++){
    if (used[i]) continue; used[i]=1; let line = L[i].slice(), cur = i, j;
    while ((j = next(key(line[line.length-1]), cur)) >= 0){ used[j]=1; let sg = L[j]; if (key(sg[0])!==key(line[line.length-1])) sg = sg.slice().reverse(); line = line.concat(sg.slice(1)); cur = j; }
    cur = i;
    while ((j = next(key(line[0]), cur)) >= 0){ used[j]=1; let sg = L[j]; if (key(sg[sg.length-1])!==key(line[0])) sg = sg.slice().reverse(); line = sg.slice(0,-1).concat(line); cur = j; }
    out.push(line);
  }
  return out;
}
const loadLand = () => landP || (landP = Promise.all([
  (typeof fetch==='function' ? fetch('/data/map/countries-50m.json').then(r=>{ if(!r.ok) throw 0; return r.json(); }).then(t=>{ LAND=topo2geo(t,'countries'); BORD=topoLines(t,'countries',true); COAST=topoLines(t,'countries',false); }) : Promise.reject()).catch(()=>{ LAND=[]; BORD=[]; COAST=[]; }),
  // Province and state lines for Canada, the US and Australia (Natural Earth 1:50m admin-1, internal borders only)
  (typeof fetch==='function' ? fetch('/data/map/admin1-lines.json').then(r=>{ if(!r.ok) throw 0; return r.json(); }).then(t=>ADM=Array.isArray(t.lines)?t.lines:[]) : Promise.reject()).catch(()=>{ ADM=[]; })
]));
let ADM = [], BORD = [], COAST = [];
const APP_NAME = {'United States of America':'United States'};
const fName = f => APP_NAME[f.properties.name] || f.properties.name;
const BOX = {Canada:[-141,41.5,-52,70], 'United States':[-125,24,-66,50], Ireland:[-10.8,51.3,-5.4,55.5], Australia:[112,-44,154.5,-10], 'New Zealand':[166,-47.5,179,-34]};
function fBox(f){
  if (BOX[fName(f)]) return BOX[fName(f)];
  const g=f.geometry, polys = g.type==='Polygon' ? [g.coordinates] : g.coordinates;
  let best=null, ba=-1;
  for (const p of polys){ const xs=p[0].map(c=>c[0]), ys=p[0].map(c=>c[1]); const b=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)], a=(b[2]-b[0])*(b[3]-b[1]); if (a>ba){ ba=a; best=b; } }
  return best;
}

// which view
function canGL(){ try { const c=document.createElement('canvas'); return !!(c.getContext('webgl2')||c.getContext('webgl')); } catch(e){ return false; } }
function capable(){
  if (window.matchMedia && matchMedia('(max-width: 760px)').matches) return false;
  const n = navigator.connection; if (n && (n.saveData || /(^|-)2g|3g/.test(n.effectiveType||''))) return false;
  if ((navigator.hardwareConcurrency||8) < 4) return false;
  if (navigator.deviceMemory && navigator.deviceMemory < 4) return false;
  return canGL();
}
let mode = null, G = null, zoomed = null, popId = null, popFrom = null, globeFailed = false;
const wantMode = () => mapSt.view==='flat' || globeFailed ? 'flat' : mapSt.view==='globe' ? (canGL() ? 'globe' : 'flat') : (capable() ? 'globe' : 'flat');

// flat map
const VB0 = [-170,-84,345,148];
let vb = VB0.slice();
const ringD = r => { let px=null, off=0; return 'M'+r.map(([x,y])=>{ if (px!==null && Math.abs(x+off-px)>180) off += px>x+off ? 360 : -360; px = x+off; return px.toFixed(2)+','+(-y).toFixed(2); }).join('L')+'Z'; };
const featD = f => { const g=f.geometry; return (g.type==='Polygon' ? [g.coordinates] : g.coordinates).map(p=>p.map(ringD).join('')).join(''); };
let landSvg = '', admSvg = '', bordSvg = '';
// Pins closer than 44 pixels on screen are grouped into one numbered pin.
const CL_R = 44;
function groupPins(pts, xy){
  const left = [], out = [];
  for (const p of pts){ const q = xy(p); if (q) left.push({p, q}); else out.push([p]); }
  while (left.length){
    const g = [left.shift()]; let cx = g[0].q[0], cy = g[0].q[1];
    for (let i=0; i<left.length; i++){ const o = left[i];
      if (Math.hypot(o.q[0]-cx, o.q[1]-cy) < CL_R){ g.push(o); left.splice(i,1); i=-1; cx = g.reduce((a,b)=>a+b.q[0],0)/g.length; cy = g.reduce((a,b)=>a+b.q[1],0)/g.length; } }
    out.push(g.map(o=>o.p));
  }
  return out.map(g=>g.length===1 ? g[0] : {cl:1, ids:g.map(p=>p.s.id), n:g.length, lat:g.reduce((a,p)=>a+p.lat,0)/g.length, lng:g.reduce((a,p)=>a+p.lng,0)/g.length});
}
const flatScale = () => { const v = $('mapView'); return Math.min((v.clientWidth||700)/vb[2], (v.clientHeight||300)/vb[3]); };
function flatPins(){
  const w = $('mapView').clientWidth || 700, s = flatScale(), r = Math.min(7, Math.max(4.5, w/80))/s, hit = (CL_R/2)/s;
  return groupPins(pinList(), p=>[p.lng*s, -p.lat*s]).map(p=>p.cl
    ? '<g class="fpin fcl" data-cl="'+p.ids.join(',')+'" transform="translate('+p.lng+','+(-p.lat)+')"><circle class="hit" r="'+hit+'"/><circle class="vc" r="'+(13/s)+'"/><text text-anchor="middle" dominant-baseline="central" font-size="'+(12.5/s)+'">'+p.n+'</text></g>'
    : '<g class="fpin" data-pin="'+p.s.id+'" transform="translate('+p.lng+','+(-p.lat)+')"><circle class="hit" r="'+hit+'"/><circle class="v fk-'+p.k+'" r="'+r+'"/></g>').join('');
}
function drawFlat(){
  const v = $('mapView'); v.classList.add('flat');
  if (!landSvg && LAND) landSvg = LAND.map(f=>'<path class="land" data-cn="'+esc(fName(f))+'" d="'+featD(f)+'"/>').join('');
  const lineD = L => L.map(l=>'M'+l.map(([x,y])=>x.toFixed(2)+','+(-y).toFixed(2)).join('L')).join('');
  if (!admSvg && ADM.length) admSvg = '<path class="adm" d="'+lineD(ADM)+'"/>';
  if (!bordSvg && (BORD.length || COAST.length)) bordSvg = '<path class="cbord" d="'+lineD(BORD)+'"/><path class="ccoast" d="'+lineD(COAST)+'"/>';
  v.innerHTML = '<svg id="flatSvg" viewBox="'+vb.join(' ')+'" preserveAspectRatio="xMidYMid meet"><rect class="ocean" x="-200" y="-100" width="400" height="200"/><g id="landG">'+landSvg+'</g><g id="admG" aria-hidden="true">'+admSvg+bordSvg+'</g><g id="pinG">'+flatPins()+'</g></svg>';
  tintFlat();
}
function tintFlat(){ document.querySelectorAll('#landG .land').forEach(p=>p.classList.toggle('app', isOn(p.dataset.cn) && HAS(p.dataset.cn))); }
function setVB(to){
  const svg=$('flatSvg'); if (!svg) return;
  const from = vb.slice(), t0 = performance.now(), dur = RM() ? 0 : 450;
  const step = now => { const t = dur ? Math.min(1,(now-t0)/dur) : 1, e = t*(2-t);
    vb = from.map((a,i)=>a+(to[i]-a)*e); svg.setAttribute('viewBox', vb.join(' ')); $('pinG').innerHTML = flatPins();
    if (t<1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function boxVB(b, pad){
  const asp = VB0[2]/VB0[3]; let w=(b[2]-b[0])+pad*2, h=(b[3]-b[1])+pad*2;
  if (w/h < asp) w = h*asp; else h = w/asp;
  const cx=(b[0]+b[2])/2, cy=-(b[1]+b[3])/2; return [cx-w/2, cy-h/2, w, h];
}

// globe
const GLOBE_JS = '/vendor/globe.gl/globe.gl-2.46.2.min.js';
let globeP = null;
const loadGlobeLib = () => globeP || (globeP = new Promise((res,rej)=>{
  if (window.Globe) return res();
  const s = document.createElement('script'); s.src = GLOBE_JS; s.async = true; s.onload = ()=>window.Globe ? res() : rej(); s.onerror = rej;
  document.head.appendChild(s); setTimeout(rej, 20000);
}));
const PIN_COL = {match:'#2e6a4d', check:'#7ba98f', gaps:'#c08548', qc:'#a9a197'};
function pinEl(d){
  const b = document.createElement('button'); b.type='button'; b.tabIndex=-1; b.className='gpin';
  if (d.cl){ b.title = d.n+' schools: '+d.ids.map(id=>SBY[id].name).join(', '); b.innerHTML = '<span class="gnum">'+d.n+'</span>'; }
  else { b.title = d.s.name; b.innerHTML = '<span class="gdot k-'+d.k+'"></span>'; }
  b.style.pointerEvents='auto'; b.addEventListener('click', e=>{ e.stopPropagation(); d.cl ? tapGroup(d.ids, b) : openPop(d.s.id, null); });
  return b;
}
// Group the globe's pins by where they land on screen; pins on the far side stay single (the globe hides them).
let gKey = '', gRaf = 0;
function globePins(){
  if (!G) return pinList();
  const cam = G.camera().position;
  return groupPins(pinList(), p=>{ const c = G.getCoords(p.lat, p.lng, 0), R2 = c.x*c.x+c.y*c.y+c.z*c.z;
    if (c.x*cam.x+c.y*cam.y+c.z*cam.z <= R2*1.02) return null; const q = G.getScreenCoords(p.lat, p.lng, .012); return [q.x, q.y]; });
}
function regroupGlobe(force){
  if (!G || mode!=='globe') return;
  const L = globePins(), k = L.map(p=>p.cl ? p.ids.join('+') : p.s.id+':'+p.k).join('|');
  if (force || k!==gKey){ gKey = k; G.htmlElementsData(L); }
}
const regroupSoon = () => { if (!gRaf) gRaf = requestAnimationFrame(()=>{ gRaf = 0; regroupGlobe(); }); };
const START_POV = {lat:43, lng:-90, altitude:1.45}, WORLD_POV = {lat:30, lng:-40, altitude:2.1};
const REGIONS = {na:['North America',[-128,22,-58,58]], eu:['Europe',[-12,36,32,62]], anz:['Australia and New Zealand',[112,-48,180,-10]]};
function flyGlobe(pov, ms){ G.controls().autoRotate = false; G.pointOfView(pov, RM()?0:ms); for (const t of [120, 300, 600, ms+60]) setTimeout(regroupSoon, RM()?0:t); }
function markRegion(k){ for (const b of document.querySelectorAll('[data-rg]')) b.setAttribute('aria-pressed', b.dataset.rg===k); }
function goRegion(k){
  const [name, b] = REGIONS[k]; closePop(); zoomed = name; $('mapBack').hidden = false; markRegion(k);
  if (mode==='globe' && G) flyGlobe({lat:(b[1]+b[3])/2, lng:(b[0]+b[2])/2, altitude:Math.min(2, Math.max(.6, Math.max(b[2]-b[0], b[3]-b[1])/44))}, 900);
  else setVB(boxVB(b, 2));
  $('mapStatus').textContent = 'Showing '+name+'.';
}
// A numbered pin: zoom in until its schools separate, or list them when they're too close to separate.
function tapGroup(ids, from){
  const P = ids.map(id=>({id, lat:GEO[id][1], lng:GEO[id][2]}));
  let far = 0, pair = [P[0], P[1]];
  for (let i=0; i<P.length; i++) for (let j=i+1; j<P.length; j++){ const d = Math.hypot(P[i].lat-P[j].lat, P[i].lng-P[j].lng); if (d>=far){ far=d; pair=[P[i],P[j]]; } }
  const la = P.map(p=>p.lat), ln = P.map(p=>p.lng);
  const lat = (Math.min(...la)+Math.max(...la))/2, lng = (Math.min(...ln)+Math.max(...ln))/2, span = Math.max(Math.max(...la)-Math.min(...la), Math.max(...ln)-Math.min(...ln));
  if (mode==='globe' && G){
    const a = G.pointOfView().altitude, MIN = .12, q1 = G.getScreenCoords(pair[0].lat, pair[0].lng, .012), q2 = G.getScreenCoords(pair[1].lat, pair[1].lng, .012);
    if (Math.hypot(q1.x-q2.x, q1.y-q2.y)*a/MIN < CL_R+6) return listPop(ids, from);
    zoomed = 'group'; $('mapBack').hidden = false; markRegion(null);
    flyGlobe({lat, lng, altitude:Math.max(MIN, Math.min(a*.6, span/36+.04))}, 800);
  } else {
    const MINW = 1.2, w = $('mapView').clientWidth || 700;
    if (span*(w/MINW) < CL_R+6) return listPop(ids, from);
    zoomed = 'group'; $('mapBack').hidden = false; markRegion(null);
    const W = Math.max(MINW, span*2.6, 0), H = W*VB0[3]/VB0[2]; setVB([lng-W/2, -lat-H/2, W, H]);
  }
  $('mapStatus').textContent = 'Zoomed in on '+ids.length+' schools.';
}
function listPop(ids, from){
  popId = null; popFrom = from || null;
  $('mapPop').innerHTML = '<button type="button" class="pop-x" data-popx aria-label="Close">'+I.x+'</button>'
    + '<h4 id="popH" tabindex="-1">'+ids.length+' schools here</h4><p>They\u2019re too close together to show separately.</p>'
    + '<ul class="pop-list">'+ids.map(id=>{ const ps = pinStat(SBY[id]); return '<li><button type="button" data-popone="'+id+'"><i class="dot d-'+ps.k+'" aria-hidden="true"></i>'+esc(SBY[id].name)+'</button></li>'; }).join('')+'</ul>';
  $('mapPop').hidden = false; $('popH').focus({preventScroll:true});
}
let hoverF = null;
const GLOBE_BASE = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAEElEQVR4nGN4dX0HEDFAKABGEgnleLAJpwAAAABJRU5ErkJggg==';
let landCv = null, landTex = null;
const LAND_COL = {sea:'#f7eedf', land:'#e9dcc6', app:'#dcc199'};
function paintLand(){
  if (!landCv) return;
  const W = landCv.width, H = landCv.height, x = landCv.getContext('2d');
  x.fillStyle = LAND_COL.sea; x.fillRect(0, 0, W, H);
  for (const f of LAND||[]){
    x.fillStyle = HAS(fName(f)) && isOn(fName(f)) ? LAND_COL.app : LAND_COL.land;
    const g = f.geometry;
    for (const poly of (g.type==='Polygon' ? [g.coordinates] : g.coordinates)){
      let lo = Infinity, hi = -Infinity; x.beginPath();
      for (const r of poly){ let px = null, off = 0;
        r.forEach(([lng, lat], i)=>{ if (px!==null && Math.abs(lng+off-px)>180) off += px>lng+off ? 360 : -360; px = lng+off;
          const X = (px+180)/360*W, Y = (90-lat)/180*H; lo = Math.min(lo, X); hi = Math.max(hi, X); i ? x.lineTo(X, Y) : x.moveTo(X, Y); });
        x.closePath(); }
      x.fill('evenodd');
      if (hi>W || lo<0){ x.save(); x.translate(hi>W ? -W : W, 0); x.fill('evenodd'); x.restore(); }
    }
  }
  if (landTex) landTex.needsUpdate = true;
}
function useLandTexture(){
  const m = G && G.globeMaterial(); if (!m || !m.map || !LAND || !LAND.length) return false;
  try {
    const caps = G.renderer().capabilities, W = caps.maxTextureSize>=4096 && !(window.matchMedia && matchMedia('(max-width: 760px)').matches) ? 4096 : 2048;
    landCv = document.createElement('canvas'); landCv.width = W; landCv.height = W/2; paintLand();
    const T = m.map.constructor, t = new T(landCv); t.colorSpace = m.map.colorSpace; t.anisotropy = Math.min(8, caps.getMaxAnisotropy ? caps.getMaxAnisotropy() : 1); t.needsUpdate = true;
    m.map = t; m.needsUpdate = true; landTex = t; return true;
  } catch(e){ landCv = null; landTex = null; return false; }
}
// Fallback if the texture can't be made: the 3D country shapes.
function landShapes(){
  const m = G.globeMaterial(); m.map = null; m.color.set('#ead7b8'); m.needsUpdate = true;
  G.polygonsData(LAND||[]).polygonCapColor(f=>HAS(fName(f)) && isOn(fName(f)) ? '#dcc6a0' : '#e9dfcd').polygonSideColor(()=>'rgba(205,185,150,.35)').polygonStrokeColor(()=>null).polygonAltitude(.004).onPolygonClick(f=>zoomCountry(fName(f), f));
}
function countryAt(lat, lng){
  const inR = r => { let c = false; for (let i=0, j=r.length-1; i<r.length; j=i++){ const [xi,yi] = r[i], [xj,yj] = r[j]; if ((yi>lat)!==(yj>lat) && lng < (xj-xi)*(lat-yi)/(yj-yi)+xi) c = !c; } return c; };
  for (const f of LAND||[]){ const g = f.geometry; for (const p of (g.type==='Polygon' ? [g.coordinates] : g.coordinates)) if (inR(p[0]) && !p.slice(1).some(inR)) return f; }
  return null;
}
function buildGlobe(){
  const v = $('mapView'); v.classList.remove('flat'); v.innerHTML = '';
  G = window.Globe({animateIn:false, rendererConfig:{antialias:true, alpha:true}})(v)
    .width(v.clientWidth).height(v.clientHeight).backgroundColor('rgba(0,0,0,0)')
    .showAtmosphere(true).atmosphereColor('#e8cfa9').atmosphereAltitude(.12).showGraticules(false)
    // Land is painted into one sharp texture (no 3D country shapes), so fills stay smooth at any zoom.
    .globeImageUrl(GLOBE_BASE).onGlobeReady(()=>{ if (!useLandTexture()) landShapes(); })
    .onGlobeClick(({lat, lng})=>{ const f = countryAt(lat, lng); if (f) zoomCountry(fName(f), f); })
    // Lines: faint state and province lines (0), soft borders (1), slightly stronger coastlines (2).
    .pathsData(ADM.map(l=>({l, c:0})).concat(BORD.map(l=>({l, c:1})), COAST.map(l=>({l, c:2})))).pathPoints(d=>d.l).pathPointLat(p=>p[1]).pathPointLng(p=>p[0]).pathPointAlt(d=>.004).pathResolution(1)
    .pathColor(d=>['rgba(176,146,104,.28)','rgba(172,140,98,.5)','rgba(152,118,76,.66)'][d.c]).pathStroke(d=>[null,.7,.95][d.c]).pathTransitionDuration(0)
    .htmlElementsData([]).htmlLat('lat').htmlLng('lng').htmlAltitude(.012).htmlTransitionDuration(0).htmlElement(pinEl)
    .onZoom(regroupSoon);
  const m = G.globeMaterial(); m.color.set('#ffffff'); if (m.emissive){ m.emissive.set('#ffffff'); m.emissiveIntensity = .08; } m.shininess = 0;
  const c = G.controls(); c.autoRotate = false; c.enableDamping = true;
  G.pointOfView(START_POV); markRegion('na'); gKey = ''; regroupGlobe(true); setTimeout(()=>regroupGlobe(), 60);
  new ResizeObserver(()=>{ if (mode==='globe' && G){ G.width(v.clientWidth).height(v.clientHeight); regroupSoon(); } }).observe(v);
}

// shared actions
function zoomCountry(name, f){
  if (!f && LAND) f = LAND.find(x=>fName(x)===name);
  if (!f && !BOX[name]) return;
  zoomed = name; $('mapBack').hidden = false; closePop();
  const b = BOX[name] || fBox(f);
  if (mode==='globe' && G){
    G.controls().autoRotate = false;
    const span = Math.max(b[2]-b[0], b[3]-b[1]);
    flyGlobe({lat:(b[1]+b[3])/2, lng:(b[0]+b[2])/2, altitude:Math.min(2, Math.max(.32, span/42))}, 900);
  } else setVB(boxVB(b, Math.max(1.5,(b[2]-b[0])*.08)));
  markRegion(null);
  $('mapStatus').textContent = 'Zoomed in on '+name+'.';
}
function backToWorld(){
  zoomed = null; $('mapBack').hidden = true; closePop();
  if (mode==='globe' && G) flyGlobe(WORLD_POV, 900);
  else setVB(VB0.slice());
  markRegion(null);
  $('mapStatus').textContent = 'Showing the whole world.';
}
function openPop(id, from){
  const s = SBY[id], g = GEO[id], ps = pinStat(s); popId = id; popFrom = from || null;
  $('mapPop').innerHTML = '<button type="button" class="pop-x" data-popx aria-label="Close">'+I.x+'</button>'
    + '<h4 id="popH" tabindex="-1">'+esc(s.name)+'</h4><p>'+esc(g[0]+', '+cOf(s))+'</p>'
    + '<span class="badge pk-'+ps.k+'"><i class="dot d-'+ps.k+'"></i>'+esc(ps.t)+'</span>'
    + '<button type="button" class="btn btn-primary" data-card="'+id+'">See card</button>';
  $('mapPop').hidden = false;
  if (from) $('popH').focus();
}
function closePop(){ if ($('mapPop')) $('mapPop').hidden = true; popId = null; }
function showOnMap(id){
  const g = GEO[id]; if (!g) return;
  if (mode==='globe' && G) flyGlobe({lat:g[1], lng:g[2], altitude:.55}, 800);
  else setVB(boxVB([g[2]-9,g[1]-6,g[2]+9,g[1]+6], 0));
  zoomed = cOf(SBY[id]); $('mapBack').hidden = false;
}
function goCard(id){
  const s = SBY[id]; closePop(); popCloseAll(true);
  if (!isOn(cOf(s))){ mapSt.on[cOf(s)] = true; saveMap(); }
  if (!s.country && filter!=='all'){ filter='all'; for (const t of $('tabs').children) t.setAttribute('aria-selected', t.dataset.f==='all'); }
  if (s.country) grpOpen.add(s.country);
  setSchView('list'); drawResults();
  if (curPage!=='schools'){ pendingCard = id; window.location.hash = 'schools'; } else showCard(id);
}
function showCard(id){
  const el = $('s-'+id); if (!el) return;
  el.setAttribute('tabindex','-1');
  el.scrollIntoView({behavior:'instant', block:'start'}); el.focus({preventScroll:true});
  el.classList.add('flash'); setTimeout(()=>el.classList.remove('flash'),1400);
}
