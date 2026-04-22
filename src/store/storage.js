const KEYS = {
  inbox:      'haven_inbox',
  projects:   'haven_projects',
  notes:      'haven_notes',
  tasks:      'haven_tasks',
  tags:       'haven_tags',
  settings:   'haven_settings',
  archive:    'haven_archive',
  scratchpad: 'haven_scratchpad',
}

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

// ── Inbox ──────────────────────────────────────────────────────────────────
export function getInbox() {
  return load(KEYS.inbox, [])
}

export function saveInbox(items) {
  save(KEYS.inbox, items)
}

export function addInboxItem(text) {
  const items = getInbox()
  const item = {
    id:        crypto.randomUUID(),
    text,
    createdAt: new Date().toISOString(),
    archived:  false,
  }
  saveInbox([item, ...items])
  return item
}

export function archiveInboxItem(id) {
  const items = getInbox().map(i => i.id === id ? { ...i, archived: true } : i)
  saveInbox(items)
}

export function removeInboxItem(id) {
  saveInbox(getInbox().filter(i => i.id !== id))
}

// ── Tasks ──────────────────────────────────────────────────────────────────
export function getTasks() {
  return load(KEYS.tasks, [])
}

export function saveTasks(tasks) {
  save(KEYS.tasks, tasks)
}

export function addTask({ text, priority = false, dueToday = false, source = 'capture' }) {
  const tasks = getTasks()
  const task = {
    id:        crypto.randomUUID(),
    text,
    priority,
    dueToday,
    completed:  false,
    createdAt:  new Date().toISOString(),
    source,
    subTasks:   [],
  }
  saveTasks([task, ...tasks])
  return task
}

export function toggleTask(id) {
  saveTasks(getTasks().map(t => {
    if (t.id !== id) return t
    const nowCompleted = !t.completed
    const subTasks = (t.subTasks || []).map(s => ({ ...s, completed: nowCompleted }))
    return { ...t, completed: nowCompleted, subTasks }
  }))
}

export function deleteTask(id) {
  saveTasks(getTasks().filter(t => t.id !== id))
}

export function addSubTaskToTask(taskId, text) {
  const sub = { id: crypto.randomUUID(), text, completed: false }
  saveTasks(getTasks().map(t =>
    t.id === taskId ? { ...t, subTasks: [...(t.subTasks || []), sub] } : t
  ))
}

export function toggleSubTask(taskId, subTaskId) {
  saveTasks(getTasks().map(t => {
    if (t.id !== taskId) return t
    const subTasks = t.subTasks.map(s => s.id === subTaskId ? { ...s, completed: !s.completed } : s)
    const allDone = subTasks.length > 0 && subTasks.every(s => s.completed)
    const anyUndone = subTasks.some(s => !s.completed)
    const completed = allDone ? true : (anyUndone && t.completed) ? false : t.completed
    return { ...t, completed, subTasks }
  }))
}

// ── Projects ───────────────────────────────────────────────────────────────
export function getProjects() {
  return load(KEYS.projects, [])
}

export function saveProjects(projects) {
  save(KEYS.projects, projects)
}

export function addProject({ name, description = '', dueDate = null, status = 'active' }) {
  const project = {
    id:          crypto.randomUUID(),
    name,
    description,
    status,
    dueDate,
    tasks:       [],
    createdAt:   new Date().toISOString(),
  }
  saveProjects([project, ...getProjects()])
  return project
}

export function updateProject(id, changes) {
  saveProjects(getProjects().map(p => p.id === id ? { ...p, ...changes } : p))
}

export function addTaskToProject(projectId, text) {
  const task = { id: crypto.randomUUID(), text, completed: false, subTasks: [] }
  saveProjects(getProjects().map(p =>
    p.id === projectId ? { ...p, tasks: [...p.tasks, task] } : p
  ))
}

export function toggleProjectTask(projectId, taskId) {
  saveProjects(getProjects().map(p => {
    if (p.id !== projectId) return p
    const tasks = p.tasks.map(t => {
      if (t.id !== taskId) return t
      const nowCompleted = !t.completed
      const subTasks = (t.subTasks || []).map(s => ({ ...s, completed: nowCompleted }))
      return { ...t, completed: nowCompleted, subTasks }
    })
    return { ...p, tasks }
  }))
}

export function addSubTaskToProjectTask(projectId, taskId, text) {
  const sub = { id: crypto.randomUUID(), text, completed: false }
  saveProjects(getProjects().map(p => {
    if (p.id !== projectId) return p
    const tasks = p.tasks.map(t =>
      t.id === taskId ? { ...t, subTasks: [...(t.subTasks || []), sub] } : t
    )
    return { ...p, tasks }
  }))
}

export function toggleProjectSubTask(projectId, taskId, subTaskId) {
  saveProjects(getProjects().map(p => {
    if (p.id !== projectId) return p
    const tasks = p.tasks.map(t => {
      if (t.id !== taskId) return t
      const subTasks = t.subTasks.map(s => s.id === subTaskId ? { ...s, completed: !s.completed } : s)
      const allDone = subTasks.length > 0 && subTasks.every(s => s.completed)
      const anyUndone = subTasks.some(s => !s.completed)
      const completed = allDone ? true : (anyUndone && t.completed) ? false : t.completed
      return { ...t, completed, subTasks }
    })
    return { ...p, tasks }
  }))
}

// ── Archive ────────────────────────────────────────────────────────────────
export function getArchive() {
  return load(KEYS.archive, [])
}

export function archiveDoneProjects() {
  const projects = getProjects()
  const isDone = p => {
    const total = p.tasks.length
    const done  = p.tasks.filter(t => t.completed).length
    return done > 0 && done === total
  }
  const toArchive = projects
    .filter(isDone)
    .map(p => ({ ...p, type: 'project', archivedAt: new Date().toISOString() }))
  if (!toArchive.length) return
  save(KEYS.archive, [...getArchive(), ...toArchive])
  saveProjects(projects.filter(p => !isDone(p)))
}

// ── Tags ───────────────────────────────────────────────────────────────────
const TAG_PALETTE = [
  '#5ca85c', '#c48a30', '#c07070', '#3ab5a0', '#c070a0',
  '#7c80d0', '#c0a030', '#6090c0', '#a07860', '#70b090',
]

export function getTags() {
  return load(KEYS.tags, [])
}

export function saveTags(tags) {
  save(KEYS.tags, tags)
}

export function getOrCreateTag(name) {
  const normalized = name.toLowerCase().replace(/\s+/g, '-')
  const tags = getTags()
  const existing = tags.find(t => t.name === normalized)
  if (existing) return existing
  const usedColors = tags.map(t => t.color)
  const color = TAG_PALETTE.find(c => !usedColors.includes(c)) ?? TAG_PALETTE[tags.length % TAG_PALETTE.length]
  const tag = { id: crypto.randomUUID(), name: normalized, color, createdAt: new Date().toISOString() }
  saveTags([...tags, tag])
  return tag
}

export function deleteTag(id) {
  saveTags(getTags().filter(t => t.id !== id))
}

// ── Notes ──────────────────────────────────────────────────────────────────
export function getNotes() {
  return load(KEYS.notes, [])
}

export function saveNotes(notes) {
  save(KEYS.notes, notes)
}

export function addNote({ title = '', body = '', tagIds = [] } = {}) {
  const note = {
    id:        crypto.randomUUID(),
    title,
    body,
    tagIds,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  saveNotes([note, ...getNotes()])
  return note
}

export function updateNote(id, changes) {
  saveNotes(getNotes().map(n =>
    n.id === id ? { ...n, ...changes, updatedAt: new Date().toISOString() } : n
  ))
}

export function deleteNote(id) {
  saveNotes(getNotes().filter(n => n.id !== id))
}

export function archiveCompletedTasks(ids) {
  const all     = getTasks()
  const toArchive = all
    .filter(t => ids.includes(t.id))
    .map(t => ({ ...t, type: 'task', archivedAt: new Date().toISOString() }))
  const remaining = all.filter(t => !ids.includes(t.id))
  save(KEYS.archive, [...getArchive(), ...toArchive])
  saveTasks(remaining)
}

export function deleteFromArchive(id) {
  save(KEYS.archive, getArchive().filter(i => i.id !== id))
}

export function restoreFromArchive(id) {
  const archive = getArchive()
  const item = archive.find(i => i.id === id)
  if (!item) return
  const { archivedAt, type, ...rest } = item
  if (type === 'project') {
    saveProjects([rest, ...getProjects()])
  } else {
    saveTasks([rest, ...getTasks()])
  }
  save(KEYS.archive, archive.filter(i => i.id !== id))
}

export function restoreInboxItem(id) {
  saveInbox(getInbox().map(i => i.id === id ? { ...i, archived: false } : i))
}

// ── Settings ───────────────────────────────────────────────────────────────
export function getSettings() {
  return load(KEYS.settings, { sidebarCollapsed: true })
}

export function saveSettings(settings) {
  save(KEYS.settings, settings)
}

// ── Scratchpad ─────────────────────────────────────────────────────────────
export function getScratchpad() {
  return load(KEYS.scratchpad, [])
}

export function addScratchpadItem(text) {
  const item = {
    id:        crypto.randomUUID(),
    text,
    createdAt: new Date().toISOString(),
  }
  save(KEYS.scratchpad, [item, ...getScratchpad()])
  return item
}

export function deleteScratchpadItem(id) {
  save(KEYS.scratchpad, getScratchpad().filter(i => i.id !== id))
}

export function clearScratchpad() {
  save(KEYS.scratchpad, [])
}
