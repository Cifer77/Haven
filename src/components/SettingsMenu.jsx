import { useState, useRef, useEffect } from 'react'

export default function SettingsMenu({ focusMode, onToggleFocus, onOpenArchive }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function onClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  function Toggle({ on }) {
    return (
      <div
        className="w-8 h-4 rounded-full relative flex-shrink-0 transition-colors duration-200"
        style={{ background: on ? '#7c80d0' : '#2a2a2a' }}
      >
        <div
          className="absolute top-0.5 w-3 h-3 rounded-full transition-transform duration-200"
          style={{ background: '#e8e8e8', transform: on ? 'translateX(18px)' : 'translateX(2px)' }}
        />
      </div>
    )
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-10 h-10 flex items-center justify-center rounded-lg text-xl transition-colors hover:bg-[#1e1e1e]"
        style={{ color: open ? '#7c80d0' : '#555' }}
        title="Settings"
      >
        ⚙
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-1.5 w-56 rounded-xl overflow-hidden z-50"
          style={{ background: '#141414', border: '0.5px solid #2a2a2a', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}
        >
          {/* Archive */}
          <button
            onClick={() => { setOpen(false); onOpenArchive() }}
            className="w-full flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-[#1e1e1e]"
          >
            <span className="text-sm" style={{ color: '#7c80d0' }}>◫</span>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-medium" style={{ color: '#d0d0d0' }}>Archive</div>
              <div className="text-[10px] mt-0.5" style={{ color: '#555' }}>View and restore archived items</div>
            </div>
          </button>

          <div style={{ height: '0.5px', background: '#1e1e1e' }} />

          {/* Focus Mode */}
          <button
            onClick={() => { onToggleFocus(); setOpen(false) }}
            className="w-full flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-[#1e1e1e]"
          >
            <span className="text-sm" style={{ color: '#7c80d0' }}>⊙</span>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-medium" style={{ color: '#d0d0d0' }}>Focus Mode</div>
              <div className="text-[10px] mt-0.5" style={{ color: '#555' }}>Hide sidebar while writing</div>
            </div>
            <Toggle on={focusMode} />
          </button>

          <div style={{ height: '0.5px', background: '#1e1e1e' }} />

          {/* Sync — placeholder */}
          <div className="flex items-center gap-3 px-4 py-3" style={{ opacity: 0.38 }}>
            <span className="text-sm" style={{ color: '#7c80d0' }}>⇅</span>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-medium" style={{ color: '#d0d0d0' }}>Cloud Sync</div>
              <div className="text-[10px] mt-0.5" style={{ color: '#555' }}>Supabase — Phase 5</div>
            </div>
            <span
              className="text-[9px] px-1.5 py-0.5 rounded font-medium tracking-wide"
              style={{ background: '#1e1e1e', color: '#555', border: '0.5px solid #2a2a2a' }}
            >
              SOON
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
