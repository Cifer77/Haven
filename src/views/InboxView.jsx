import { useState, useEffect } from 'react'
import { getInbox, archiveInboxItem, removeInboxItem, addTask, addProject } from '../store/storage.js'

function InboxCard({ item, onAction }) {
  return (
    <div
      className="rounded-[7px] p-4 space-y-3"
      style={{ background: '#1a1a1a', border: '0.5px solid #2a2a2a' }}
    >
      <p className="text-sm text-[#e8e8e8] leading-snug">{item.text}</p>
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => onAction('task', item)}
          className="text-xs px-3 py-1.5 rounded-md font-medium transition-colors hover:opacity-90"
          style={{ background: '#1a2e1a', color: '#5ca85c', border: '0.5px solid #2a4a2a' }}
        >
          → Task
        </button>
        <button
          onClick={() => onAction('project', item)}
          className="text-xs px-3 py-1.5 rounded-md font-medium transition-colors hover:opacity-90"
          style={{ background: '#1a1a2e', color: '#7c80d0', border: '0.5px solid #2a2a4a' }}
        >
          → Project
        </button>
        <button
          onClick={() => onAction('archive', item)}
          className="text-xs px-3 py-1.5 rounded-md font-medium transition-colors hover:opacity-90"
          style={{ background: '#2e1414', color: '#c07070', border: '0.5px solid #4a2020' }}
        >
          Archive
        </button>
      </div>
    </div>
  )
}

export default function InboxView({ onRefresh }) {
  const [items, setItems] = useState([])

  function load() {
    setItems(getInbox().filter(i => !i.archived))
  }

  useEffect(() => { load() }, [])

  function handleAction(action, item) {
    if (action === 'archive') {
      archiveInboxItem(item.id)
    } else if (action === 'task') {
      addTask({ text: item.text, dueToday: true, source: 'inbox' })
      removeInboxItem(item.id)
    } else if (action === 'project') {
      addProject({ name: item.text })
      removeInboxItem(item.id)
    }
    load()
    onRefresh()
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
      <div>
        <h1 className="text-base font-medium" style={{ color: '#d0d0d0' }}>
          {items.length} unprocessed item{items.length !== 1 ? 's' : ''}
        </h1>
      </div>

      {items.length > 0 ? (
        <div className="space-y-3">
          {items.map(item => (
            <InboxCard key={item.id} item={item} onAction={handleAction} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <span className="text-4xl opacity-20" style={{ color: '#7c80d0' }}>⬡</span>
          <p className="text-sm text-[#555]">Inbox is clear</p>
        </div>
      )}
    </div>
  )
}
