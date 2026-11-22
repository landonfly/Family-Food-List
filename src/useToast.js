import { useState, useRef, useCallback, useEffect } from 'react'

// Holds the current toast message and hides it again after a few seconds.
// Pair it with the <Toast> component in components/Toast.jsx.
export function useToast() {
  const [toast, setToast] = useState(null)
  const timer = useRef(null)

  const dismissToast = useCallback(() => {
    clearTimeout(timer.current)
    setToast(null)
  }, [])

  // toast = { type: 'error' | 'success' | 'info', message, action? }
  // action = { label, onClick } adds a button, e.g. "Undo".
  const showToast = useCallback((nextToast) => {
    clearTimeout(timer.current)
    setToast(nextToast)
    timer.current = setTimeout(() => setToast(null), nextToast.duration ?? 5000)
  }, [])

  // Stop the timer if the page goes away first.
  useEffect(() => () => clearTimeout(timer.current), [])

  return { toast, showToast, dismissToast }
}
