export default function Sidebar({ open, onToggle, activeView, onNavigate, inboxCount, onCapture }) {
  const navItems = [
    { id: 'today',    label: 'Today',    icon: '✦',  color: '#c48a30' },
    { id: 'inbox',    label: 'Inbox',    icon: '⬡',  color: '#7c80d0', badge: inboxCount },
    { id: 'projects', label: 'Projects', icon: '▣',  color: '#5ca85c' },
    { id: 'library',  label: 'Library',  icon: '◈',  color: '#3ab5a0' },
  ]

  return (
    <div
      className="flex flex-col h-full transition-all duration-200 border-r border-[#1e1e1e]"
      style={{ width: open ? 200 : 52, background: '#141414', minWidth: open ? 200 : 52 }}
    >
      {/* Toggle button */}
      <div className="flex items-center h-12 px-3 border-b border-[#1e1e1e]">
        <button
          onClick={onToggle}
          className="w-7 h-7 flex items-center justify-center rounded text-[#555] hover:text-[#888] hover:bg-[#1e1e1e] transition-colors"
          title={open ? 'Collapse sidebar' : 'Expand sidebar'}
        >
          {open ? '‹' : '›'}
        </button>
        {open && (
          <span className="ml-2 text-[#7c80d0] font-semibold text-sm tracking-wide">Haven</span>
        )}
      </div>

      {/* Nav items */}
      <nav className="flex-1 py-2">
        {navItems.map(item => {
          const isActive = activeView === item.id
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 transition-colors relative ${
                isActive ? 'bg-[#1e1e1e]' : 'hover:bg-[#1a1a1a]'
              }`}
            >
              <span style={{ color: item.color, fontSize: 16, lineHeight: 1, minWidth: 20, textAlign: 'center' }}>
                {item.icon}
              </span>
              {open && (
                <span className={`text-sm ${isActive ? 'text-[#e8e8e8]' : 'text-[#888]'}`}>
                  {item.label}
                </span>
              )}
              {item.badge > 0 && (
                <span
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full text-[10px] font-semibold px-1.5 py-0.5"
                  style={{ background: '#7c80d0', color: '#0f0f0f', minWidth: 18, textAlign: 'center' }}
                >
                  {item.badge}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      {/* Quick capture */}
      <div className="p-2 border-t border-[#1e1e1e]">
        <button
          onClick={onCapture}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors hover:bg-[#1e1e2e]`}
          style={{ background: '#16162a' }}
        >
          <span style={{ color: '#7c80d0', fontSize: 18, lineHeight: 1, minWidth: 20, textAlign: 'center' }}>+</span>
          {open && <span className="text-sm text-[#7c80d0]">Quick capture</span>}
        </button>
        {open && (
          <p className="text-[10px] text-[#444] text-center mt-1">⌘K</p>
        )}
      </div>
    </div>
  )
}
