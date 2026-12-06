import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'

interface BottomSheetProps {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
}

const openSheetStack: string[] = []
let savedBodyOverflow: string | null = null

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => {
      if (el.hasAttribute('disabled')) return false
      if (el.getAttribute('aria-hidden') === 'true') return false
      if (el.tabIndex < 0) return false
      if (el.closest('[hidden]')) return false
      const style = window.getComputedStyle(el)
      if (style.display === 'none' || style.visibility === 'hidden') return false
      return true
    },
  )
}

export function BottomSheet({
  open,
  title,
  onClose,
  children,
  footer,
}: BottomSheetProps) {
  const sheetId = useId()
  const titleId = `${sheetId}-title`
  const sheetRef = useRef<HTMLDivElement | null>(null)
  const onCloseRef = useRef(onClose)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!open) return

    if (openSheetStack.length === 0) {
      savedBodyOverflow = document.body.style.overflow
    }
    if (!openSheetStack.includes(sheetId)) {
      openSheetStack.push(sheetId)
    }
    document.body.style.overflow = 'hidden'

    const activeBeforeOpen = document.activeElement
    previousFocusRef.current =
      activeBeforeOpen instanceof HTMLElement ? activeBeforeOpen : null

    const sheetEl = sheetRef.current
    if (sheetEl && !sheetEl.contains(document.activeElement)) {
      const focusables = getFocusableElements(sheetEl)
      if (focusables.length > 0) {
        focusables[0].focus()
      } else {
        sheetEl.focus()
      }
    }

    const handleKey = (e: KeyboardEvent) => {
      if (openSheetStack[openSheetStack.length - 1] !== sheetId) return

      if (e.key === 'Escape') {
        e.preventDefault()
        onCloseRef.current()
        return
      }

      if (e.key === 'Tab') {
        const currentSheet = sheetRef.current
        if (!currentSheet) return
        const focusables = getFocusableElements(currentSheet)
        if (focusables.length === 0) {
          e.preventDefault()
          currentSheet.focus()
          return
        }
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        const active = document.activeElement as HTMLElement | null

        if (e.shiftKey) {
          if (
            !active ||
            !currentSheet.contains(active) ||
            active === first ||
            active === currentSheet
          ) {
            e.preventDefault()
            last.focus()
          }
        } else if (
          !active ||
          !currentSheet.contains(active) ||
          active === last
        ) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    document.addEventListener('keydown', handleKey)

    return () => {
      document.removeEventListener('keydown', handleKey)
      const idx = openSheetStack.lastIndexOf(sheetId)
      if (idx !== -1) {
        openSheetStack.splice(idx, 1)
      }
      if (openSheetStack.length === 0) {
        document.body.style.overflow = savedBodyOverflow ?? ''
        savedBodyOverflow = null
      }
      const prev = previousFocusRef.current
      previousFocusRef.current = null
      if (prev && prev.isConnected && typeof prev.focus === 'function') {
        prev.focus()
      }
    }
  }, [open, sheetId])

  if (!open) return null

  return (
    <div
      className="sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(e) => {
        if (e.target === e.currentTarget) onCloseRef.current()
      }}
    >
      <div ref={sheetRef} className="sheet" tabIndex={-1}>
        <div className="sheet-header">
          <h2 id={titleId} className="sheet-title">
            {title}
          </h2>
          <button
            type="button"
            className="icon-btn icon-btn-sm"
            onClick={() => onCloseRef.current()}
            aria-label="Fermer"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="sheet-body">{children}</div>
        {footer ? <div className="sheet-footer">{footer}</div> : null}
      </div>
    </div>
  )
}
