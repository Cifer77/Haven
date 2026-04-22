import { useState, useEffect, useRef, useCallback } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import TaskList from '@tiptap/extension-task-list'
import TaskItem from '@tiptap/extension-task-item'
import { updateNote, deleteNote, getOrCreateTag, getTags, getNotes } from '../store/storage.js'

// ── Tag extraction ─────────────────────────────────────────────────────────
const TAG_REGEX = /#([\w-]+)/g

function extractTagNames(text) {
  const matches = []
  let m
  TAG_REGEX.lastIndex = 0
  while ((m = TAG_REGEX.exec(text)) !== null) matches.push(m[1].toLowerCase())
  return [...new Set(matches)]
}

// ── Keyword → tag-name suggestion map (logic only, UI wired separately) ───
export const KEYWORD_MAP = {
  // fitness
  workout: 'fitness', run: 'fitness', running: 'fitness', jog: 'fitness',
  jogging: 'fitness', gym: 'fitness', lift: 'fitness', lifting: 'fitness',
  cardio: 'fitness', sports: 'fitness', exercise: 'fitness', training: 'fitness',
  weights: 'fitness', squat: 'fitness', deadlift: 'fitness', yoga: 'fitness',
  walk: 'fitness', steps: 'fitness', fitness: 'fitness',

  // recipes
  cook: 'recipes', cooking: 'recipes', meal: 'recipes', food: 'recipes',
  eat: 'recipes', eating: 'recipes', ingredient: 'recipes', bake: 'recipes',
  baking: 'recipes', dinner: 'recipes', lunch: 'recipes', breakfast: 'recipes',
  snack: 'recipes', prep: 'recipes', sauce: 'recipes', recipe: 'recipes',

  // rehab
  pain: 'rehab', injury: 'rehab', recovery: 'rehab', physio: 'rehab',
  tendon: 'rehab', shoulder: 'rehab', knee: 'rehab', hip: 'rehab',
  inflammation: 'rehab', rest: 'rehab', ice: 'rehab', rehab: 'rehab',
  stretch: 'rehab', stretching: 'rehab',

  // job-search
  resume: 'job-search', interview: 'job-search', apply: 'job-search',
  application: 'job-search', career: 'job-search', hiring: 'job-search',
  job: 'job-search', work: 'job-search', salary: 'job-search',
  position: 'job-search', linkedin: 'job-search', recruiter: 'job-search',

  // health
  sleep: 'health', water: 'health', habit: 'health', mood: 'health',
  energy: 'health', mental: 'health', stress: 'health', anxiety: 'health',
  doctor: 'health', medicine: 'health', supplement: 'health', vitamin: 'health',


}

export function getSuggestedTags(text, allTags, appliedTagIds) {
  if (!text.trim() || !allTags.length) return []
  const words          = text.toLowerCase().match(/[\w-]+/g) ?? []
  const candidateNames = new Set()
  for (const word of words) {
    if (allTags.some(t => t.name === word)) candidateNames.add(word)
    const mapped = KEYWORD_MAP[word]
    if (mapped) candidateNames.add(mapped)
  }
  return allTags.filter(t => candidateNames.has(t.name) && !appliedTagIds.includes(t.id))
}

// ── Helpers ────────────────────────────────────────────────────────────────
function bodyToHtml(body) {
  if (!body) return ''
  if (body.trim().startsWith('<')) return body
  return body.split(/\n\n+/).map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('')
}

// ── Sub-components ─────────────────────────────────────────────────────────
function ToolbarButton({ label, title, active, onClick }) {
  return (
    <button
      onMouseDown={e => { e.preventDefault(); onClick() }}
      title={title}
      className="px-2 py-1 rounded text-xs transition-all"
      style={{
        background: active ? '#2a2a3e' : '#1a1a1a',
        color:      active ? '#7c80d0' : '#777',
        border:     active ? '0.5px solid #4a4a70' : '0.5px solid #2a2a2a',
        fontWeight: active ? 600 : 400,
      }}
    >
      {label}
    </button>
  )
}

// ── Main component ─────────────────────────────────────────────────────────
export default function NoteEditor({ note, onBack, onUpdate }) {
  const [title,         setTitle]         = useState(note.title)
  const [noteTags,      setNoteTags]      = useState([])
  const [suggestedTags, setSuggestedTags] = useState([])
  const [,              rerender]         = useState(0)
  const saveTimer        = useRef(null)
  const manualTagIds     = useRef(null)
  const allTagsRef       = useRef([])
  const appliedTagIdsRef = useRef([])
  const dismissedRef     = useRef(new Set())

  function loadTags() {
    const allTagsList = getTags()
    const freshNote   = getNotes().find(n => n.id === note.id)
    const tagIds      = freshNote?.tagIds ?? note.tagIds ?? []
    if (manualTagIds.current === null) manualTagIds.current = [...tagIds]
    allTagsRef.current       = allTagsList
    appliedTagIdsRef.current = tagIds
    setNoteTags(allTagsList.filter(t => tagIds.includes(t.id)))
  }

  useEffect(() => { loadTags() }, [])
  useEffect(() => () => clearTimeout(saveTimer.current), [])

  const scheduleSave = useCallback((html, text) => {
    clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => {
      const extractedIds       = extractTagNames(text).map(n => getOrCreateTag(n).id)
      const tagIds             = [...new Set([...(manualTagIds.current ?? []), ...extractedIds])]
      manualTagIds.current     = tagIds
      appliedTagIdsRef.current = tagIds
      updateNote(note.id, { body: html, tagIds })
      onUpdate()
      loadTags()
    }, 600)
  }, [note.id])

  function handleApplySuggestion(tag) {
    dismissedRef.current.add(tag.id)
    manualTagIds.current     = [...new Set([...(manualTagIds.current ?? []), tag.id])]
    appliedTagIdsRef.current = manualTagIds.current
    updateNote(note.id, { tagIds: manualTagIds.current })
    onUpdate()
    loadTags()
    setSuggestedTags(prev => prev.filter(t => t.id !== tag.id))
  }

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2] } }),
      TaskList,
      TaskItem.configure({ nested: false }),
    ],
    content: bodyToHtml(note.body),
    editorProps: { attributes: { class: 'tiptap-editor', spellcheck: 'true' } },
    onSelectionUpdate() { rerender(n => n + 1) },
    onTransaction()     { rerender(n => n + 1) },
    onUpdate({ editor }) {
      scheduleSave(editor.getHTML(), editor.getText())
      const text = editor.getText()
      console.log('editor text:', text)
      console.log('allTagsRef.current:', allTagsRef.current)
      const result = getSuggestedTags(text, allTagsRef.current, appliedTagIdsRef.current)
      console.log('getSuggestedTags result:', result)
      setSuggestedTags(result.filter(t => !dismissedRef.current.has(t.id)))
    },
  })

  function handleTitleChange(e) {
    const val = e.target.value
    setTitle(val)
    clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => { updateNote(note.id, { title: val }); onUpdate() }, 600)
  }

  function handleDelete() {
    clearTimeout(saveTimer.current)
    deleteNote(note.id)
    onUpdate()
    onBack()
  }

  const toolbarGroups = [
    [
      { label: 'B',  title: 'Bold',         active: editor?.isActive('bold'),                  action: () => editor.chain().focus().toggleBold().run() },
      { label: 'I',  title: 'Italic',       active: editor?.isActive('italic'),                action: () => editor.chain().focus().toggleItalic().run() },
    ],
    [
      { label: 'H1', title: 'Heading 1',    active: editor?.isActive('heading', { level: 1 }), action: () => editor.chain().focus().toggleHeading({ level: 1 }).run() },
      { label: 'H2', title: 'Heading 2',    active: editor?.isActive('heading', { level: 2 }), action: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
    ],
    [
      { label: '•—', title: 'Bullet list',  active: editor?.isActive('bulletList'),            action: () => editor.chain().focus().toggleBulletList().run() },
      { label: '1.', title: 'Ordered list', active: editor?.isActive('orderedList'),           action: () => editor.chain().focus().toggleOrderedList().run() },
      { label: '☑',  title: 'Checklist',    active: editor?.isActive('taskList'),              action: () => editor.chain().focus().toggleTaskList().run() },
    ],
  ]

  return (
    <div className="flex flex-col h-full max-w-2xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4 shrink-0">
        <button
          onClick={onBack}
          className="text-xs px-2.5 py-1 rounded hover:opacity-80 transition-opacity"
          style={{ color: '#7c80d0', background: '#16162a', border: '0.5px solid #3a3a60' }}
        >
          ← Back
        </button>
        <span className="text-[11px]" style={{ color: '#555' }}>Auto-saved</span>
        <div className="flex-1" />
        <button
          onClick={handleDelete}
          className="text-[11px] px-2.5 py-1 rounded hover:opacity-80 transition-opacity"
          style={{ color: '#c07070', background: '#2e1414', border: '0.5px solid #4a2020' }}
        >
          Delete
        </button>
      </div>

      {/* Title */}
      <input
        value={title}
        onChange={handleTitleChange}
        placeholder="Note title…"
        className="w-full text-lg font-semibold bg-transparent outline-none mb-3 shrink-0"
        style={{ color: '#e8e8e8', caretColor: '#3ab5a0', border: 'none' }}
      />

      {/* Applied tags */}
      {noteTags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3 shrink-0">
          {noteTags.map(tag => (
            <span
              key={tag.id}
              className="text-[11px] px-2 py-0.5 rounded-full"
              style={{ background: tag.color + '22', color: tag.color, border: `0.5px solid ${tag.color}55` }}
            >
              #{tag.name}
            </span>
          ))}
        </div>
      )}

      {/* Suggested tags */}
      {console.log('suggestedTags', suggestedTags)}
      <div style={{ display: 'flex', flexWrap: 'wrap', minHeight: 32, gap: 6, marginBottom: 12 }}>
        {suggestedTags.map(tag => (
          <button
            key={tag.id}
            onClick={() => handleApplySuggestion(tag)}
            style={{
              backgroundColor: tag.color + '26',
              color:           tag.color,
              border:          `1px dashed ${tag.color}`,
              borderRadius:    9999,
              padding:         '2px 10px',
              fontSize:        12,
              cursor:          'pointer',
            }}
          >
            + #{tag.name}
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3 mb-3 shrink-0">
        {toolbarGroups.map((group, gi) => (
          <div key={gi} className="flex gap-1">
            {group.map(btn => (
              <ToolbarButton
                key={btn.label}
                label={btn.label}
                title={btn.title}
                active={!!btn.active}
                onClick={btn.action}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="mb-3 shrink-0" style={{ height: '0.5px', background: '#2a2a2a' }} />

      {/* Editor */}
      <div className="flex-1 overflow-y-auto" onClick={() => editor?.commands.focus()}>
        <EditorContent editor={editor} />
        {editor?.isEmpty && (
          <p className="text-sm pointer-events-none select-none" style={{ color: '#444' }}>
            Start writing… use #tagname to add tags
          </p>
        )}
      </div>
    </div>
  )
}
