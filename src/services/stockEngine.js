const LOT_PATTERNS = [
  { re: /(\d{4})[/-](\d{2})[/-](\d{2})/, fn: m => new Date(+m[1], +m[2]-1, +m[3]) },
  { re: /(\d{2})[/-](\d{2})[/-](\d{4})/, fn: m => new Date(+m[3], +m[2]-1, +m[1]) },
  { re: /(\d{2})[/-](\d{4})/,             fn: m => new Date(+m[2], +m[1]-1, 1) },
  { re: /[/-](\d{4})$/,                   fn: m => new Date(+m[1], 0, 1) },
]
function ageDays(lot) {
  if (!lot) return null
  for (const { re, fn } of LOT_PATTERNS) {
    const m = lot.match(re)
    if (m) { try { const d = fn(m); if (!isNaN(d)) return Math.floor((Date.now()-d.getTime())/86400000) } catch {} }
  }
  return null
}
export function getReady(items)  { return items.filter(i=>(i.drums||0)>=5&&(i.type||'').toLowerCase()==='pure').sort((a,b)=>(b.drums||0)-(a.drums||0)) }
export function getLow(items)    { return items.filter(i=>(i.drums||0)<=3).sort((a,b)=>(a.drums||0)-(b.drums||0)) }
export function getOld(items)    { return items.map(i=>({...i,age_days:ageDays(i.lot)})).filter(i=>i.age_days!==null&&i.age_days>120).sort((a,b)=>b.age_days-a.age_days) }
export function getNew(cur,prev) { if(!prev||!prev.length) return []; const s=new Set(prev.map(i=>i.item.toLowerCase())); return cur.filter(i=>!s.has(i.item.toLowerCase())) }
export function getRecovered(items) { return items.filter(i=>(i.type||'').toLowerCase()==='recovered') }
export function getDashboard(items) {
  return { total_drums:items.reduce((s,i)=>s+(i.drums||0),0), total_quantity:items.reduce((s,i)=>s+(i.quantity||0),0), total_items:items.length, ready_count:getReady(items).length, low_count:getLow(items).length, old_count:getOld(items).length, recovered_count:getRecovered(items).length }
}
export function buildWhatsAppMessage(items) {
  if(!items.length) return 'No ready stock.'
  return ['*READY STOCK*','', ...items.map(i=>`• ${i.item} – ${i.drums} Drums`),'','Immediate Dispatch.','Contact us for pricing and availability.'].join('\n')
}
const KEY = 'chemstock_snaps'
export function saveSnapshot(fileName,items) { const s={id:Date.now(),fileName,date:new Date().toISOString(),items}; const a=loadSnapshots(); a.unshift(s); localStorage.setItem(KEY,JSON.stringify(a.slice(0,10))); return s }
export function loadSnapshots()     { try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return []} }
export function getLatestSnapshot() { return loadSnapshots()[0]||null }
export function getPreviousSnapshot(){ return loadSnapshots()[1]||null }
export function deleteSnapshot(id)  { localStorage.setItem(KEY,JSON.stringify(loadSnapshots().filter(s=>s.id!==id))) }
