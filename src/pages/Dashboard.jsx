import React, { useMemo } from 'react';
import { store } from '../store';
import { analyseStock } from '../pdfParser';

const fmt=n=>Number(n||0).toLocaleString(undefined,{maximumFractionDigits:0});
const fmtK=n=>n>=10000?(n/1000).toFixed(1)+'k':fmt(n);

function StatCard({icon,value,label,color}){
  const C={blue:{top:'var(--blue)',glow:'rgba(77,159,255,0.08)'},green:{top:'var(--accent)',glow:'rgba(0,229,180,0.08)'},warn:{top:'var(--warn)',glow:'rgba(255,179,68,0.08)'},red:{top:'var(--danger)',glow:'rgba(255,92,92,0.08)'}};
  const c=C[color]||C.blue;
  return(
    <div style={{background:`linear-gradient(135deg,var(--surf) 0%,${c.glow} 100%)`,border:'1px solid var(--border)',borderTop:`2px solid ${c.top}`,borderRadius:'var(--radius)',padding:14,animation:'fadeUp 0.3s ease both'}}>
      <div style={{fontSize:'1.4rem',marginBottom:8}}>{icon}</div>
      <div style={{fontFamily:'var(--font-display)',fontWeight:800,fontSize:'1.7rem',lineHeight:1,color:c.top}}>{value}</div>
      <div style={{fontSize:'10px',color:'var(--text2)',marginTop:5,fontWeight:500,letterSpacing:'0.06em',textTransform:'uppercase'}}>{label}</div>
    </div>
  );
}

function NavItem({icon,label,count,color,onClick}){
  const C={green:'var(--accent)',blue:'var(--blue)',warn:'var(--warn)',red:'var(--danger)',purple:'var(--purple)'};
  return(
    <button onClick={onClick} style={{display:'flex',alignItems:'center',gap:12,background:'var(--surf)',border:'1px solid var(--border)',borderRadius:'var(--radius)',padding:14,width:'100%',textAlign:'left',color:'var(--text)',cursor:'pointer',animation:'fadeUp 0.3s ease both'}}>
      <span style={{fontSize:'1.1rem',width:26,textAlign:'center'}}>{icon}</span>
      <span style={{flex:1,fontWeight:500,fontSize:'0.92rem'}}>{label}</span>
      <span style={{fontFamily:'var(--font-mono)',fontSize:'12px',color:C[color]||'var(--text2)'}}>{count}</span>
      <span style={{color:'var(--text3)'}}>›</span>
    </button>
  );
}

export default function Dashboard({onNavigate,refreshKey}){
  const {latest,analysis}=useMemo(()=>{
    const latest=store.getLatest();
    if(!latest) return {latest:null,analysis:null};
    const prev=store.getPrevious();
    return {latest,analysis:analyseStock(latest.items,prev?prev.items:[])};
  // eslint-disable-next-line
  },[refreshKey]);

  if(!latest) return(
    <div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',height:'100%',padding:32,textAlign:'center',gap:16}}>
      <div style={{fontSize:'4rem',opacity:0.25}}>📦</div>
      <div style={{fontFamily:'var(--font-display)',fontWeight:700,fontSize:'1.2rem'}}>No stock data yet</div>
      <div style={{color:'var(--text2)',fontSize:'0.88rem',lineHeight:1.6,maxWidth:260}}>Tap the <strong style={{color:'var(--accent)'}}>Upload</strong> tab and select your warehouse PDF to get started.</div>
    </div>
  );

  return(
    <div style={{padding:16}}>
      <div style={{display:'flex',alignItems:'center',gap:6,marginBottom:14,fontFamily:'var(--font-mono)',fontSize:'11px',color:'var(--text2)'}}>
        <span style={{width:6,height:6,borderRadius:'50%',background:'var(--accent)',display:'inline-block'}}/>
        {new Date(latest.uploadDate).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})} — {latest.fileName}
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:16}}>
        <StatCard icon="🧪" value={fmt(analysis.totalDrums)}     label="Total Drums"    color="blue"/>
        <StatCard icon="📦" value={fmtK(analysis.totalQuantity)} label="Total Qty"       color="green"/>
        <StatCard icon="✅" value={analysis.ready.length}         label="Ready to Sell"  color="green"/>
        <StatCard icon="🕐" value={analysis.old.length}           label="Old Stock"      color="red"/>
        <StatCard icon="⚠️" value={analysis.low.length}           label="Low Qty"        color="warn"/>
        <StatCard icon="🔬" value={latest.items.length}           label="Products"       color="blue"/>
      </div>
      <div style={{fontSize:'11px',color:'var(--text2)',marginBottom:10,fontWeight:500,letterSpacing:'0.06em',textTransform:'uppercase'}}>Stock Lists</div>
      <div style={{display:'flex',flexDirection:'column',gap:8}}>
        <NavItem icon="✅" label="Ready to Sell"  count={`${analysis.ready.length} items`}     color="green"  onClick={()=>onNavigate('ready')}/>
        <NavItem icon="✨" label="New Stock"       count={`${analysis.new.length} items`}       color="blue"   onClick={()=>onNavigate('new')}/>
        <NavItem icon="⚠️" label="Low Quantity"    count={`${analysis.low.length} items`}       color="warn"   onClick={()=>onNavigate('low')}/>
        <NavItem icon="🕐" label="Old Stock"       count={`${analysis.old.length} items`}       color="red"    onClick={()=>onNavigate('old')}/>
        <NavItem icon="♻️" label="Recovered Stock" count={`${analysis.recovered.length} items`} color="purple" onClick={()=>onNavigate('recovered')}/>
      </div>
    </div>
  );
}
