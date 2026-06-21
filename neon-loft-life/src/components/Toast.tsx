import { useEffect } from 'react'
import { useGameStore } from '../game/store'

export const Toast = () => {
  const toast = useGameStore((state) => state.toast)
  const dismiss = useGameStore((state) => state.dismissToast)
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(dismiss, 3200)
    return () => window.clearTimeout(timer)
  }, [toast, dismiss])
  if (!toast) return null
  return <div className={`toast tone-${toast.tone}`} role="status" onClick={dismiss}>{toast.text}</div>
}
