import React from 'react';

export function Spinner({size=36}){
  return <div style={{width:size,height:size,border:'3px solid rgba(0,229,180,0.15)',borderTopColor:'var(--accent)',borderRadius:'50%',animation:'spin 0.75s linear infinite',flexShrink:0}} />;
}

export function Empty({icon='📭',title,sub}){
  return(
    <div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'60px 24px',gap:10,textAlign:'center'}}>
      <div style={{fontSize:'3rem',opacity:0.3}}>{icon}</div>
      <div style={{fontFamily:'var(--font-display)',fontWeight:700,fontSize:'1rem'}}>{title}</div>
      {sub&&<div style={{color:'var(--text2)',fontSize:'0.84rem',lineHeight:1.6,maxWidth:260}}>{sub}</div>}
    </div>
  );
}

const BADGE={
  green:{bg:'rgba(0,229,180,0.12)',color:'var(--accent)'},
  blue:{bg:'rgba(77,159,255,0.12)',color:'var(--blue)'},
  warn:{bg:'rgba(255,179,68,0.12)',color:'var(--warn)'},
  red:{bg:'rgba(255,92,92,0.12)',color:'var(--danger)'},
  purple:{bg:'rgba(180,141,255,0.12)',color:'var(--purple)'},
  gray:{bg:'rgba(255,255,255,0.07)',color:'var(--text2)'},
};

export function Badge({label,variant='gray',style={}}){
  const s=BADGE[variant]||BADGE.gray;
  return <span style={{fontFamily:'var(--font-mono)',fontSize:'10px',fontWeight:500,padding:'2px 8px',borderRadius:20,background:s.bg,color:s.color,whiteSpace:'nowrap',...style}}>{label}</span>;
}

export function Pill({text,variant='gray'}){
  const s=BADGE[variant]||BADGE.gray;
  return <span style={{fontFamily:'var(--font-mono)',fontSize:'10px',padding:'2px 7px',borderRadius:6,background:s.bg,color:s.color,whiteSpace:'nowrap'}}>{text}</span>;
}

export function Btn({children,onClick,variant='primary',style={},disabled=false}){
  const v={primary:{background:'var(--accent)',color:'#080d1a'},secondary:{background:'var(--surf2)',color:'var(--text)',border:'1px solid var(--border2)'},whatsapp:{background:'#25d366',color:'#fff'}};
  return(
    <button onClick={onClick} disabled={disabled} style={{display:'flex',alignItems:'center',justifyContent:'center',gap:8,width:'100%',padding:'13px 16px',borderRadius:'var(--radius)',border:'none',fontWeight:500,fontSize:'0.95rem',transition:'all 0.15s',opacity:disabled?0.5:1,cursor:disabled?'not-allowed':'pointer',...(v[variant]||v.primary),...style}}>
      {children}
    </button>
  );
}

export function Toast({message,visible}){
  return(
    <div style={{position:'fixed',bottom:'calc(var(--safe-b) + 78px)',left:'50%',transform:`translateX(-50%) translateY(${visible?0:12}px)`,background:'var(--surf3)',border:'1px solid var(--border2)',padding:'9px 18px',borderRadius:24,fontSize:'0.82rem',opacity:visible?1:0,transition:'all 0.25s',zIndex:300,whiteSpace:'nowrap',pointerEvents:'none'}}>
      {message}
    </div>
  );
}

export function Sheet({open,onClose,children}){
  if(!open) return null;
  return(
    <div onClick={e=>e.target===e.currentTarget&&onClose()} style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.65)',zIndex:200,display:'flex',alignItems:'flex-end'}}>
      <div style={{background:'var(--surf)',borderRadius:'20px 20px 0 0',padding:`20px 20px calc(var(--safe-b) + 20px)`,width:'100%',maxHeight:'85vh',overflowY:'auto',animation:'slideUp 0.28s ease'}}>
        <div style={{width:36,height:4,background:'var(--border2)',borderRadius:2,margin:'0 auto 18px'}} />
        {children}
      </div>
    </div>
  );
}

export function StockItemRow({item,color='green'}){
  const COLORS={green:'var(--accent)',blue:'var(--blue)',warn:'var(--warn)',red:'var(--danger)',purple:'var(--purple)'};
  const accent=COLORS[color]||COLORS.green;
  const typeVariant=(item.type||'').toLowerCase()==='recovered'?'warn':'blue';
  const fmt=n=>Number(n||0).toLocaleString(undefined,{maximumFractionDigits:0});
  return(
    <div style={{background:'var(--surf)',border:'1px solid var(--border)',borderRadius:'var(--radius)',overflow:'hidden',animation:'fadeUp 0.25s ease both'}}>
      <div style={{display:'flex',alignItems:'center',gap:12,padding:'12px 14px'}}>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontWeight:500,fontSize:'0.92rem',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{item.item}</div>
          <div style={{display:'flex',gap:5,marginTop:6,flexWrap:'wrap'}}>
            {item.type&&<Pill text={item.type} variant={typeVariant}/>}
            {item.lot&&<Pill text={item.lot} variant="gray"/>}
            {item.unit&&<Pill text={item.unit} variant="blue"/>}
          </div>
        </div>
        <div style={{textAlign:'right',flexShrink:0}}>
          <div style={{fontFamily:'var(--font-display)',fontWeight:800,fontSize:'1.35rem',color:accent,lineHeight:1}}>{item.drums??'—'}</div>
          <div style={{fontSize:'10px',color:'var(--text3)',marginTop:2}}>drums</div>
          {item.quantity&&<div style={{fontSize:'11px',color:'var(--text2)',fontFamily:'var(--font-mono)',marginTop:2}}>{fmt(item.quantity)}</div>}
        </div>
      </div>
      {item.age_days&&(
        <div style={{display:'flex',alignItems:'center',gap:6,padding:'5px 14px',background:'rgba(255,92,92,0.07)',borderTop:'1px solid rgba(255,92,92,0.12)',fontSize:'11px',color:'#ff9999'}}>
          ⏱ Lot age: <strong>{item.age_days} days</strong>
        </div>
      )}
    </div>
  );
}
