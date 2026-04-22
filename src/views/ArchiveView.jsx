import { useState, useEffect } from 'react'
import { getArchive, getInbox, restoreFromArchive, restoreInboxItem, removeInboxItem, deleteFromArchive } from '../store/storage.js'

function formatDate(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function TypeBadge({ type }) {
  const styles = {
    task:    { label: 'Task',    color: '#7c80d0', bg: '#16162a', border: '#3a3a6044' },
    project: { label: 'Project', color: '#5ca85c', bg: '#111a11', border: '#2a4a2a44' },
    inbox:   { label: 'Inbox',   color: '#c48a30', bg: '#1a1610', border: '#4a3a1044' },
  }
  const s = styles[type] ?? styles.task
  return (
    <span
      className="text-[10px] px-1.5 py-0.5 rounded-full font-medium shrink-0"
      style={{ background: s.bg, color: s.color, border: `0.5px solid ${s.border}` }}
    >
      {s.label}
    </span>
  )
}

function ArchiveItem({ item, type, onRestore, onDelete }) {
  const label = item.text ?? item.name ?? item.title ?? 'Untitled'
  const date  = item.archivedAt ?? item.createdAt

  return (
    <div
      className="flex items-center gap-3 p-3.5 rounded-[7px]"
      style={{ background: '#1a1a1a', border: '0.5px solid #2a2a2a' }}
    >
      <TypeBadge type={type} />
      <div className="flex-1 min-w-0">
        <p className="text-sm leading-snug truncate" style={{ color: '#d0d0d0' }}>{label}</p>
        {date && (
          <p className="text-[11px] mt-0.5" style={{ color: '#444' }}>
            Archived {formatDate(date)}
          </p>
        )}
      </div>
      <button
        onClick={() => onDelete(item)}
        className="text-[11px] shrink-0 transition-opacity hover:opacity-80"
        style={{ background: '#2e1414', color: '#c07070', border: '1px solid #4a2020', borderRadius: '6px', padding: '6px 10px' }}
        title="Delete permanently"
      >
        ✕
      </button>
      <button
        onClick={() => onRestore(item)}
        className="text-[11px] px-2.5 py-1 rounded-md shrink-0 transition-opacity hover:opacity-80"
        style={{ background: '#16162a', color: '#7c80d0', border: '0.5px solid #3a3a60' }}
      >
        Restore
      </button>
    </div>
  )
}

function SectionHeader({ label, count }) {
  return (
    <div className="flex items-center gap-2">
      <h3 className="text-[11px] font-semibold tracking-wider" style={{ color: '#e8e8e8' }}>{label}</h3>
      <span className="text-[10px]" style={{ color: '#444' }}>{count}</span>
    </div>
  )
}

export default function ArchiveView({ onBack }) {
  const [archiveItems, setArchiveItems] = useState([])
  const [inboxItems,   setInboxItems]   = useState([])

  function load() {
    setArchiveItems(getArchive())
    setInboxItems(getInbox().filter(i => i.archived))
  }

  useEffect(() => { load() }, [])

  function handleRestore(item, type) {
    if (type === 'inbox') restoreInboxItem(item.id)
    else restoreFromArchive(item.id)
    load()
  }

  function handleDelete(item, type) {
    if (type === 'inbox') removeInboxItem(item.id)
    else deleteFromArchive(item.id)
    load()
  }

  const tasks    = archiveItems.filter(i => i.type !== 'project')
  const projects = archiveItems.filter(i => i.type === 'project')
  const total    = tasks.length + projects.length + inboxItems.length

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="text-xs px-2.5 py-1 rounded hover:opacity-80 transition-opacity"
          style={{ color: '#7c80d0', background: '#16162a', border: '0.5px solid #3a3a60' }}
        >
          ← Back
        </button>
        <h2 className="text-xs font-semibold tracking-widest" style={{ color: '#e8e8e8' }}>ARCHIVE</h2>
        {total > 0 && (
          <span className="text-xs" style={{ color: '#444' }}>{total} item{total !== 1 ? 's' : ''}</span>
        )}
      </div>

      {total === 0 && (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <span className="text-5xl opacity-10" style={{ color: '#7c80d0' }}>◫</span>
          <p className="text-sm" style={{ color: '#555' }}>Archive is empty</p>
          <p className="text-[11px] text-center max-w-xs" style={{ color: '#555' }}>
            Archived inbox items, completed tasks, and finished projects will appear here.
          </p>
        </div>
      )}

      {inboxItems.length > 0 && (
        <section className="space-y-2">
          <SectionHeader label="INBOX" count={inboxItems.length} />
          {inboxItems.map(item => (
            <ArchiveItem
              key={item.id}
              item={item}
              type="inbox"
              onRestore={i => handleRestore(i, 'inbox')}
              onDelete={i => handleDelete(i, 'inbox')}
            />
          ))}
        </section>
      )}

      {tasks.length > 0 && (
        <section className="space-y-2">
          <SectionHeader label="TASKS" count={tasks.length} />
          {tasks.map(item => (
            <ArchiveItem
              key={item.id}
              item={item}
              type="task"
              onRestore={i => handleRestore(i, 'task')}
              onDelete={i => handleDelete(i, 'task')}
            />
          ))}
        </section>
      )}

      {projects.length > 0 && (
        <section className="space-y-2">
          <SectionHeader label="PROJECTS" count={projects.length} />
          {projects.map(item => (
            <ArchiveItem
              key={item.id}
              item={item}
              type="project"
              onRestore={i => handleRestore(i, 'project')}
              onDelete={i => handleDelete(i, 'project')}
            />
          ))}
        </section>
      )}
    </div>
  )
}
