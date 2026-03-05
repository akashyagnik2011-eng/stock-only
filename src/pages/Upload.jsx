import React, { useRef, useState } from 'react';
import { parsePDF, analyseStock } from '../pdfParser';
import { store } from '../store';
import { Btn, Spinner } from '../components/UI';

const STEPS=['Reading PDF…','Extracting tables…','Analysing stock…','Done!'];

export default function Upload({onUploadDone,onToast}){
  const ref=useRef();
  const [loading,setLoading]=useState(false);
  const [step,setStep]=useState(0);
  const [result,setResult]=useState(null);
  const [error,setError]=useState(null);
  const [drag,setDrag]=useState(false);

  async function handleFile(file){
    if(!file) return;
    if(!file.name.toLowerCase().endsWith('.pdf')){onToast('⚠️ Please select a PDF file');return;}
    if(file.size>80*1024*1024){onToast('⚠️ File too large (max 80 MB)');return;}
    setLoading(true);setError(null);setResult(null);setStep(0);
    const t1=setTimeout(()=>setStep(1),500);
    const t2=setTimeout(()=>setStep(2),1800);
    try{
      const items=await parsePDF(file);
      if(!items.length){
        setError('No stock table found.\n\nMake sure the PDF has selectable text (not a scanned image) and columns for Item, Drums, Quantity.');
        return;
      }
      const prev=store.getPrevious();
      const analysis=analyseStock(items,prev?prev.items:[]);
      const snapshot=store.save(file.name,items);
      setStep(3);
      setResult({snapshot,items,analysis});
      onToast(`✅ ${items.length} items extracted`);
      if(onUploadDone) onUploadDone();
    }catch(e){
      setError('Parse error: '+e.message);
      onToast('❌ Parse failed');
    }finally{
      clearTimeout(t1);clearTimeout(t2);
      setTimeout(()=>setLoading(false),300);
    }
  }

  const onDrop=e=>{e.preventDefault();setDrag(false);handleFile(e.dataTransfer.files[0]);};
  const history=store.getAll().slice(0,5);

  return(
    <div style={{padding:16}}>
      {/* Drop zone */}
      <div
        onClick={()=>!loading&&ref.current.click()}
        onDrop={onDrop}
        onDragOver={e=>{e.preventDefault();setDrag(true);}}
        onDragLeave={()=>setDrag(false)}
        style={{border:`2px dashed ${drag?'var(--accent)':loading?'rgba(0,229,180,0.4)':'rgba(0,229,180,0.2)'}`,borderRadius:20,padding:'38px 24px',textAlign:'center',cursor:loading?'default':'pointer',marginBottom:14,background:drag?'rgba(0,229,180,0.07)':loading?'rgba(0,229,180,0.04)':'rgba(0,229,180,0.02)',transition:'all 0.2s',userSelect:'none'}}
      >
        {loading?(
          <div style={{display:'flex',flexDirection:'column',alignItems:'center'}}>
            <div style={{width:64,height:64,borderRadius:'50%',background:'rgba(0,229,180,0.1)',display:'flex',alignItems:'center',justifyContent:'center',marginBottom:16,position:'relative'}}>
              <Spinner size={40}/><span style={{position:'absolute',fontSize:'1.2rem'}}>📄</span>
            </div>
            <div style={{fontFamily:'var(--font-display)',fontWeight:700,fontSize:'1rem',marginBottom:14}}>{STEPS[step]}</div>
            <div style={{display:'flex',gap:8,alignItems:'center'}}>
              {[0,1,2].map(i=>(
                <React.Fragment key={i}>
                  <div style={{width:8,height:8,borderRadius:'50%',background:i<=step?'var(--accent)':'var(--surf3)',transition:'all 0.3s',boxShadow:i===step&&step<3?'0 0 8px var(--accent)':'none',animation:i===step&&step<3?'pulse 1s ease infinite':'none'}}/>
                  {i<2&&<div style={{width:20,height:1,background:i<step?'var(--accent)':'var(--surf3)',transition:'all 0.4s'}}/>}
                </React.Fragment>
              ))}
            </div>
            <div style={{color:'var(--text2)',fontSize:'0.78rem',marginTop:10}}>Parsing in your browser — no server needed</div>
          </div>
        ):result?(
          <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:8}}>
            <div style={{width:56,height:56,borderRadius:'50%',background:'rgba(0,229,180,0.15)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.6rem'}}>✅</div>
            <div style={{fontFamily:'var(--font-display)',fontWeight:700,color:'var(--accent)'}}>Upload complete</div>
            <div style={{color:'var(--text2)',fontSize:'0.82rem'}}>Tap to upload another PDF</div>
          </div>
        ):(
          <>
            <div style={{width:64,height:64,borderRadius:'50%',background:'rgba(0,229,180,0.08)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.8rem',margin:'0 auto 14px',border:'1px solid rgba(0,229,180,0.15)'}}>📄</div>
            <div style={{fontFamily:'var(--font-display)',fontWeight:700,fontSize:'1.05rem',marginBottom:6}}>Upload Warehouse PDF</div>
            <div style={{color:'var(--text2)',fontSize:'0.84rem',lineHeight:1.7}}>
              Tap to browse · Drag & drop<br/>
              <span style={{fontSize:'0.78rem',opacity:0.6}}>Parsed locally · No server · Max 80 MB</span>
            </div>
          </>
        )}
      </div>

      <input ref={ref} type="file" accept=".pdf,application/pdf" style={{display:'none'}} onChange={e=>{handleFile(e.target.files[0]);e.target.value='';}}/>
      {!loading&&<Btn onClick={()=>ref.current.click()} style={{marginBottom:14}}>📤 Select PDF File</Btn>}

      {error&&<div style={{marginBottom:14,padding:'14px 16px',background:'rgba(255,92,92,0.08)',border:'1px solid rgba(255,92,92,0.2)',borderRadius:12,fontSize:'0.85rem',color:'#ff9999',lineHeight:1.6,whiteSpace:'pre-line'}}>⚠️ {error}</div>}

      {result&&(
        <div style={{marginBottom:14,padding:16,background:'rgba(0,229,180,0.06)',border:'1px solid rgba(0,229,180,0.18)',borderRadius:14,animation:'fadeUp 0.25s ease both'}}>
          <div style={{fontFamily:'var(--font-display)',fontWeight:700,color:'var(--accent)',marginBottom:12,fontSize:'11px',letterSpacing:'0.06em',textTransform:'uppercase'}}>Snapshot created</div>
          {[['File',result.snapshot.fileName],['Total items',result.items.length],['Ready to sell',result.analysis.ready.length],['Low quantity',result.analysis.low.length],['Old stock',result.analysis.old.length]].map(([k,v])=>(
            <div key={k} style={{display:'flex',justifyContent:'space-between',padding:'6px 0',fontSize:'0.88rem',borderBottom:'1px solid rgba(255,255,255,0.04)'}}>
              <span style={{color:'var(--text2)'}}>{k}</span>
              <span style={{fontFamily:'var(--font-mono)',fontSize:'0.8rem',maxWidth:'55%',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',textAlign:'right'}}>{v}</span>
            </div>
          ))}
        </div>
      )}

      <div style={{padding:'14px 16px',background:'var(--surf)',border:'1px solid var(--border)',borderRadius:14,marginBottom:14}}>
        <div style={{fontFamily:'var(--font-display)',fontWeight:700,fontSize:'0.82rem',marginBottom:8}}>Expected PDF columns</div>
        <div style={{display:'flex',gap:6,flexWrap:'wrap',marginBottom:8}}>
          {['Item','Lot No','Unit','Drums','Quantity','Type'].map(c=>(
            <span key={c} style={{fontFamily:'var(--font-mono)',fontSize:'11px',background:'var(--surf2)',border:'1px solid var(--border)',padding:'3px 9px',borderRadius:6,color:'var(--text2)'}}>{c}</span>
          ))}
        </div>
        <div style={{fontSize:'11px',color:'var(--text3)',lineHeight:1.6}}>Column names matched automatically. PDF must have selectable text, not a scanned image.</div>
      </div>

      {history.length>0&&(
        <div>
          <div style={{fontFamily:'var(--font-display)',fontWeight:700,fontSize:'11px',color:'var(--text2)',marginBottom:8,letterSpacing:'0.05em',textTransform:'uppercase'}}>Recent uploads</div>
          <div style={{background:'var(--surf)',border:'1px solid var(--border)',borderRadius:14,overflow:'hidden'}}>
            {history.map((h,i)=>(
              <div key={h.id} style={{display:'flex',alignItems:'center',gap:12,padding:'11px 14px',borderBottom:i<history.length-1?'1px solid var(--border)':'none'}}>
                <div style={{width:32,height:32,borderRadius:8,background:'rgba(0,229,180,0.08)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1rem',flexShrink:0}}>📄</div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:'0.85rem',fontWeight:500,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{h.fileName}</div>
                  <div style={{fontSize:'11px',color:'var(--text2)',marginTop:2,fontFamily:'var(--font-mono)'}}>{h.items.length} items · {new Date(h.uploadDate).toLocaleDateString('en-GB',{day:'numeric',month:'short'})}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
