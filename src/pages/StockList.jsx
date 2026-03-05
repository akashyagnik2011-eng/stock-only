import React, { useMemo, useState } from 'react';
import { store } from '../store';
import { analyseStock, generateWhatsApp } from '../pdfParser';
import { Badge, Empty, Sheet, Btn, StockItemRow } from '../components/UI';

const CFG={
  ready: {label:'Ready to Sell',  color:'green', badge:'green', icon:'✅',key:'ready',    share:true},
  new:   {label:'New Stock',       color:'blue',  badge:'blue',  icon:'✨',key:'new',      share:false},
  low:   {label:'Low Quantity',    color:'warn',  badge:'warn',  icon:'⚠️',key:'low',      share:false},
  old:   {label:'Old Stock',       color:'red',   badge:'red',   icon:'🕐',key:'old',      share:false},
  recovered:{label:'Recovered',    color:'purple',badge:'purple',icon:'♻️',key:'recovered',share:false},
};

export default function StockList({type,onToast}){
  const cfg=CFG[type]||CFG.ready;
  const [search,setSearch]=useState('');
  const [waOpen,setWaOpen]=useState(false);
  const [waMsg,setWaMsg]=useState('');

  const items=useMemo(()=>{
    const latest=store.getLatest();
    if(!latest) return [];
    const prev=store.getPrevious();
    const a=analyseStock(latest.items,prev?prev.items:[]);
    return a[cfg.key]||[];
  },[cfg.key]);

  const filtered=useMemo(()=>{
    if(!search.trim()) return items;
    const q=search.toLowerCase();
    return items.filter(i=>i.item.toLowerCase().includes(q)||(i.lot||'').toLowerCase().includes(q));
  },[items,search]);

  const totalDrums=filtered.reduce((s,i)=>s+(i.drums||0),0);

  function openShare(){
    const latest=store.getLatest();
    if(!latest) return;
    const prev=store.getPrevious();
    const a=analyseStock(latest.items,prev?prev.items:[]);
    setWaMsg(generateWhatsApp(a.ready));
    setWaOpen(true);
  }

  function copyMsg(){
    navigator.clipboard.writeText(waMsg).then(()=>{onToast('📋 Copied!');setWaOpen(false);});
  }

  return(
    <div style={{padding:16}}>
      {/* Search */}
      <div style={{display:'flex',alignItems:'center',gap:10,background:'var(--surf2)',border:'1px solid var(--border)',borderRadius:10,padding:'8px 12px',marginBottom:12}}>
        <span style={{opacity:0.5}}>🔍</span>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search product or lot…"
          style={{flex:1,background:'transparent',border:'none',outline:'none',color:'var(--text)',fontSize:'0.9rem'}}/>
        {search&&<button onClick={()=>setSearch('')} style={{background:'none',border:'none',color:'var(--text2)',cursor:'pointer',fontSize:'1rem'}}>✕</button>}
        {cfg.share&&<button onClick={openShare} style={{background:'none',border:'none',fontSize:'1.1rem',cursor:'pointer',padding:0}} title="Share via WhatsApp">📤</button>}
      </div>

      {/* Header */}
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:10}}>
        <div style={{fontFamily:'var(--font-display)',fontWeight:700,fontSize:'0.95rem'}}>{cfg.label}</div>
        <div style={{display:'flex',gap:8,alignItems:'center'}}>
          {filtered.length>0&&<span style={{fontFamily:'var(--font-mono)',fontSize:'10px',color:'var(--text2)'}}>{totalDrums} drums</span>}
          <Badge label={`${filtered.length} items`} variant={cfg.badge}/>
        </div>
      </div>

      {filtered.length===0
        ?<Empty icon={cfg.icon} title={`No ${cfg.label}`} sub={items.length===0?'Upload a PDF first to populate this list.':'No results match your search.'}/>
        :<div style={{display:'flex',flexDirection:'column',gap:9}}>
          {filtered.map((item,i)=>(
            <div key={item.id||i} style={{animationDelay:`${Math.min(i*0.03,0.3)}s`}}>
              <StockItemRow item={item} color={cfg.color}/>
            </div>
          ))}
        </div>
      }

      <Sheet open={waOpen} onClose={()=>setWaOpen(false)}>
        <div style={{fontFamily:'var(--font-display)',fontWeight:700,marginBottom:14}}>📤 Sales Message</div>
        <div style={{background:'var(--surf2)',borderRadius:12,padding:14,marginBottom:14,fontFamily:'var(--font-mono)',fontSize:'0.8rem',lineHeight:1.8,whiteSpace:'pre-wrap',wordBreak:'break-word',minHeight:100}}>{waMsg}</div>
        <div style={{display:'flex',gap:10}}>
          <Btn variant="secondary" onClick={copyMsg} style={{flex:1}}>📋 Copy</Btn>
          <Btn variant="whatsapp" onClick={()=>window.open('https://wa.me/?text='+encodeURIComponent(waMsg),'_blank')} style={{flex:1}}>WhatsApp ›</Btn>
        </div>
      </Sheet>
    </div>
  );
}
