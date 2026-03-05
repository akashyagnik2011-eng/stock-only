import React from 'react'
import { Pill } from './UI'
const fmt = n => Number(n||0).toLocaleString(undefined,{maximumFractionDigits:0})
const COLORS = { green:'var(--accent)', blue:'var(--blue)', warn:'var(--warn)', red:'var(--danger)', purple:'var(--purple)' }
export default function StockItemRow({ item, color='green' }) {
  const col = COLORS[color]||COLORS.green
  const typeV = (item.type||'').toLowerCase()==='recovered'?'warn':'blue'
  return (
    <div style={{background:'var(--surf)',border:'1px solid var(--border)',borderRadius:'var(--r)',overflow:'hidden',animation:'fadeUp 0.2s ease both'}}>
      <div style={{display:'flex',alignItems:'center',gap:12,padding:'12px 14px'}}>
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontWeight:500,fontSize:'0.92rem',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{item.item}</div>
          <div style={{display:'flex',gap:5,marginTop:5,flexWrap:'wrap'}}>
            {item.type  && <Pill text={item.type}  variant={typeV}/>}
            {item.lot   && <Pill text={item.lot}   variant="gray"/>}
            {item.unit  && <Pill text={item.unit}  variant="blue"/>}
          </div>
        </div>
        <div style={{textAlign:'right',flexShrink:0}}>
          <div style={{fontFamily:'var(--font-h)',fontWeight:800,fontSize:'1.35rem',color:col,lineHeight:1}}>{item.drums??'—'}</div>
          <div style={{fontSize:'10px',color:'var(--text2)',marginTop:2}}>drums</div>
          {item.quantity&&<div style={{fontSize:'11px',color:'var(--text2)',fontFamily:'var(--font-m)',marginTop:2}}>{fmt(item.quantity)}</div>}
        </div>
      </div>
      {item.age_days&&<div style={{display:'flex',alignItems:'center',gap:6,padding:'5px 14px',background:'rgba(255,92,92,0.07)',borderTop:'1px solid rgba(255,92,92,0.12)',fontSize:'11px',color:'#ff9999'}}>⏱ Lot age: <strong>{item.age_days} days</strong></div>}
    </div>
  )
}
