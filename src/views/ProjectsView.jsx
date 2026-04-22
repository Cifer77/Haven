import { useState, useEffect } from 'react'
import {
  getProjects, addProject, updateProject,
  addTaskToProject, toggleProjectTask,
  addSubTaskToProjectTask, toggleProjectSubTask,
  archiveDoneProjects,
} from '../store/storage.js'

function formatDueDate(iso) {
  const d = new Date(iso + 'T12:00:00')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function deriveStatus(tasks) {
  const total = tasks.length
  const done  = tasks.filter(t => t.completed).length
  if (done === 0)     return 'in-progress'
  if (done === total) return 'done'
  return 'active'
}

function StatusBadge({ status }) {
  const map = {
    'in-progress': { label: 'In Progress', bg: '#1a1a2e', color: '#7c80d0', border: '#3a3a60' },
    'active':      { label: 'Active',      bg: '#1a2e1a', color: '#5ca85c', border: '#2a4a2a' },
    'done':        { label: '✓ Done',      bg: '#2d6a4f', color: '#a8d5be', border: '#3a8a6a' },
  }
  const c = map[status] || map['in-progress']
  return (
    <span
      className="text-[11px] px-2 py-0.5 rounded-full shrink-0"
      style={{ background: c.bg, color: c.color, border: `0.5px solid ${c.border}` }}
    >
      {c.label}
    </span>
  )
}

function ProgressBar({ tasks }) {
  const total = tasks.length
  const done  = tasks.filter(t => t.completed).length
  const pct   = total ? (done / total) * 100 : 0
  return (
    <div className="h-[3px] w-full rounded-full" style={{ background: '#252525' }}>
      <div
        className="h-full rounded-full transition-all duration-300"
        style={{ width: `${pct}%`, background: '#5ca85c' }}
      />
    </div>
  )
}

function InlineInput({ placeholder, onSave, onCancel }) {
  const [val, setVal] = useState('')
  return (
    <div className="flex gap-2">
      <input
        autoFocus
        value={val}
        onChange={e => setVal(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter'  && val.trim()) { onSave(val.trim()); setVal('') }
          if (e.key === 'Escape') onCancel()
        }}
        placeholder={placeholder}
        className="flex-1 text-xs px-2.5 py-1.5 rounded-md outline-none"
        style={{
          background:  '#141414',
          border:      '0.5px solid #7c80d0',
          color:       '#e8e8e8',
          caretColor:  '#7c80d0',
        }}
      />
      <button
        onClick={() => { if (val.trim()) { onSave(val.trim()); setVal('') } }}
        className="text-xs px-2.5 py-1.5 rounded-md shrink-0"
        style={{ background: '#7c80d0', color: '#0f0f0f' }}
      >
        Add
      </button>
    </div>
  )
}

function ProjectTaskRow({ project, task, onUpdate, isDone }) {
  const [addingSub, setAddingSub] = useState(false)
  const hasSubs = task.subTasks && task.subTasks.length > 0

  return (
    <div>
      <div className="flex items-start gap-2.5">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => { toggleProjectTask(project.id, task.id); onUpdate() }}
          className="mt-0.5 shrink-0"
          style={{ accentColor: task.completed ? '#5ca85c' : '#7c80d0' }}
        />
        <div className="flex-1 min-w-0">
          <span
            className="text-xs leading-snug"
            style={{
              color:          task.completed ? '#4a4a4a' : isDone ? '#6aaa6a' : '#ccc',
              textDecoration: task.completed ? 'line-through' : 'none',
            }}
          >
            {task.text}
          </span>
        </div>
        <button
          onClick={() => setAddingSub(a => !a)}
          className="text-[10px] shrink-0 hover:opacity-100 transition-opacity"
          style={{ color: '#555' }}
          title="Add sub-task"
        >
          +Sub
        </button>
      </div>

      {hasSubs && (
        <div className="ml-5 mt-1.5 space-y-1.5 pl-2.5" style={{ borderLeft: '2px solid #2a2a2a' }}>
          {task.subTasks.map(sub => (
            <div key={sub.id} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={sub.completed}
                onChange={() => { toggleProjectSubTask(project.id, task.id, sub.id); onUpdate() }}
                style={{ accentColor: sub.completed ? '#5ca85c' : '#7c80d0' }}
              />
              <span
                className="text-[11px] leading-snug"
                style={{
                  color:          sub.completed ? '#4a4a4a' : '#888',
                  textDecoration: sub.completed ? 'line-through' : 'none',
                }}
              >
                {sub.text}
              </span>
            </div>
          ))}
        </div>
      )}

      {addingSub && (
        <div className="ml-5 mt-1.5">
          <InlineInput
            placeholder="Sub-task…"
            onSave={text => {
              addSubTaskToProjectTask(project.id, task.id, text)
              onUpdate()
              setAddingSub(false)
            }}
            onCancel={() => setAddingSub(false)}
          />
        </div>
      )}
    </div>
  )
}

function ProjectCard({ project, onUpdate }) {
  const derivedStatus = deriveStatus(project.tasks)
  const isDone        = derivedStatus === 'done'
  const [expanded,    setExpanded]    = useState(false)
  const [addingTask,  setAddingTask]  = useState(false)
  const [editingDate, setEditingDate] = useState(false)

  function saveDate(value) {
    updateProject(project.id, { dueDate: value || null })
    onUpdate()
    setEditingDate(false)
  }

  const totalTasks    = project.tasks.length
  const doneTasks     = project.tasks.filter(t => t.completed).length
  const previewCount  = 3
  const previewTasks  = expanded ? project.tasks : project.tasks.slice(0, previewCount)
  const extraCount    = project.tasks.length - previewCount

  const cardStyle = isDone
    ? { background: '#111a11', border: '0.5px solid #2a4a2a', borderRadius: '7px' }
    : { background: '#1a1a1a', border: '0.5px solid #2a2a2a', borderRadius: '7px' }

  return (
    <div className="p-4 space-y-3" style={cardStyle}>
      {/* Name + status badge */}
      <div className="flex items-center justify-between gap-3">
        <span
          className="font-medium text-sm leading-snug"
          style={{ color: isDone ? '#6aaa6a' : '#e8e8e8' }}
        >
          {project.name}
        </span>
        <StatusBadge status={derivedStatus} />
      </div>

      {/* Due date (left) + X/Y tasks (right) */}
      <div className="flex items-center justify-between text-xs">
        {editingDate ? (
          <div className="flex items-center gap-2">
            <input
              type="date"
              defaultValue={project.dueDate || ''}
              autoFocus
              onChange={e => saveDate(e.target.value)}
              onKeyDown={e => e.key === 'Escape' && setEditingDate(false)}
              className="text-xs rounded px-1.5 py-0.5 outline-none"
              style={{
                background:  '#1a1a1a',
                border:      '0.5px solid #7c80d0',
                color:       '#e8e8e8',
                colorScheme: 'dark',
              }}
            />
            {project.dueDate && (
              <button
                onClick={() => saveDate('')}
                className="hover:opacity-80 transition-opacity"
                style={{ color: '#c07070' }}
              >
                Clear
              </button>
            )}
          </div>
        ) : (
          <button
            onClick={() => setEditingDate(true)}
            className="hover:opacity-80 transition-opacity"
            style={{ color: project.dueDate ? '#7c80d0' : '#555' }}
          >
            {project.dueDate ? `Due ${formatDueDate(project.dueDate)}` : 'No due date'}
          </button>
        )}
        {totalTasks > 0 && (
          <span style={{ color: '#7c80d0' }}>{doneTasks}/{totalTasks} tasks</span>
        )}
      </div>

      {/* Progress bar */}
      {totalTasks > 0 && <ProgressBar tasks={project.tasks} />}

      {/* Task list */}
      {project.tasks.length > 0 && (
        <div className="space-y-2.5 pt-0.5">
          {previewTasks.map(task => (
            <ProjectTaskRow
              key={task.id}
              project={project}
              task={task}
              onUpdate={onUpdate}
              isDone={isDone}
            />
          ))}
          {extraCount > 0 && (
            <button
              onClick={() => setExpanded(e => !e)}
              className="text-[11px] hover:underline"
              style={{ color: '#555' }}
            >
              {expanded ? 'Show Less' : `+${extraCount} More`}
            </button>
          )}
        </div>
      )}

      {/* Add task */}
      {addingTask ? (
        <InlineInput
          placeholder="Add task…"
          onSave={text => {
            addTaskToProject(project.id, text)
            onUpdate()
            setAddingTask(false)
          }}
          onCancel={() => setAddingTask(false)}
        />
      ) : (
        <button
          onClick={() => setAddingTask(true)}
          className="text-xs hover:opacity-80 transition-opacity"
          style={{ color: isDone ? '#3a5a3a' : '#555' }}
        >
          + Add Task
        </button>
      )}
    </div>
  )
}


function NewProjectModal({ onClose, onCreated }) {
  const [name, setName]       = useState('')
  const [dueDate, setDueDate] = useState('')
  const [status, setStatus]   = useState('active')

  function handleCreate() {
    const n = name.trim()
    if (!n) return
    addProject({ name: n, dueDate: dueDate || null, status })
    onCreated()
    onClose()
  }

  const statuses = [
    { id: 'active',      label: 'Active'      },
    { id: 'in-progress', label: 'In Progress' },
    { id: 'done',        label: '✓ Done'      },
  ]

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-sm rounded-t-2xl md:rounded-2xl p-5 space-y-4"
        style={{ background: '#141414', border: '0.5px solid #2a2a2a' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#e8e8e8]">New Project</h3>
          <button
            onClick={onClose}
            className="text-xl leading-none hover:text-[#aaa] transition-colors"
            style={{ color: '#555' }}
          >
            ×
          </button>
        </div>

        <input
          autoFocus
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleCreate()}
          placeholder="Project name…"
          className="w-full text-sm px-3 py-2.5 rounded-lg outline-none"
          style={{
            background: '#1a1a1a',
            border:     '0.5px solid #2a2a2a',
            color:      '#e8e8e8',
            caretColor: '#7c80d0',
          }}
        />

        <div>
          <label className="text-xs mb-1.5 block" style={{ color: '#666' }}>Due date (optional)</label>
          <input
            type="date"
            value={dueDate}
            onChange={e => setDueDate(e.target.value)}
            className="w-full text-sm px-3 py-2.5 rounded-lg outline-none"
            style={{
              background:  '#1a1a1a',
              border:      '0.5px solid #2a2a2a',
              color:       dueDate ? '#e8e8e8' : '#555',
              colorScheme: 'dark',
            }}
          />
        </div>

        <div>
          <label className="text-xs mb-1.5 block" style={{ color: '#666' }}>Status</label>
          <div className="flex gap-2">
            {statuses.map(s => {
              const active = status === s.id
              return (
                <button
                  key={s.id}
                  onClick={() => setStatus(s.id)}
                  className="flex-1 py-1.5 rounded-lg text-xs transition-all"
                  style={{
                    background: active ? '#16162a' : '#1a1a1a',
                    color:      active ? '#7c80d0' : '#666',
                    border:     active ? '0.5px solid #7c80d0' : '0.5px solid #2a2a2a',
                  }}
                >
                  {s.label}
                </button>
              )
            })}
          </div>
        </div>

        <button
          onClick={handleCreate}
          disabled={!name.trim()}
          className="w-full py-3 rounded-xl text-sm font-semibold transition-all"
          style={{
            background: name.trim() ? '#7c80d0' : '#2a2a2a',
            color:      name.trim() ? '#0f0f0f' : '#555',
            cursor:     name.trim() ? 'pointer' : 'default',
          }}
        >
          Create Project
        </button>
      </div>
    </div>
  )
}

export default function ProjectsView() {
  const [projects, setProjects]   = useState([])
  const [showNew, setShowNew]     = useState(false)

  function load() {
    setProjects(getProjects())
  }

  useEffect(() => { load() }, [])

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      <section>
        <h2 className="text-xs font-semibold tracking-widest text-[#e8e8e8] mb-3">PROJECTS</h2>

        {projects.length > 0 ? (
          <div className="space-y-3">
            {projects.map(p => (
              <ProjectCard key={p.id} project={p} onUpdate={load} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <span className="text-4xl opacity-20" style={{ color: '#5ca85c' }}>▣</span>
            <p className="text-sm" style={{ color: '#555' }}>No projects yet</p>
          </div>
        )}

        <button
          onClick={() => setShowNew(true)}
          className="w-full mt-3 py-3 rounded-lg text-sm transition-colors hover:text-[#777]"
          style={{ border: '1px dashed #2a2a2a', color: '#555' }}
        >
          + New Project
        </button>

        {projects.some(p => deriveStatus(p.tasks) === 'done') && (
          <button
            onClick={() => { archiveDoneProjects(); load() }}
            className="mt-3 text-xs px-3 py-1.5 transition-opacity hover:opacity-80"
            style={{
              background:   '#2e1e10',
              color:        '#c48a30',
              border:       '0.5px solid #4a3010',
              borderRadius: '6px',
            }}
          >
            Clear Completed
          </button>
        )}
      </section>

      {showNew && (
        <NewProjectModal onClose={() => setShowNew(false)} onCreated={load} />
      )}
    </div>
  )
}
