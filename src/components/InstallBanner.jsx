import { useState, useEffect } from 'react'

const DISMISSED_KEY = 'haven_install_dismissed'

export default function InstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [visible,        setVisible]        = useState(false)

  useEffect(() => {
    if (localStorage.getItem(DISMISSED_KEY)) return

    function handler(e) {
      e.preventDefault()
      setDeferredPrompt(e)
      setVisible(true)
    }

    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  function handleInstall() {
    if (!deferredPrompt) return
    deferredPrompt.prompt()
    deferredPrompt.userChoice.then(() => {
      setDeferredPrompt(null)
      setVisible(false)
    })
  }

  function handleDismiss() {
    localStorage.setItem(DISMISSED_KEY, 'true')
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div
      className="md:hidden flex items-center gap-3 px-4 py-3 shrink-0"
      style={{ background: '#141414', borderTop: '0.5px solid #2a2a2a' }}
    >
      <span className="text-base" style={{ color: '#7c80d0' }}>✦</span>
      <p className="flex-1 text-xs font-medium" style={{ color: '#d0d0d0' }}>
        Add Haven to your home screen
      </p>
      <button
        onClick={handleInstall}
        className="text-xs px-3 py-1.5 rounded-lg font-semibold shrink-0 transition-opacity hover:opacity-80"
        style={{ background: '#7c80d0', color: '#0f0f0f' }}
      >
        Install
      </button>
      <button
        onClick={handleDismiss}
        className="text-sm leading-none shrink-0 transition-opacity hover:opacity-60"
        style={{ color: '#555' }}
        aria-label="Dismiss"
      >
        ✕
      </button>
    </div>
  )
}
