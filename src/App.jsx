import { useState, useEffect, useCallback } from 'react'
import Sidebar from './components/Sidebar.jsx'
import BottomNav from './components/BottomNav.jsx'
import QuickCapture from './components/QuickCapture.jsx'
import SettingsMenu from './components/SettingsMenu.jsx'
import InstallBanner from './components/InstallBanner.jsx'
import OfflinePill from './components/OfflinePill.jsx'
import TodayView from './views/TodayView.jsx'
import InboxView from './views/InboxView.jsx'
import ProjectsView from './views/ProjectsView.jsx'
import LibraryView from './views/LibraryView.jsx'
import ArchiveView from './views/ArchiveView.jsx'
import { ScratchpadDesktop, ScratchpadSheet } from './components/ScratchpadPanel.jsx'
import { getSettings, saveSettings, getInbox } from './store/storage.js'

export default function App() {
  const [activeView,      setActiveView]      = useState('today')
  const [sidebarOpen,     setSidebarOpen]     = useState(false)
  const [captureOpen,     setCaptureOpen]     = useState(false)
  const [scratchpadOpen,  setScratchpadOpen]  = useState(false)
  const [focusMode,       setFocusMode]       = useState(false)
  const [refreshKey,      setRefreshKey]      = useState(0)
  const [inboxCount,      setInboxCount]      = useState(0)

  const refresh = useCallback(() => setRefreshKey(k => k + 1), [])

  useEffect(() => {
    const settings = getSettings()
    setSidebarOpen(!settings.sidebarCollapsed)
  }, [])

  useEffect(() => {
    setInboxCount(getInbox().filter(i => !i.archived).length)
  }, [refreshKey])

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setCaptureOpen(true)
      }
      if (e.key === 'Escape') setCaptureOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function toggleSidebar() {
    setSidebarOpen(prev => {
      saveSettings({ sidebarCollapsed: prev })
      return !prev
    })
  }

  const navItems = [
    { id: 'today',    label: 'Today',    icon: '✦',  color: '#c48a30' },
    { id: 'inbox',    label: 'Inbox',    icon: '⬡',  color: '#7c80d0', badge: inboxCount },
    { id: 'capture',  label: '',         icon: '+',   color: '#7c80d0', isCapture: true },
    { id: 'projects', label: 'Projects', icon: '▣',  color: '#5ca85c' },
    { id: 'library',  label: 'Library',  icon: '◈',  color: '#3ab5a0' },
  ]

  function handleNav(id) {
    if (id === 'capture') setCaptureOpen(true)
    else setActiveView(id)
  }

  function renderView() {
    switch (activeView) {
      case 'today':
        return <TodayView key={refreshKey} onNavigate={setActiveView} />
      case 'inbox':
        return <InboxView key={refreshKey} onRefresh={refresh} />
      case 'projects':
        return <ProjectsView key={refreshKey} />
      case 'library':
        return <LibraryView key={refreshKey} />
      case 'archive':
        return <ArchiveView onBack={() => setActiveView('today')} />
      default:
        return (
          <div className="flex flex-col items-center justify-center h-full text-haven-muted gap-2">
            <span className="text-4xl opacity-30">◈</span>
            <p className="text-sm">Coming in a future phase</p>
          </div>
        )
    }
  }

  const showSidebar = !focusMode

  return (
    <div className="flex h-full bg-[#0f0f0f] overflow-hidden">
      {/* Desktop sidebar — hidden in focus mode */}
      {showSidebar && (
        <div className="hidden md:flex">
          <Sidebar
            open={sidebarOpen}
            onToggle={toggleSidebar}
            activeView={activeView}
            onNavigate={setActiveView}
            inboxCount={inboxCount}
            onCapture={() => setCaptureOpen(true)}
          />
        </div>
      )}

      {/* Main content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Unified header */}
        <div
          className="flex items-center justify-between px-4 shrink-0"
          style={{ height: 48, borderBottom: '0.5px solid #1e1e1e' }}
        >
          {/* Left: logo + focus indicator */}
          <div className="flex items-center gap-2">
            {/* Mobile: always show Haven */}
            <span className="md:hidden text-base font-bold tracking-wide" style={{ color: '#7c80d0' }}>Haven</span>
            {/* Desktop: show Haven when sidebar hidden */}
            {(!sidebarOpen || focusMode) && (
              <span className="hidden md:block text-base font-bold tracking-wide" style={{ color: '#7c80d0' }}>Haven</span>
            )}
            {/* Focus mode badge — click to exit */}
            {focusMode && (
              <button
                onClick={() => setFocusMode(false)}
                className="hidden md:flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full transition-opacity hover:opacity-70"
                style={{ background: '#16162a', color: '#7c80d0', border: '0.5px solid #3a3a60' }}
                title="Exit focus mode"
              >
                ⊙ Focus
              </button>
            )}
          </div>

          {/* Right: scratchpad + settings */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => setScratchpadOpen(o => !o)}
              className="w-10 h-10 flex items-center justify-center rounded-lg text-xl transition-colors hover:bg-[#1e1e1e]"
              style={{ color: '#555' }}
              title="Scratchpad"
            >
              📝
            </button>
            <SettingsMenu
              focusMode={focusMode}
              onToggleFocus={() => setFocusMode(f => !f)}
              onOpenArchive={() => setActiveView('archive')}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <OfflinePill />
          {renderView()}
        </div>

        {/* Install banner — sits above bottom nav, mobile only */}
        <InstallBanner />

        {/* Mobile bottom nav */}
        <div className="md:hidden">
          <BottomNav
            items={navItems}
            active={activeView}
            onSelect={handleNav}
          />
        </div>
      </main>

      {/* Desktop scratchpad panel */}
      <div className="hidden md:flex">
        <ScratchpadDesktop
          open={scratchpadOpen}
          onToggle={() => setScratchpadOpen(o => !o)}
          refreshKey={refreshKey}
        />
      </div>

      {/* Mobile scratchpad sheet */}
      <ScratchpadSheet
        open={scratchpadOpen}
        onClose={() => setScratchpadOpen(false)}
        refreshKey={refreshKey}
      />

      {/* Quick Capture */}
      {captureOpen && (
        <QuickCapture
          onClose={() => setCaptureOpen(false)}
          onSaved={() => { refresh(); setCaptureOpen(false) }}
        />
      )}
    </div>
  )
}
