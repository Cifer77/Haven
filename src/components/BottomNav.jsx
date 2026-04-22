export default function BottomNav({ items, active, onSelect }) {
  return (
    <nav
      className="flex items-end justify-around border-t border-[#1e1e1e] pb-safe"
      style={{ background: '#141414', paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}
    >
      {items.map(item => {
        const isActive = active === item.id

        if (item.isCapture) {
          return (
            <button
              key={item.id}
              onClick={() => onSelect(item.id)}
              className="flex flex-col items-center justify-center -mt-4"
            >
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center shadow-lg"
                style={{ background: '#7c80d0' }}
              >
                <span className="text-2xl text-[#0f0f0f] font-light leading-none">+</span>
              </div>
            </button>
          )
        }

        return (
          <button
            key={item.id}
            onClick={() => onSelect(item.id)}
            className="flex flex-col items-center gap-1 pt-2 px-3 min-w-[56px]"
          >
            <span
              style={{
                color: isActive ? item.color : '#555',
                fontSize: 18,
                lineHeight: 1,
                transition: 'color 0.15s',
              }}
            >
              {item.icon}
            </span>
            <span
              className="text-[10px] leading-none"
              style={{ color: isActive ? item.color : '#555' }}
            >
              {item.label}
              {item.badge > 0 && (
                <span
                  className="ml-1 rounded-full text-[9px] px-1"
                  style={{ background: '#7c80d0', color: '#0f0f0f' }}
                >
                  {item.badge}
                </span>
              )}
            </span>
          </button>
        )
      })}
    </nav>
  )
}
