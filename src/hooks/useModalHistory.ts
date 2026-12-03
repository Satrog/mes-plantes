import { useCallback, useEffect, useRef } from 'react'

export interface ModalHistoryLayer {
  id: string
  open: boolean
  onClose: () => void
}

interface PushedModalEntry {
  id: string
  token: string
}

const POP_FALLBACK_TIMEOUT_MS = 150

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function getCurrentHistoryToken(): string | undefined {
  if (typeof window === 'undefined') return undefined
  const state = window.history.state as { __mpModalToken?: unknown } | null
  return typeof state?.__mpModalToken === 'string'
    ? state.__mpModalToken
    : undefined
}

/**
 * Syncs open modal layers with browser history so hardware/browser Back closes
 * the topmost open modal without closing the app or double-firing history.back().
 */
export function useModalHistory(layers: ModalHistoryLayer[]): void {
  const layersRef = useRef(layers)
  const pushedStackRef = useRef<PushedModalEntry[]>([])
  const tokenSeqRef = useRef(0)
  const awaitingPopRef = useRef(false)
  const popFallbackTimerRef = useRef<number | null>(null)

  const openKey = layers
    .filter((layer) => layer.open)
    .map((layer) => layer.id)
    .join('|')

  useEffect(() => {
    layersRef.current = layers
  })

  const reconcileHistory = useCallback(function runReconcile() {
    if (typeof window === 'undefined') return
    if (awaitingPopRef.current) return

    const openLayers = layersRef.current.filter((layer) => layer.open)
    const pushed = pushedStackRef.current

    let prefixLen = 0
    while (
      prefixLen < pushed.length &&
      prefixLen < openLayers.length &&
      pushed[prefixLen].id === openLayers[prefixLen].id
    ) {
      prefixLen += 1
    }

    const toPop = pushed.length - prefixLen
    if (toPop > 0) {
      pushedStackRef.current = pushed.slice(0, prefixLen)
      awaitingPopRef.current = true
      if (popFallbackTimerRef.current !== null) {
        window.clearTimeout(popFallbackTimerRef.current)
      }
      popFallbackTimerRef.current = window.setTimeout(() => {
        popFallbackTimerRef.current = null
        if (awaitingPopRef.current) {
          awaitingPopRef.current = false
          runReconcile()
        }
      }, POP_FALLBACK_TIMEOUT_MS)

      if (toPop === 1) {
        window.history.back()
      } else {
        window.history.go(-toPop)
      }
      return
    }

    for (let i = prefixLen; i < openLayers.length; i += 1) {
      const layer = openLayers[i]
      tokenSeqRef.current += 1
      const token = `mp-modal-${tokenSeqRef.current}`
      const baseState = isPlainObject(window.history.state)
        ? { ...window.history.state }
        : {}
      window.history.pushState({ ...baseState, __mpModalToken: token }, '')
      pushedStackRef.current.push({ id: layer.id, token })
    }
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return

    const onPopState = () => {
      if (awaitingPopRef.current) {
        awaitingPopRef.current = false
        if (popFallbackTimerRef.current !== null) {
          window.clearTimeout(popFallbackTimerRef.current)
          popFallbackTimerRef.current = null
        }
        reconcileHistory()
        return
      }

      const stack = pushedStackRef.current
      const top = stack[stack.length - 1]
      if (!top) return

      const currentToken = getCurrentHistoryToken()
      if (currentToken !== top.token) {
        stack.pop()
        const matchingLayer = layersRef.current.find(
          (layer) => layer.id === top.id,
        )
        if (matchingLayer?.open) {
          matchingLayer.onClose()
        }
      }
    }

    window.addEventListener('popstate', onPopState)
    return () => {
      window.removeEventListener('popstate', onPopState)
      if (popFallbackTimerRef.current !== null) {
        window.clearTimeout(popFallbackTimerRef.current)
        popFallbackTimerRef.current = null
      }
      awaitingPopRef.current = false
    }
  }, [reconcileHistory])

  useEffect(() => {
    reconcileHistory()
  }, [openKey, reconcileHistory])
}
