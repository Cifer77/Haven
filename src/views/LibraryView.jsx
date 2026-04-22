import { useState, useEffect } from 'react'
import { getNotes, getTags, addNote, getOrCreateTag, deleteTag } from '../store/storage.js'
import NoteEditor from './NoteEditor.jsx'

const TEMPLATES = [
  {
    id: 'blank',
    icon: '📄',
    label: 'Blank Note',
    description: 'Start from scratch',
    getTitle: () => '',
    getBody:  () => '',
  },
  {
    id: 'recipe',
    icon: '🍳',
    label: 'Recipe',
    description: 'Ingredients, steps, notes',
    getTitle: () => 'New Recipe',
    getBody:  () => '<h1>Recipe Name</h1><h2>Ingredients</h2><ul><li>Ingredient 1</li><li>Ingredient 2</li><li>Ingredient 3</li></ul><h2>Instructions</h2><ol><li>Step 1</li><li>Step 2</li><li>Step 3</li></ol><h2>Notes</h2><p>Tips, variations, or serving suggestions.</p>',
  },
  {
    id: 'workout',
    icon: '💪',
    label: 'Workout',
    description: 'Exercises, sets, and reps',
    getTitle: () => `Workout — ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`,
    getBody:  () => '<h1>Workout</h1><h2>Warm Up</h2><ul><li>5 min cardio</li><li>Dynamic stretching</li></ul><h2>Main Sets</h2><ul><li><strong>Exercise 1</strong> — 3×10</li><li><strong>Exercise 2</strong> — 3×8</li><li><strong>Exercise 3</strong> — 3×12</li></ul><h2>Cool Down</h2><ul><li>Static stretching</li></ul><h2>Notes</h2><p>How did it feel? Any PRs?</p>',
  },
  {
    id: 'job-application',
    icon: '💼',
    label: 'Job Application',
    description: 'Role, company, interview prep',
    getTitle: () => 'Job Application',
    getBody:  () => '<h1>Role Title</h1><p><strong>Company:</strong> </p><p><strong>Applied:</strong> </p><p><strong>Status:</strong> Applied</p><h2>Requirements</h2><ul><li>Requirement 1</li><li>Requirement 2</li></ul><h2>Why I\'m a Good Fit</h2><p>Key strengths and relevant experience…</p><h2>Interview Prep</h2><ul><li>Question to ask 1</li><li>Question to ask 2</li></ul><h2>Notes</h2><p></p>',
  },
  {
    id: 'weekly-review',
    icon: '📅',
    label: 'Weekly Review',
    description: 'Wins, challenges, next week',
    getTitle: () => `Weekly Review — ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`,
    getBody:  () => '<h1>Weekly Review</h1><h2>Wins this week</h2><ul><li></li></ul><h2>Challenges</h2><ul><li></li></ul><h2>Next week priorities</h2><ul><li>Priority 1</li><li>Priority 2</li><li>Priority 3</li></ul><h2>Reflections</h2><p>What did I learn? What would I do differently?</p>',
  },
]

function TemplatePicker({ onSelect, onClose }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-md rounded-t-2xl md:rounded-2xl p-5 space-y-4"
        style={{ background: '#141414', border: '0.5px solid #2a2a2a' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-sm font-semibold" style={{ color: '#e8e8e8' }}>New Note</h3>
            <p className="text-[11px] mt-0.5" style={{ color: '#555' }}>Start blank or pick a template</p>
          </div>
          <button onClick={onClose} className="text-xl leading-none mt-0.5" style={{ color: '#555' }}>×</button>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {TEMPLATES.map(t => (
            <button
              key={t.id}
              onClick={() => onSelect(t)}
              className="text-left p-3 rounded-xl transition-all hover:border-[#3a3a3a]"
              style={{ background: '#1a1a1a', border: '0.5px solid #2a2a2a' }}
            >
              <div className="text-xl mb-2 leading-none">{t.icon}</div>
              <div className="text-xs font-medium leading-tight" style={{ color: '#e8e8e8' }}>{t.label}</div>
              <div className="text-[10px] mt-0.5 leading-snug" style={{ color: '#555' }}>{t.description}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function TagPill({ tag, active, count, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full transition-all shrink-0"
      style={{
        background: active ? tag.color + '33' : '#1a1a1a',
        color:      active ? tag.color        : '#666',
        border:     active ? `0.5px solid ${tag.color}88` : '0.5px solid #2a2a2a',
      }}
    >
      <span>#{tag.name}</span>
      {count != null && (
        <span
          className="text-[10px] px-1 py-0 rounded-full"
          style={{ background: active ? tag.color + '44' : '#252525', color: active ? tag.color : '#555' }}
        >
          {count}
        </span>
      )}
    </button>
  )
}

function NoteCard({ note, tags, onClick }) {
  const noteTags = tags.filter(t => (note.tagIds || []).includes(t.id))
  const preview  = note.body.replace(/#[\w-]+/g, '').trim().slice(0, 120)

  function formatDate(iso) {
    const d = new Date(iso)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  return (
    <button
      onClick={onClick}
      className="w-full text-left rounded-[7px] p-4 space-y-2 transition-colors hover:border-[#3a3a3a]"
      style={{ background: '#1a1a1a', border: '0.5px solid #2a2a2a' }}
    >
      <div className="flex items-start justify-between gap-2">
        <span
          className="text-sm font-medium leading-snug"
          style={{ color: note.title ? '#e8e8e8' : '#555' }}
        >
          {note.title || 'Untitled'}
        </span>
        <span className="text-[11px] shrink-0" style={{ color: '#444' }}>
          {formatDate(note.updatedAt)}
        </span>
      </div>

      {preview && (
        <p className="text-xs leading-relaxed line-clamp-2" style={{ color: '#666' }}>
          {preview}
        </p>
      )}

      {noteTags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {noteTags.map(tag => (
            <span
              key={tag.id}
              className="text-[10px] px-1.5 py-0.5 rounded-full"
              style={{ background: tag.color + '22', color: tag.color, border: `0.5px solid ${tag.color}44` }}
            >
              #{tag.name}
            </span>
          ))}
        </div>
      )}
    </button>
  )
}

function AddTagModal({ onClose, onCreated }) {
  const [val, setVal] = useState('')

  function handleCreate() {
    const name = val.trim().replace(/^#/, '').replace(/\s+/g, '-')
    if (!name) return
    getOrCreateTag(name)
    onCreated()
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-xs rounded-t-2xl md:rounded-2xl p-5 space-y-4"
        style={{ background: '#141414', border: '0.5px solid #2a2a2a' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold" style={{ color: '#e8e8e8' }}>New Tag</h3>
          <button onClick={onClose} className="text-xl leading-none" style={{ color: '#555' }}>×</button>
        </div>

        <input
          autoFocus
          value={val}
          onChange={e => setVal(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter') handleCreate()
            if (e.key === 'Escape') onClose()
          }}
          placeholder="tag-name"
          className="w-full text-sm px-3 py-2.5 rounded-lg outline-none"
          style={{
            background:  '#1a1a1a',
            border:      '0.5px solid #3ab5a0',
            color:       '#e8e8e8',
            caretColor:  '#3ab5a0',
          }}
        />
        <p className="text-[11px]" style={{ color: '#555' }}>
          Spaces become dashes. You can also create tags inline with #tagname in any note.
        </p>

        <button
          onClick={handleCreate}
          disabled={!val.trim()}
          className="w-full py-2.5 rounded-xl text-sm font-semibold transition-all"
          style={{
            background: val.trim() ? '#3ab5a0' : '#2a2a2a',
            color:      val.trim() ? '#0f0f0f' : '#555',
            cursor:     val.trim() ? 'pointer' : 'default',
          }}
        >
          Create Tag
        </button>
      </div>
    </div>
  )
}

export default function LibraryView() {
  const [notes,               setNotes]               = useState([])
  const [tags,                setTags]                = useState([])
  const [search,              setSearch]              = useState('')
  const [activeTag,           setActiveTag]           = useState(null)
  const [editingNote,         setEditingNote]         = useState(null)
  const [showAddTag,          setShowAddTag]          = useState(false)
  const [showTemplatePicker,  setShowTemplatePicker]  = useState(false)

  function load() {
    setNotes(getNotes())
    setTags(getTags())
  }

  useEffect(() => { load() }, [])

  function handleNewNote(template) {
    const note = addNote({ title: template.getTitle(), body: template.getBody(), tagIds: [] })
    load()
    setEditingNote(note)
  }

  function handleOpenNote(note) {
    setEditingNote(note)
  }

  function handleBack() {
    setEditingNote(null)
    load()
  }

  if (editingNote) {
    const freshNote = getNotes().find(n => n.id === editingNote.id) ?? editingNote
    return (
      <NoteEditor
        note={freshNote}
        onBack={handleBack}
        onUpdate={load}
      />
    )
  }

  const query = search.trim().toLowerCase()

  const filtered = notes.filter(note => {
    const matchesTag    = !activeTag || (note.tagIds || []).includes(activeTag)
    const matchesSearch = !query
      || note.title.toLowerCase().includes(query)
      || note.body.toLowerCase().includes(query)
    return matchesTag && matchesSearch
  })

  const tagCounts = tags.reduce((acc, tag) => {
    acc[tag.id] = notes.filter(n => (n.tagIds || []).includes(tag.id)).length
    return acc
  }, {})

  const activeTagObj = tags.find(t => t.id === activeTag)

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xs font-semibold tracking-widest" style={{ color: '#e8e8e8' }}>LIBRARY</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setShowAddTag(true)}
            className="text-xs px-2.5 py-1.5 rounded-md transition-opacity hover:opacity-80"
            style={{ background: '#0f1f1e', color: '#3ab5a0', border: '0.5px solid #1a3a38' }}
          >
            + Add Tag
          </button>
          <button
            onClick={() => setShowTemplatePicker(true)}
            className="text-xs px-2.5 py-1.5 rounded-md transition-opacity hover:opacity-80"
            style={{ background: '#0f1f1e', color: '#3ab5a0', border: '0.5px solid #1a3a38' }}
          >
            + New Note
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <span
          className="absolute left-3 top-1/2 -translate-y-1/2 text-sm pointer-events-none"
          style={{ color: '#444' }}
        >
          ⌕
        </span>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search notes…"
          className="w-full text-sm pl-8 pr-3 py-2.5 rounded-lg outline-none"
          style={{
            background:  '#1a1a1a',
            border:      '0.5px solid #2a2a2a',
            color:       '#e8e8e8',
            caretColor:  '#3ab5a0',
          }}
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs"
            style={{ color: '#555' }}
          >
            ✕
          </button>
        )}
      </div>

      {/* Tag pills */}
      {tags.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4" style={{ scrollbarWidth: 'none' }}>
          {tags.map(tag => (
            <TagPill
              key={tag.id}
              tag={tag}
              active={activeTag === tag.id}
              count={tagCounts[tag.id] ?? 0}
              onClick={() => setActiveTag(activeTag === tag.id ? null : tag.id)}
            />
          ))}
        </div>
      )}

      {/* Filtered label */}
      {activeTagObj && (
        <p className="text-xs" style={{ color: activeTagObj.color }}>
          #{activeTagObj.name} — {filtered.length} note{filtered.length !== 1 ? 's' : ''}
        </p>
      )}

      {/* Note list */}
      {filtered.length > 0 ? (
        <div className="space-y-2.5">
          {filtered.map(note => (
            <NoteCard
              key={note.id}
              note={note}
              tags={tags}
              onClick={() => handleOpenNote(note)}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <span className="text-4xl opacity-20" style={{ color: '#3ab5a0' }}>◈</span>
          <p className="text-sm" style={{ color: '#555' }}>
            {query || activeTag ? 'No matching notes' : 'No notes yet'}
          </p>
          {!query && !activeTag && (
            <button
              onClick={() => setShowTemplatePicker(true)}
              className="text-xs hover:underline mt-1"
              style={{ color: '#3ab5a0' }}
            >
              Create your first note
            </button>
          )}
        </div>
      )}

      {showAddTag && (
        <AddTagModal
          onClose={() => setShowAddTag(false)}
          onCreated={load}
        />
      )}

      {showTemplatePicker && (
        <TemplatePicker
          onClose={() => setShowTemplatePicker(false)}
          onSelect={t => { setShowTemplatePicker(false); handleNewNote(t) }}
        />
      )}
    </div>
  )
}
