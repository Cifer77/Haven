import { getInbox, getTasks, saveInbox, saveTasks, getProjects, saveProjects, getNotes, saveNotes, getTags, saveTags, getOrCreateTag } from './storage.js'

const DEFAULT_TAGS = [
  { id: 'tag-fitness',    name: 'fitness',    color: '#5ca85c' },
  { id: 'tag-recipes',    name: 'recipes',    color: '#c48a30' },
  { id: 'tag-rehab',      name: 'rehab',      color: '#c07070' },
  { id: 'tag-job-search', name: 'job-search', color: '#3ab5a0' },
  { id: 'tag-health',     name: 'health',     color: '#7c80d0' },
  { id: 'tag-finance',    name: 'finance',    color: '#a0c070' },
  { id: 'tag-ideas',      name: 'ideas',      color: '#70a0c0' },
]

export function seedIfEmpty() {
  const existingTags  = getTags()
  const existingNames = new Set(existingTags.map(t => t.name))
  const missing       = DEFAULT_TAGS.filter(t => !existingNames.has(t.name))
  if (missing.length > 0) {
    saveTags([...existingTags, ...missing.map(t => ({ ...t, createdAt: new Date().toISOString() }))])
  }

  if (getInbox().length === 0) {
    saveInbox([
      {
        id: crypto.randomUUID(),
        text: 'Look into Notion alternatives for personal knowledge management',
        createdAt: new Date().toISOString(),
        archived: false,
      },
      {
        id: crypto.randomUUID(),
        text: 'Buy groceries — milk, eggs, sourdough, olive oil',
        createdAt: new Date().toISOString(),
        archived: false,
      },
      {
        id: crypto.randomUUID(),
        text: 'Schedule physio appointment for knee',
        createdAt: new Date().toISOString(),
        archived: false,
      },
    ])
  }

  if (getTasks().length === 0) {
    saveTasks([
      {
        id: crypto.randomUUID(),
        text: 'Finish Haven phase 2 build',
        priority: true,
        dueToday: false,
        completed: false,
        createdAt: new Date().toISOString(),
        source: 'seed',
        subTasks: [],
      },
      {
        id: crypto.randomUUID(),
        text: 'Review pull request from James',
        priority: false,
        dueToday: true,
        completed: false,
        createdAt: new Date().toISOString(),
        source: 'seed',
        subTasks: [
          { id: crypto.randomUUID(), text: 'Read through the diff',         completed: true  },
          { id: crypto.randomUUID(), text: 'Leave inline comments',          completed: false },
          { id: crypto.randomUUID(), text: 'Approve or request changes',     completed: false },
        ],
      },
      {
        id: crypto.randomUUID(),
        text: 'Send weekly update email',
        priority: false,
        dueToday: true,
        completed: false,
        createdAt: new Date().toISOString(),
        source: 'seed',
        subTasks: [],
      },
    ])
  }

  if (getProjects().length === 0) {
    saveProjects([
      {
        id: crypto.randomUUID(),
        name: 'Haven PWA',
        description: 'Personal note-taking and task management app',
        status: 'in-progress',
        dueDate: '2026-05-01',
        createdAt: new Date().toISOString(),
        tasks: [
          {
            id: crypto.randomUUID(),
            text: 'Phase 1 — core layout + Today + Inbox',
            completed: true,
            subTasks: [],
          },
          {
            id: crypto.randomUUID(),
            text: 'Phase 2 — Projects + Backlog',
            completed: false,
            subTasks: [
              { id: crypto.randomUUID(), text: 'Projects screen with cards',  completed: false },
              { id: crypto.randomUUID(), text: 'Backlog section',              completed: false },
              { id: crypto.randomUUID(), text: 'Sub-task support',             completed: false },
            ],
          },
          {
            id: crypto.randomUUID(),
            text: 'Phase 3 — Knowledge Base',
            completed: false,
            subTasks: [],
          },
          {
            id: crypto.randomUUID(),
            text: 'Phase 4 — Extra features',
            completed: false,
            subTasks: [],
          },
        ],
      },
      {
        id: crypto.randomUUID(),
        name: 'Job search',
        description: 'Active applications and follow-ups',
        status: 'active',
        dueDate: null,
        createdAt: new Date().toISOString(),
        tasks: [
          { id: crypto.randomUUID(), text: 'Update resume with recent projects', completed: true,  subTasks: [] },
          { id: crypto.randomUUID(), text: 'Apply to three companies this week',  completed: false, subTasks: [] },
          { id: crypto.randomUUID(), text: 'Prep for Friday phone screen',        completed: false, subTasks: [] },
        ],
      },
      {
        id: crypto.randomUUID(),
        name: 'Knee rehab',
        description: 'Physical therapy and recovery exercises',
        status: 'done',
        dueDate: null,
        createdAt: new Date().toISOString(),
        tasks: [
          { id: crypto.randomUUID(), text: 'Complete 6-week PT program', completed: true, subTasks: [] },
          { id: crypto.randomUUID(), text: 'Return to running',           completed: true, subTasks: [] },
        ],
      },
    ])
  }

  if (getNotes().length === 0) {
    const tagIdeas    = getOrCreateTag('ideas')
    const tagDev      = getOrCreateTag('dev')
    const tagHealth   = getOrCreateTag('health')
    const tagReading  = getOrCreateTag('reading')

    saveNotes([
      {
        id:        crypto.randomUUID(),
        title:     'Haven — feature ideas',
        body:      `Things I want to build into Haven eventually:\n\n- Recurring tasks (#ideas #dev)\n- Export to markdown\n- Daily journaling prompt\n- End-of-week review template\n- Dark/light theme toggle`,
        tagIds:    [tagIdeas.id, tagDev.id],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id:        crypto.randomUUID(),
        title:     'Morning routine notes',
        body:      `Current morning stack:\n\n1. 10 min walk outside\n2. Coffee + no screen for 20 min\n3. Review today's tasks\n4. One deep work block before any meetings\n\n#health`,
        tagIds:    [tagHealth.id],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id:        crypto.randomUUID(),
        title:     'Books to read',
        body:      `Fiction:\n- The Name of the Wind — Patrick Rothfuss\n- Piranesi — Susanna Clarke\n\nNon-fiction:\n- Four Thousand Weeks — Oliver Burkeman\n- A Mind for Numbers — Barbara Oakley\n\n#reading`,
        tagIds:    [tagReading.id],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ])
  }
}
