import { useState, useEffect } from 'react'
import {
  getTasks, toggleTask, archiveCompletedTasks,
  addSubTaskToTask, toggleSubTask,
} from '../store/storage.js'

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

function formatDate() {
  const d   = new Date()
  const day  = d.toLocaleDateString('en-US', { weekday: 'long' })
  const date = `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`
  return `${day} · ${date}`
}

function SubTaskList({ task, onSubToggle }) {
  const subs = task.subTasks || []
  if (!subs.length) return null
  const done = subs.filter(s => s.completed).length
  const pct  = (done / subs.length) * 100

  return (
    <div className="ml-6 mt-2 space-y-2 pl-3" style={{ borderLeft: '2px solid #2a2a2a' }}>
      {subs.map(sub => (
        <div key={sub.id} className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={sub.completed}
            onChange={() => onSubToggle(sub.id)}
            style={{ accentColor: sub.completed ? '#5ca85c' : '#7c80d0' }}
          />
          <span
            className="text-xs"
            style={{
              color:          sub.completed ? '#4a4a4a' : '#aaa',
              textDecoration: sub.completed ? 'line-through' : 'none',
            }}
          >
            {sub.text}
          </span>
        </div>
      ))}
      <div className="flex items-center gap-2 pt-0.5">
        <div className="flex-1 h-[3px] rounded-full" style={{ background: '#252525' }}>
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${pct}%`, background: '#5ca85c' }}
          />
        </div>
        <span className="text-[10px]" style={{ color: '#555' }}>{done}/{subs.length} subtasks</span>
      </div>
    </div>
  )
}

function AddSubTaskInput({ onAdd, onCancel }) {
  const [text, setText] = useState('')
  return (
    <div className="ml-6 mt-2 flex gap-2">
      <input
        autoFocus
        value={text}
        onChange={e => setText(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter'  && text.trim()) { onAdd(text.trim()); setText('') }
          if (e.key === 'Escape') onCancel()
        }}
        placeholder="Sub-task…"
        className="flex-1 text-xs px-2.5 py-1.5 rounded-md outline-none"
        style={{
          background: '#141414',
          border:     '0.5px solid #7c80d0',
          color:      '#e8e8e8',
          caretColor: '#7c80d0',
        }}
      />
      <button
        onClick={() => { if (text.trim()) { onAdd(text.trim()); setText('') } }}
        className="text-xs px-2.5 py-1.5 rounded-md shrink-0"
        style={{ background: '#7c80d0', color: '#0f0f0f' }}
      >
        Add
      </button>
    </div>
  )
}

function TaskCard({ task, onToggle, onSubToggle, onAddSubTask, cardStyle, textColor }) {
  const [addingSub, setAddingSub] = useState(false)
  const hasSubs = (task.subTasks || []).length > 0

  return (
    <div className="rounded-[7px] p-3" style={cardStyle}>
      {/* Task row */}
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => onToggle(task.id)}
          className="mt-0.5 shrink-0"
          style={{ accentColor: task.completed ? '#5ca85c' : '#7c80d0' }}
        />
        <span
          className="text-sm leading-snug flex-1"
          style={{
            color:          task.completed ? '#4a4a4a' : textColor,
            textDecoration: task.completed ? 'line-through' : 'none',
          }}
        >
          {task.text}
        </span>
        <button
          onClick={() => setAddingSub(s => !s)}
          className="shrink-0 flex items-center justify-center"
          style={{ color: '#7c80d0', fontSize: '16px', minWidth: '20px', minHeight: '20px' }}
        >
          {addingSub ? '▴' : '▾'}
        </button>
      </div>

      {/* Sub-tasks — always visible */}
      {hasSubs && (
        <SubTaskList
          task={task}
          onSubToggle={subId => onSubToggle(task.id, subId)}
        />
      )}

      {/* Subtask input — toggled by chevron */}
      {addingSub && (
        <AddSubTaskInput
          onAdd={text => { onAddSubTask(task.id, text); setAddingSub(false) }}
          onCancel={() => setAddingSub(false)}
        />
      )}
    </div>
  )
}

function TaskSection({ label, labelColor, tasks, cardStyle, textColor, onToggle, onSubToggle, onAddSubTask }) {
  if (!tasks.length) return null
  return (
    <section>
      <h2 className="text-xs font-semibold tracking-widest mb-3" style={{ color: labelColor }}>
        {label}
      </h2>
      <div className="space-y-2">
        {tasks.map(task => (
          <TaskCard
            key={task.id}
            task={task}
            cardStyle={cardStyle}
            textColor={textColor}
            onToggle={onToggle}
            onSubToggle={onSubToggle}
            onAddSubTask={onAddSubTask}
          />
        ))}
      </div>
    </section>
  )
}

export default function TodayView({ onNavigate }) {
  const [tasks, setTasks] = useState([])

  function load() {
    setTasks(getTasks().filter(t => t.priority || t.dueToday))
  }

  useEffect(() => { load() }, [])

  function handleToggle(id) {
    toggleTask(id)
    load()
  }

  function handleSubToggle(taskId, subTaskId) {
    toggleSubTask(taskId, subTaskId)
    load()
  }

  function handleAddSubTask(taskId, text) {
    addSubTaskToTask(taskId, text)
    load()
  }

  const priorityTasks  = tasks.filter(t => t.priority)
  const dueTodayTasks  = tasks.filter(t => t.dueToday && !t.priority)
  const activeCount    = tasks.filter(t => !t.completed).length
  const priorityCount  = priorityTasks.filter(t => !t.completed).length
  const allEmpty       = !priorityTasks.length && !dueTodayTasks.length
  const completedIds   = tasks.filter(t => t.completed).map(t => t.id)

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="text-xl font-semibold text-[#e8e8e8]">
          {greeting()} <span style={{ color: '#c48a30' }}>✦</span>
        </h1>
        <p className="text-xs mt-0.5" style={{ color: '#555' }}>{formatDate()}</p>
        {!allEmpty && (
          <p className="text-xs mt-1" style={{ color: '#666' }}>
            {activeCount} task{activeCount !== 1 ? 's' : ''}
            {priorityCount > 0 && ` · ${priorityCount} priority`}
          </p>
        )}
      </div>

      <TaskSection
        label="PRIORITY"
        labelColor="#c07070"
        tasks={priorityTasks}
        cardStyle={{ background: '#1e1414', border: '0.5px solid #3a1e1e' }}
        textColor="#cc7777"
        onToggle={handleToggle}
        onSubToggle={handleSubToggle}
        onAddSubTask={handleAddSubTask}
      />

      <TaskSection
        label="DUE TODAY"
        labelColor="#e8e8e8"
        tasks={dueTodayTasks}
        cardStyle={{ background: '#1a1a1a', border: '0.5px solid #2a2a2a' }}
        textColor="#e8e8e8"
        onToggle={handleToggle}
        onSubToggle={handleSubToggle}
        onAddSubTask={handleAddSubTask}
      />

      {completedIds.length > 0 && (
        <div className="flex justify-center pt-2 pb-1">
          <button
            onClick={() => { archiveCompletedTasks(completedIds); load() }}
            className="text-xs px-4 py-2 rounded-lg transition-opacity hover:opacity-80"
            style={{ background: '#2e1e10', color: '#c48a30', border: '0.5px solid #4a3010' }}
          >
            Clear Completed
          </button>
        </div>
      )}

      {allEmpty && (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <span className="text-4xl opacity-20" style={{ color: '#c48a30' }}>✦</span>
          <p className="text-sm" style={{ color: '#555' }}>Nothing due today</p>
          <button
            onClick={() => onNavigate('inbox')}
            className="text-xs hover:underline mt-1"
            style={{ color: '#7c80d0' }}
          >
            Go to Inbox
          </button>
        </div>
      )}
    </div>
  )
}
