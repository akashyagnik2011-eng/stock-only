import React, { useState, useMemo, useRef, useEffect } from 'react';
import { store } from '../store';
import { analyseStock } from '../pdfParser';
import { Empty, StockItemRow } from '../components/UI';

const CV={green:'var(--accent)',blue:'var(--blue)',warn:'var(--warn)',red:'var(--danger)',purple:'var(--purple)'};
const CATS=[
  {key:'ready',    label:'Ready',    color:'green'},
  {key:'new',      label:'New',      color:'blue'},
  {key:'low',      label:'Low Qty',  color:'warn'},
  {key:'old',      label:'Old',      color:'red'},
  {key:'recovered',label:'Recovered',color:'purple'},
];

export default function GlobalSearch(){
  const inputRef=useRef();
  const [query,setQuery]=useState('');
  const [filter,setFilter]=useState('all');
  const [focused,setFocused]=useState(false);

  useEffect(()=>{const t=setTimeout(()=>inputRef.current&&inputRef.current.focus(),80);return()=>clearTimeout(t);},[]);

  const allItems=useMemo(()=>{
    const latest=store.getLatest();
    if(!latest) return [];
    const prev=store.getPrevious();
    const a=analyseStock(latest.items,prev?prev.items:[]);
    const out=[];
    CATS.forEach(({key,label,color})=>(a[key]||[]).forEach(item=>out.push({...item,_cat:key,_label:label,_color:color})));
    const seen=new Set();
    return out.filter(i=>{const k=`${i._cat}-${i.id}`;if(seen.has(k))return false;seen.add(k);return true;});
  },[]); // eslint-disable-line

  const filtered=useMemo(()=>{
    const base=filter==='all'?allItems:allItems.filter(i=>i._cat===filter);
    if(!query.trim()) return base;
    const q=query.toLowerCase();
    return base.filter(i=>i.item.toLowerCase().includes(q)||(i.lot||'').toLowerCase().includes(q)||(i.type||'').toLowerCase().includes(q));
  },[query,allItems,filter]);

  const grouped=useMemo(()=>{
    const g={};
    filtered.forEach(item=>{if(!g[item._cat])g[item._cat]={label:item._label,color:item._color,items:[]};g[item._cat].items.push(item);});
    return g;
  },[filtered]);

  const totalDrums=useMemo(()=>filtered.reduce((s,i)=>s+(i.drums||0),0),[filtered]);
  const hasData=allItems.length>0;

  return(
    <div style={{display:'flex',flexDirection:'column',height:'100%'}}>
      {/* Sticky search header */}
      <div style={{padding:'12px 16px 8px',background:'var(--bg)',position:'sticky',top:0,zIndex:5,borderBottom:'1px solid var(--border)'}}>
        <div style={{display:'flex',alignItems:'center',gap:10,background:focused?'var(--surf2)':'var(--surf)',border:`1.5px solid ${focused?'var(--accent)':'var(--border)'}`,borderRadius:14,padding:'11px 14px',transition:'all 0.2s',boxShadow:focused?'0 0 0 3px rgba(0,229,180,0.1)':'none'}}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text2)" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input ref={inputRef} value={query} onChange={e=>setQuery(e.target.value)} onFocus={()=>setFocused(true)} onBlur={()=>setFocused(false)}
            placeholder={hasData?'Search all stock — product, lot, type…':'Upload a PDF first…'} disabled={!hasData}
            style={{flex:1,background:'transparent',border:'none',outline:'none',color:'var(--text)',fontSize:'0.97rem',fontFamily:'var(--font-body)'}}/>
          {query&&<button onClick={()=>{setQuery('');inputRef.current&&inputRef.current.focus();}} style={{background:'var(--surf3)',border:'none',borderRadius:'50%',width:20,height:20,color:'var(--text2)',fontSize:'11px',display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer'}}>✕</button>}
        </div>
        {/* Category pills */}
        <div style={{display:'flex',gap:6,marginTop:10,overflowX:'auto',paddingBottom:2,scrollbarWidth:'none'}}>
          {[{key:'all',label:'All',color:null},...CATS].map(({key,label,color})=>{
            const active=filter===key;
            const col=active&&color?CV[color]:active?'var(--accent)':'var(--text2)';
            return(
              <button key={key} onClick={()=>setFilter(key)} style={{flexShrink:0,padding:'5px 13px',borderRadius:20,border:`1px solid ${active?col:'var(--border)'}`,background:active?`${col}18`:'var(--surf)',color:active?col:'var(--text2)',fontSize:'12px',fontWeight:active?600:400,cursor:'pointer',transition:'all 0.15s',fontFamily:'var(--font-body)'}}>
                {label}{key!=='all'&&hasData&&<span style={{marginLeft:4,opacity:0.6,fontSize:'11px'}}>{allItems.filter(i=>i._cat===key).length}</span>}
              </button>
            );
          })}
        </div>
        {hasData&&filtered.length>0&&(
          <div style={{display:'flex',gap:14,marginTop:8,fontSize:'11px',color:'var(--text2)',fontFamily:'var(--font-mono)'}}>
            <span><span style={{color:'var(--accent)'}}>{filtered.length}</span> products</span>
            <span><span style={{color:'var(--blue)'}}>{totalDrums}</span> drums</span>
            {query&&<span>matching "<span style={{color:'var(--text)'}}>{query}</span>"</span>}
          </div>
        )}
      </div>

      {/* Results */}
      <div style={{flex:1,overflowY:'auto',padding:'12px 16px 24px',WebkitOverflowScrolling:'touch'}}>
        {!hasData&&<Empty icon="📄" title="No stock data" sub="Upload a PDF from the Upload tab to search your stock."/>}
        {hasData&&filtered.length===0&&<Empty icon="🔍" title={query?`No results for "${query}"`:'No items'} sub={query?'Try a different product name or lot number.':'No items in this category.'}/>}
        {hasData&&filtered.length>0&&(
          filter==='all'
            ?Object.entries(grouped).map(([cat,{label,color,items}])=>(
                <div key={cat} style={{marginBottom:20}}>
                  <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:8}}>
                    <div style={{fontFamily:'var(--font-display)',fontWeight:700,fontSize:'0.82rem',color:CV[color],letterSpacing:'0.05em',textTransform:'uppercase'}}>{label}</div>
                    <div style={{fontFamily:'var(--font-mono)',fontSize:'10px',background:`${CV[color]}18`,color:CV[color],padding:'2px 7px',borderRadius:20}}>{items.length}</div>
                  </div>
                  <div style={{display:'flex',flexDirection:'column',gap:8}}>
                    {items.map((item,i)=><div key={`${item._cat}-${item.id||i}`} style={{animationDelay:`${i*0.02}s`}}><StockItemRow item={item} color={item._color}/></div>)}
                  </div>
                </div>
              ))
            :<div style={{display:'flex',flexDirection:'column',gap:8}}>
              {filtered.map((item,i)=><div key={`${item._cat}-${item.id||i}`} style={{animationDelay:`${i*0.02}s`}}><StockItemRow item={item} color={item._color}/></div>)}
            </div>
        )}
      </div>
    </div>
  );
}
