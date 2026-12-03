import { useCallback, useEffect, useRef, useState } from 'react'
import type { UndoSnapshot } from '../types/models'

export interface ToastState {
  id: number
  message: string
  undo?: UndoSnapshot
}

export interface UseToastResult {
  toast: ToastState | null
  showToast: (message: string, undo?: UndoSnapshot) => void
  dismissToast: () => void
}

export function useToast(): UseToastResult {
  const [toast, setToast] = useState<ToastState | null>(null)
  const toastTimerRef = useRef<number | null>(null)
  const nextIdRef = useRef(0)

  const clearTimer = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current)
      toastTimerRef.current = null
    }
  }, [])

  const showToast = useCallback(
    (message: string, undo?: UndoSnapshot) => {
      clearTimer()
      nextIdRef.current += 1
      const id = nextIdRef.current
      setToast({ id, message, undo })
      toastTimerRef.current = window.setTimeout(
        () => {
          setToast((current) => (current?.id === id ? null : current))
          toastTimerRef.current = null
        },
        undo ? 8000 : 3500,
      )
    },
    [clearTimer],
  )

  const dismissToast = useCallback(() => {
    clearTimer()
    setToast(null)
  }, [clearTimer])

  useEffect(() => {
    return () => {
      clearTimer()
    }
  }, [clearTimer])

  return { toast, showToast, dismissToast }
}
