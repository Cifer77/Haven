import { useState, useRef, useEffect } from 'react'
import { addInboxItem, addTask, getProjects, addTaskToProject, addScratchpadItem } from '../store/storage.js'

const BASE_DESTINATIONS = [
  { id: 'inbox',      emoji: '📥', label: 'Inbox'      },
  { id: 'scratchpad', emoji: '📝', label: 'Scratchpad' },
  { id: 'task',       emoji: '☑',  label: 'Task'       },
]

function Toggle({ value, onChange, color }) {
  return (
    <button
      onClick={() => onChange(!value)}
      className="relative w-10 h-5 rounded-full transition-all flex-shrink-0"
      style={{ background: value ? color : '#2a2a2a' }}
    >
      <span
        className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform"
        style={{ transform: value ? 'translateX(20px)' : 'translateX(0)' }}
      />
    </button>
  )
}

function DestBubble({ id, emoji, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-1.5 py-3 rounded-xl transition-all"
      style={{
        background: active ? '#16162a' : '#1a1a1a',
        border:     active ? '1px solid #7c80d0' : '0.5px solid #2a2a2a',
      }}
    >
      <span className="text-lg leading-none">{emoji}</span>
      <span className="text-[11px] text-[#aaa] truncate w-full text-center px-1">{label}</span>
    </button>
  )
}

export default function QuickCapture({ onClose, onSaved }) {
  const [text, setText]             = useState('')
  const [dest, setDest]             = useState('inbox')
  const [priority, setPriority]     = useState(false)
  const [projects, setProjects]     = useState([])
  const textareaRef                 = useRef(null)
  const overlayRef                  = useRef(null)

  useEffect(() => {
    textareaRef.current?.focus()
    setProjects(getProjects())
  }, [])

  function handleOverlayClick(e) {
    if (e.target === overlayRef.current) onClose()
  }

  function handleSave() {
    const trimmed = text.trim()
    if (!trimmed) return

    if (dest === 'task') {
      addTask({ text: trimmed, priority, dueToday: true, source: 'capture' })
    } else if (dest === 'scratchpad') {
      addScratchpadItem(trimmed)
    } else if (projects.find(p => p.id === dest)) {
      addTaskToProject(dest, trimmed)
    } else {
      addInboxItem(trimmed)
    }
    onSaved()
  }

  function handleKeyDown(e) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      handleSave()
    }
  }

  const isTask = dest === 'task'

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlayClick}
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
    >
      <div
        className="w-full md:max-w-md rounded-t-2xl md:rounded-2xl overflow-hidden"
        style={{ background: '#141414', border: '0.5px solid #2a2a2a' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Handle bar (mobile) */}
        <div className="md:hidden flex justify-center pt-3 pb-1">
          <div className="w-8 h-1 rounded-full bg-[#333]" />
        </div>

        {/* Text input */}
        <div className="px-4 pt-3 pb-2">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Capture a thought…"
            rows={3}
            className="w-full resize-none bg-transparent text-[#e8e8e8] placeholder-[#444] text-sm leading-relaxed outline-none"
            style={{ border: 'none', caretColor: '#7c80d0' }}
          />
        </div>

        <div className="mx-4 mb-3" style={{ height: '0.5px', background: '#2a2a2a' }} />

        {/* Send To section */}
        <div className="px-4 pb-3">
          <p className="text-xs font-semibold text-[#e8e8e8] mb-3 tracking-wide">SEND TO</p>

          {/* Row 1: Inbox | Scratchpad | Task */}
          <div className="grid grid-cols-3 gap-2 mb-2">
            {BASE_DESTINATIONS.map(d => (
              <DestBubble
                key={d.id}
                {...d}
                active={dest === d.id}
                onClick={() => setDest(d.id)}
              />
            ))}
          </div>

          {/* Row 2: Projects (2 per row) */}
          {projects.length > 0 && (
            <div className="grid grid-cols-2 gap-2 mb-2">
              {projects.map(p => (
                <DestBubble
                  key={p.id}
                  id={p.id}
                  emoji="📁"
                  label={p.name}
                  active={dest === p.id}
                  onClick={() => setDest(p.id)}
                />
              ))}
            </div>
          )}

          {/* Task toggles */}
          {isTask && (
            <div className="mb-3 mt-1">
              <div
                className="flex items-center justify-between px-3 py-2.5 rounded-lg"
                style={{ background: '#1e1414', border: '0.5px solid #3a1e1e' }}
              >
                <span className="text-sm" style={{ color: '#c07070' }}>Priority</span>
                <Toggle value={priority} onChange={setPriority} color="#c07070" />
              </div>
            </div>
          )}
        </div>

        {/* Save button */}
        <div className="px-4 pb-4">
          <button
            onClick={handleSave}
            disabled={!text.trim()}
            className="w-full py-3 rounded-xl text-sm font-semibold transition-all"
            style={{
              background: text.trim() ? '#7c80d0' : '#2a2a2a',
              color:      text.trim() ? '#0f0f0f' : '#555',
              cursor:     text.trim() ? 'pointer' : 'default',
            }}
          >
            Save
          </button>
          <p className="text-center text-[10px] text-[#333] mt-1.5">⌘↵ to save · Esc to close</p>
        </div>
      </div>
    </div>
  )
}
