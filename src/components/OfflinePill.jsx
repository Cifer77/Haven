import { useState, useEffect } from 'react'

export default function OfflinePill() {
  const [offline, setOffline] = useState(!navigator.onLine)

  useEffect(() => {
    const online  = () => setOffline(false)
    const offline = () => setOffline(true)
    window.addEventListener('online',  online)
    window.addEventListener('offline', offline)
    return () => {
      window.removeEventListener('online',  online)
      window.removeEventListener('offline', offline)
    }
  }, [])

  if (!offline) return null

  return (
    <div className="flex justify-center px-4 pt-2 shrink-0">
      <span
        className="text-[11px] px-3 py-1 rounded-full"
        style={{
          background: '#1a1a1a',
          color:      '#888',
          border:     '0.5px solid #2a2a2a',
        }}
      >
        No connection — working offline
      </span>
    </div>
  )
}
