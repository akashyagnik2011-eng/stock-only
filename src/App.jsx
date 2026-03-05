// src/App.jsx
import React, { useState, useCallback, useRef, useEffect } from 'react'
import Dashboard    from './pages/Dashboard'
import Upload       from './pages/Upload'
import StockList    from './pages/StockList'
import GlobalSearch from './pages/GlobalSearch'
import {
  getReady, getLow, getOld, getNew, getRecovered,
  getLatestSnapshot, getPreviousSnapshot,
} from './services/stockEngine'
import { Toast } from './components/UI'

const TABS = [
  { id:'dashboard', label:'Home',   icon:'⊞' },
  { id:'search',    label:'Search', icon:'⌕' },
  { id:'upload',    label:'Upload', icon:'↑' },
  { id:'ready',     label:'Ready',  icon:'✓' },
  { id:'more',      label:'More',   icon:'⋮' },
]

const MORE = [
  { id:'low',       icon:'⚠️', label:'Low Quantity',   sub:'3 drums or less' },
  { id:'old',       icon:'🕐', label:'Old Stock',       sub:'Lot age over 120 days' },
  { id:'new',       icon:'✨', label:'New Stock',        sub:'Items since last upload' },
  { id:'recovered', icon:'♻️', label:'Recovered Stock', sub:'Recovered chemicals' },
]

function FAB({ onClick }) {
  return (
    <button onClick={onClick} style={{
      position:'fixed', right:18, bottom:'calc(var(--safe-b) + 76px)',
      width:50, height:50, borderRadius:'50%',
      background:'var(--accent)', border:'none', zIndex:50, cursor:'pointer',
      display:'flex', alignItems:'center', justifyContent:'center',
      boxShadow:'0 4px 20px rgba(0,229,180,0.35)',
      fontSize:'1.2rem', color:'#060b18', fontWeight:700,
    }}>↑</button>
  )
}

function UploadSheet({ open, onClose, onUploadDone, onToast }) {
  if (!open) return null
  return (
    <div onClick={e => e.target === e.currentTarget && onClose()}
      style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', zIndex:100, display:'flex', alignItems:'flex-end' }}>
      <div style={{ background:'var(--surf)', borderRadius:'22px 22px 0 0', width:'100%', maxHeight:'92vh', overflowY:'auto', animation:'slideUp 0.25s ease' }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'14px 18px 12px', borderBottom:'1px solid var(--border)', position:'sticky', top:0, background:'var(--surf)', zIndex:1 }}>
          <div style={{ fontFamily:'var(--font-h)', fontWeight:700 }}>Upload PDF</div>
          <button onClick={onClose} style={{ background:'var(--surf2)', border:'none', borderRadius:'50%', width:28, height:28, color:'var(--text2)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>✕</button>
        </div>
        <div style={{ paddingBottom:'calc(var(--safe-b) + 12px)' }}>
          <Upload onToast={onToast} onUploadDone={items => { onUploadDone(items); onClose() }} />
        </div>
      </div>
    </div>
  )
}

function MoreMenu({ onNavigate, counts }) {
  return (
    <div style={{ padding:16 }}>
      <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
        {MORE.map(({ id, icon, label, sub }) => (
          <button key={id} onClick={() => onNavigate(id)} style={{
            display:'flex', alignItems:'center', gap:14, background:'var(--surf)',
            border:'1px solid var(--border)', borderRadius:'var(--r2)', padding:'14px 16px',
            width:'100%', textAlign:'left', cursor:'pointer', color:'var(--text)', animation:'fadeUp 0.25s ease both',
          }}>
            <div style={{ width:42, height:42, borderRadius:12, background:'rgba(255,255,255,0.04)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.2rem', flexShrink:0 }}>{icon}</div>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:600, fontSize:'0.92rem' }}>{label}</div>
              <div style={{ fontSize:'0.78rem', color:'var(--text2)', marginTop:2 }}>{sub}</div>
            </div>
            <div style={{ fontFamily:'var(--font-m)', fontSize:'11px', color:'var(--text2)' }}>{counts[id] ?? 0}</div>
            <div style={{ color:'var(--text3)' }}>›</div>
          </button>
        ))}
      </div>
    </div>
  )
}

export default function App() {
  const [tab,        setTab]        = useState('dashboard')
  const [items,      setItems]      = useState([])
  const [snapshot,   setSnapshot]   = useState(null)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [toast,      setToast]      = useState({ msg:'', visible:false })
  const timerRef = useRef(null)

  useEffect(() => {
    const snap = getLatestSnapshot()
    if (snap) { setSnapshot(snap); setItems(snap.items || []) }
  }, [])

  const showToast = useCallback((msg) => {
    clearTimeout(timerRef.current)
    setToast({ msg, visible:true })
    timerRef.current = setTimeout(() => setToast(t => ({ ...t, visible:false })), 2800)
  }, [])

  function handleUploadDone(newItems) {
    const snap = getLatestSnapshot()
    setItems(newItems)
    setSnapshot(snap)
    setTab('dashboard')
  }

  const prevItems = getPreviousSnapshot()?.items || []
  const ready     = getReady(items)
  const low       = getLow(items)
  const old       = getOld(items)
  const newStock  = getNew(items, prevItems)
  const recovered = getRecovered(items)
  const categorised = { ready, low, old, new: newStock, recovered }
  const counts      = { ready:ready.length, low:low.length, old:old.length, new:newStock.length, recovered:recovered.length }

  const isMore    = ['low','old','new','recovered'].includes(tab)
  const activeId  = isMore ? 'more' : (TABS.find(t => t.id === tab) ? tab : 'dashboard')

  function renderPage() {
    switch (tab) {
      case 'dashboard': return <Dashboard items={items} snapshot={snapshot} onNavigate={setTab} />
      case 'search':    return <GlobalSearch categorised={categorised} />
      case 'upload':    return <Upload onUploadDone={handleUploadDone} onToast={showToast} />
      case 'ready':     return <StockList type="ready"     items={ready}    readyItems={ready} onToast={showToast} />
      case 'low':       return <StockList type="low"       items={low}      readyItems={ready} onToast={showToast} />
      case 'old':       return <StockList type="old"       items={old}      readyItems={ready} onToast={showToast} />
      case 'new':       return <StockList type="new"       items={newStock} readyItems={ready} onToast={showToast} />
      case 'recovered': return <StockList type="recovered" items={recovered} readyItems={ready} onToast={showToast} />
      case 'more':      return <MoreMenu onNavigate={setTab} counts={counts} />
      default:          return <Dashboard items={items} snapshot={snapshot} onNavigate={setTab} />
    }
  }

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100dvh', minHeight:'100vh', background:'var(--bg)' }}>
      <header style={{
        paddingTop:'calc(var(--safe-t) + 13px)', paddingBottom:12,
        paddingLeft:18, paddingRight:18,
        background:'rgba(6,11,24,0.92)', backdropFilter:'blur(20px)', WebkitBackdropFilter:'blur(20px)',
        borderBottom:'1px solid var(--border)', flexShrink:0,
        display:'flex', alignItems:'center', justifyContent:'space-between',
      }}>
        <div onClick={() => setTab('dashboard')} style={{ fontFamily:'var(--font-h)', fontWeight:800, fontSize:'1.15rem', letterSpacing:'-0.02em', cursor:'pointer' }}>
          Chem<span style={{ color:'var(--accent)' }}>Stock</span>
          <span style={{ fontWeight:400, fontSize:'0.58rem', color:'var(--text2)', marginLeft:5, letterSpacing:'0.1em', verticalAlign:'middle' }}>AI</span>
        </div>
        <div style={{ display:'flex', gap:6, alignItems:'center' }}>
          {isMore && MORE.map(({ id, icon }) => (
            <button key={id} onClick={() => setTab(id)} style={{ padding:'5px 9px', borderRadius:8, border:`1px solid ${tab===id?'var(--accent)':'var(--border)'}`, background:tab===id?'rgba(0,229,180,0.1)':'transparent', color:tab===id?'var(--accent)':'var(--text2)', fontSize:'13px', cursor:'pointer' }}>{icon}</button>
          ))}
          {tab !== 'search' && (
            <button onClick={() => setTab('search')} style={{ background:'var(--surf2)', border:'1px solid var(--border)', borderRadius:10, padding:'7px 10px', color:'var(--text2)', cursor:'pointer', display:'flex', alignItems:'center', gap:5 }}>
              <span style={{ fontSize:'12px' }}>🔍 Search</span>
            </button>
          )}
        </div>
      </header>

      <main style={{ flex:1, overflowY: tab==='search'?'hidden':'auto', overflowX:'hidden', WebkitOverflowScrolling:'touch', display:'flex', flexDirection:'column' }}>
        {renderPage()}
      </main>

      {tab !== 'upload' && tab !== 'search' && <FAB onClick={() => setUploadOpen(true)} />}

      <UploadSheet open={uploadOpen} onClose={() => setUploadOpen(false)} onUploadDone={handleUploadDone} onToast={showToast} />

      <nav style={{ display:'flex', gap:2, flexShrink:0, padding:`8px 6px calc(var(--safe-b) + 8px)`, background:'rgba(6,11,24,0.95)', backdropFilter:'blur(20px)', WebkitBackdropFilter:'blur(20px)', borderTop:'1px solid var(--border)' }}>
        {TABS.map(({ id, label, icon }) => {
          const active = activeId === id
          return (
            <button key={id} onClick={() => setTab(id)} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:3, padding:'6px 2px', border:'none', borderRadius:'var(--r)', background:active?'rgba(0,229,180,0.08)':'transparent', color:active?'var(--accent)':'var(--text2)', transition:'all 0.15s', cursor:'pointer' }}>
              <span style={{ fontSize:'1.1rem', lineHeight:1 }}>{icon}</span>
              <span style={{ fontSize:'10px', fontWeight:active?600:400 }}>{label}</span>
            </button>
          )
        })}
      </nav>

      <Toast message={toast.msg} visible={toast.visible} />
    </div>
  )
}
