import { useState, useEffect } from 'react'
import { getScratchpad, deleteScratchpadItem, clearScratchpad } from '../store/storage.js'

function formatTime(iso) {
  const d = new Date(iso)
  const today = new Date()
  const isToday =
    d.getFullYear() === today.getFullYear() &&
    d.getMonth()    === today.getMonth()    &&
    d.getDate()     === today.getDate()
  if (isToday) {
    return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  }
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function ScratchpadItem({ item, onDelete }) {
  return (
    <div
      className="group relative rounded-lg p-3 space-y-1"
      style={{ background: '#1a1a1a', border: '0.5px solid #2a2a2a' }}
    >
      <p className="text-xs leading-relaxed pr-5" style={{ color: '#ccc' }}>{item.text}</p>
      <p className="text-[10px]" style={{ color: '#444' }}>{formatTime(item.createdAt)}</p>
      <button
        onClick={() => onDelete(item.id)}
        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity text-xs leading-none"
        style={{ color: '#555' }}
        title="Delete"
      >
        ✕
      </button>
    </div>
  )
}

// ── Desktop right panel ────────────────────────────────────────────────────
export function ScratchpadDesktop({ open, onToggle, refreshKey }) {
  const [items, setItems] = useState([])

  useEffect(() => { setItems(getScratchpad()) }, [refreshKey, open])

  function handleDelete(id) {
    deleteScratchpadItem(id)
    setItems(getScratchpad())
  }

  function handleClear() {
    clearScratchpad()
    setItems([])
  }

  return (
    <div
      className="flex flex-col h-full border-l transition-all duration-200"
      style={{
        width:      open ? 260 : 36,
        minWidth:   open ? 260 : 36,
        background: '#141414',
        borderColor: '#1e1e1e',
      }}
    >
      {/* Toggle strip */}
      <div
        className="flex items-center h-12 px-2 border-b shrink-0"
        style={{ borderColor: '#1e1e1e' }}
      >
        <button
          onClick={onToggle}
          className="w-7 h-7 flex items-center justify-center rounded transition-colors hover:bg-[#1e1e1e]"
          style={{ color: '#555' }}
          title={open ? 'Close scratchpad' : 'Open scratchpad'}
        >
          {open ? '›' : '‹'}
        </button>
        {open && (
          <span className="ml-2 text-xs font-semibold tracking-widest" style={{ color: '#888' }}>
            SCRATCHPAD
          </span>
        )}
      </div>

      {open && (
        <>
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {items.length > 0 ? (
              items.map(item => (
                <ScratchpadItem key={item.id} item={item} onDelete={handleDelete} />
              ))
            ) : (
              <div className="flex flex-col items-center justify-center h-full gap-2 py-10">
                <span className="text-2xl opacity-20">📝</span>
                <p className="text-xs text-center" style={{ color: '#555' }}>
                  Send thoughts here from Quick Capture
                </p>
              </div>
            )}
          </div>

          {items.length > 0 && (
            <div className="p-3 border-t shrink-0" style={{ borderColor: '#1e1e1e' }}>
              <button
                onClick={handleClear}
                className="w-full text-xs py-1.5 rounded-md transition-opacity hover:opacity-80"
                style={{ background: '#2e1e10', color: '#c48a30', border: '0.5px solid #4a3010' }}
              >
                Clear All
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

// ── Mobile bottom sheet ────────────────────────────────────────────────────
export function ScratchpadSheet({ open, onClose, refreshKey }) {
  const [items, setItems] = useState([])

  useEffect(() => {
    if (open) setItems(getScratchpad())
  }, [open, refreshKey])

  function handleDelete(id) {
    deleteScratchpadItem(id)
    setItems(getScratchpad())
  }

  function handleClear() {
    clearScratchpad()
    setItems([])
  }

  if (!open) return null

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40"
        style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(2px)' }}
        onClick={onClose}
      />

      {/* Sheet */}
      <div
        className="fixed bottom-0 left-0 right-0 z-50 rounded-t-2xl flex flex-col"
        style={{
          background:    '#141414',
          border:        '0.5px solid #2a2a2a',
          maxHeight:     '70vh',
        }}
      >
        {/* Handle + header */}
        <div className="flex justify-center pt-3 pb-1 shrink-0">
          <div className="w-8 h-1 rounded-full" style={{ background: '#333' }} />
        </div>
        <div
          className="flex items-center justify-between px-4 py-2 border-b shrink-0"
          style={{ borderColor: '#1e1e1e' }}
        >
          <span className="text-xs font-semibold tracking-widest" style={{ color: '#888' }}>
            SCRATCHPAD
          </span>
          <button onClick={onClose} className="text-xl leading-none" style={{ color: '#555' }}>×</button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {items.length > 0 ? (
            items.map(item => (
              <ScratchpadItem key={item.id} item={item} onDelete={handleDelete} />
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-10 gap-2">
              <span className="text-2xl opacity-20">📝</span>
              <p className="text-xs" style={{ color: '#555' }}>Send thoughts here from Quick Capture</p>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div
            className="p-4 border-t shrink-0"
            style={{
              borderColor:  '#1e1e1e',
              paddingBottom: 'max(16px, env(safe-area-inset-bottom))',
            }}
          >
            <button
              onClick={handleClear}
              className="w-full text-xs py-2 rounded-md transition-opacity hover:opacity-80"
              style={{ background: '#2e1e10', color: '#c48a30', border: '0.5px solid #4a3010' }}
            >
              Clear All
            </button>
          </div>
        )}
      </div>
    </>
  )
}
