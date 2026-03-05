import * as pdfjsLib from 'pdfjs-dist';
pdfjsLib.GlobalWorkerOptions.workerSrc =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

const ALIASES={
  item:['item','product','chemical','description','material','name','particulars','product name'],
  lot:['lot','lot no','lot no.','batch','batch no','batch no.','batch number'],
  drums:['drums','drum','no of drums','no. of drums','packages','drum qty','nos'],
  quantity:['quantity','qty','net qty','net weight','weight','volume','amount','litres','kgs','kg'],
  unit:['unit','uom','pack','packing'],
  type:['type','grade','quality','category'],
};

function norm(s){return(s||'').toLowerCase().replace(/[^a-z0-9 ]/g,'').replace(/\s+/g,' ').trim();}
function mapHeader(raw){const n=norm(raw);for(const[col,vs]of Object.entries(ALIASES))if(vs.includes(n))return col;return n;}
function toInt(v){const n=parseInt(String(v||'').replace(/[^0-9]/g,''),10);return isNaN(n)?null:n;}
function toFloat(v){const n=parseFloat(String(v||'').replace(/,/g,'').replace(/[^0-9.]/g,''));return isNaN(n)?null:n;}
function inferType(s){return /recov/i.test(s||'')?'Recovered':'Pure';}

function groupByRow(items,tol=5){
  const rows=[];
  [...items].sort((a,b)=>a.y-b.y).forEach(item=>{
    const row=rows.find(r=>Math.abs(r.y-item.y)<=tol);
    if(row)row.cells.push(item);else rows.push({y:item.y,cells:[item]});
  });
  rows.forEach(r=>r.cells.sort((a,b)=>a.x-b.x));
  return rows;
}

function findHeaders(rows){
  for(const row of rows){
    const mapped=row.cells.map(c=>mapHeader(c.text));
    if(mapped.filter(h=>Object.keys(ALIASES).includes(h)).length>=2)return{headerRow:row,headers:mapped};
  }
  return null;
}

function assignCells(cells,headerRow,headers){
  const xs=headerRow.cells.map(c=>c.x);
  const rec={};
  cells.forEach(cell=>{
    let best=0,minD=Infinity;
    xs.forEach((x,i)=>{const d=Math.abs(cell.x-x);if(d<minD){minD=d;best=i;}});
    const key=headers[best];
    if(key&&minD<130)rec[key]=rec[key]?rec[key]+' '+cell.text:cell.text;
  });
  return rec;
}

export async function parsePDF(file){
  const buf=await file.arrayBuffer();
  const pdf=await pdfjsLib.getDocument({data:buf}).promise;
  const all=[];
  for(let p=1;p<=pdf.numPages;p++){
    const page=await pdf.getPage(p);
    const{items}=await page.getTextContent();
    const cells=items.filter(i=>i.str.trim()).map(i=>({text:i.str.trim(),x:Math.round(i.transform[4]),y:Math.round(i.transform[5])}));
    const rows=groupByRow(cells);
    const result=findHeaders(rows);
    if(!result)continue;
    const{headerRow,headers}=result;
    const hi=rows.indexOf(headerRow);
    for(let i=hi+1;i<rows.length;i++){
      const row=rows[i];
      if(row.cells.length<2)continue;
      const rec=assignCells(row.cells,headerRow,headers);
      const name=(rec.item||'').trim();
      if(!name||name.length<2)continue;
      if(/^(total|sum|item|product|sl\.?no|s\.no|sr\.?no)/i.test(name))continue;
      const drums=toInt(rec.drums);
      const quantity=toFloat(rec.quantity);
      if(drums==null&&quantity==null)continue;
      all.push({id:all.length+1,item:name,lot:(rec.lot||'').trim()||null,unit:(rec.unit||'').trim()||null,drums,quantity,type:rec.type?inferType(rec.type):inferType(name)});
    }
  }
  return all;
}

function parseLotDate(lot){
  if(!lot)return null;
  const ps=[[/(\d{4})-(\d{2})-(\d{2})/,m=>new Date(+m[1],+m[2]-1,+m[3])],[/(\d{2})\/(\d{2})\/(\d{4})/,m=>new Date(+m[3],+m[2]-1,+m[1])],[/(\d{2})-(\d{2})-(\d{4})/,m=>new Date(+m[3],+m[2]-1,+m[1])],[/(\d{2})\/(\d{4})/,m=>new Date(+m[2],+m[1]-1,1)],[/[/-](\d{4})$/,m=>new Date(+m[1],0,1)]];
  for(const[re,fn]of ps){const m=lot.match(re);if(m)return fn(m);}
  return null;
}

function ageDays(lot){const d=parseLotDate(lot);return d?Math.floor((Date.now()-d.getTime())/86400000):null;}

export function analyseStock(items,prev=[]){
  const prevNames=new Set((prev||[]).map(i=>i.item.toLowerCase()));
  const ready=items.filter(i=>(i.drums||0)>=5&&(i.type||'').toLowerCase()==='pure').sort((a,b)=>(b.drums||0)-(a.drums||0));
  const low=items.filter(i=>(i.drums||0)<=3).sort((a,b)=>(a.drums||0)-(b.drums||0));
  const old=items.map(i=>({...i,age_days:ageDays(i.lot)})).filter(i=>i.age_days>120).sort((a,b)=>b.age_days-a.age_days);
  const newStock=prev.length>0?items.filter(i=>!prevNames.has(i.item.toLowerCase())):[];
  const recovered=items.filter(i=>(i.type||'').toLowerCase()==='recovered');
  return{ready,low,old,new:newStock,recovered,totalDrums:items.reduce((s,i)=>s+(i.drums||0),0),totalQuantity:items.reduce((s,i)=>s+(i.quantity||0),0)};
}

export function generateWhatsApp(ready){
  if(!ready.length)return 'No ready stock available.';
  return['*READY STOCK*','',...ready.map(i=>`• ${i.item} – ${i.drums} Drums`),'','Immediate Dispatch.','Contact us for pricing and availability.'].join('\n');
}
