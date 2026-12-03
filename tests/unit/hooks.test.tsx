import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useModalHistory } from '../../src/hooks/useModalHistory'
import { useToast } from '../../src/hooks/useToast'
import type { Plant } from '../../src/types/models'

const dummyPlant: Plant = {
  id: 'p1',
  name: 'ZZ',
  botanicalName: 'Zamioculcas',
  photoId: null,
  location: '',
  lightNeeds: '',
  wateringCriteria: '',
  wateringMode: 'classic',
  checkIntervalDays: 7,
  potDiameterCm: null,
  notes: '',
  nextCheckDate: null,
  lastWateredDate: null,
  lastReservoirFillDate: null,
  lastCheckedDate: null,
  archived: false,
  createdAt: '2026-05-01T10:00:00Z',
  updatedAt: '2026-05-01T10:00:00Z',
}

describe('useToast', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('auto-dismisses after 3500ms without undo and 8000ms with undo', () => {
    const { result } = renderHook(() => useToast())

    act(() => {
      result.current.showToast('Enregistré')
    })
    expect(result.current.toast?.message).toBe('Enregistré')

    act(() => {
      vi.advanceTimersByTime(3499)
    })
    expect(result.current.toast).not.toBeNull()

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(result.current.toast).toBeNull()

    act(() => {
      result.current.showToast('Arrosage', {
        label: 'Arrosage',
        plantBefore: dummyPlant,
        addedEventId: 'ev-1',
      })
    })
    act(() => {
      vi.advanceTimersByTime(4000)
    })
    expect(result.current.toast).not.toBeNull()

    act(() => {
      vi.advanceTimersByTime(4000)
    })
    expect(result.current.toast).toBeNull()
  })

  it('cancels previous timer on rapid calls and cleans up on unmount', () => {
    const clearSpy = vi.spyOn(window, 'clearTimeout')
    const { result, unmount } = renderHook(() => useToast())

    act(() => {
      result.current.showToast('Premier')
      result.current.showToast('Deuxième')
    })
    expect(clearSpy).toHaveBeenCalled()
    expect(result.current.toast?.message).toBe('Deuxième')

    unmount()
    expect(clearSpy).toHaveBeenCalledTimes(2)
  })
})

describe('useModalHistory', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
    window.history.replaceState(null, '')
  })

  function installSimulatedHistory(options: { asyncPopstate: boolean }) {
    const entries: unknown[] = [{ root: true }]
    let cursor = 0

    Object.defineProperty(window.history, 'state', {
      configurable: true,
      get: () => entries[cursor],
    })

    vi.spyOn(window.history, 'pushState').mockImplementation(
      (state: unknown) => {
        entries.splice(cursor + 1)
        entries.push(state)
        cursor = entries.length - 1
      },
    )

    vi.spyOn(window.history, 'replaceState').mockImplementation(
      (state: unknown) => {
        entries[cursor] = state
      },
    )

    const moveBy = (delta: number) => {
      const target = Math.max(0, Math.min(entries.length - 1, cursor + delta))
      const emit = () => {
        cursor = target
        window.dispatchEvent(new PopStateEvent('popstate', { state: entries[cursor] }))
      }
      if (options.asyncPopstate) {
        setTimeout(emit, 5)
      } else {
        emit()
      }
    }

    vi.spyOn(window.history, 'back').mockImplementation(() => moveBy(-1))
    vi.spyOn(window.history, 'go').mockImplementation((delta = 0) => {
      if (delta !== 0) moveBy(delta)
    })

    return {
      getCursor: () => cursor,
      getEntries: () => [...entries],
      getCurrentState: () => entries[cursor],
    }
  }

  it('pushes history on open, closes top modal on popstate without calling back(), and pops once on programmatic close', () => {
    const pushSpy = vi.spyOn(window.history, 'pushState')
    const backSpy = vi.spyOn(window.history, 'back').mockImplementation(() => {})

    const onCloseDetail = vi.fn()
    const onCloseForm = vi.fn()

    const { rerender } = renderHook(
      ({ detailOpen, formOpen }) =>
        useModalHistory([
          { id: 'plant-detail', open: detailOpen, onClose: onCloseDetail },
          { id: 'plant-form', open: formOpen, onClose: onCloseForm },
        ]),
      { initialProps: { detailOpen: false, formOpen: false } },
    )

    // Open layer 1
    rerender({ detailOpen: true, formOpen: false })
    expect(pushSpy).toHaveBeenCalledTimes(1)
    const token1 = (window.history.state as { __mpModalToken?: string })
      .__mpModalToken
    expect(token1).toBeTruthy()

    // Open layer 2 on top
    rerender({ detailOpen: true, formOpen: true })
    expect(pushSpy).toHaveBeenCalledTimes(2)
    const token2 = (window.history.state as { __mpModalToken?: string })
      .__mpModalToken
    expect(token2).not.toBe(token1)

    // Simulate browser Back (restores state to token1 and dispatches popstate)
    pushSpy.mockClear()
    window.history.replaceState({ __mpModalToken: token1 }, '')
    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate'))
    })
    expect(onCloseForm).toHaveBeenCalledTimes(1)
    expect(onCloseDetail).not.toHaveBeenCalled()

    // React commits formOpen=false; should NOT call history.back() because popstate already popped it
    rerender({ detailOpen: true, formOpen: false })
    expect(backSpy).not.toHaveBeenCalled()

    // Programmatically close layer 1 -> calls history.back() once
    rerender({ detailOpen: false, formOpen: false })
    expect(backSpy).toHaveBeenCalledTimes(1)
  })

  it('returns history cleanly to root with no orphaned token when bottom layer closes programmatically before top layer (Bug 1)', () => {
    vi.useFakeTimers()
    const sim = installSimulatedHistory({ asyncPopstate: true })
    const onClose1 = vi.fn()
    const onClose2 = vi.fn()

    const { rerender } = renderHook(
      ({ l1, l2 }) =>
        useModalHistory([
          { id: 'layer-1', open: l1, onClose: onClose1 },
          { id: 'layer-2', open: l2, onClose: onClose2 },
        ]),
      { initialProps: { l1: false, l2: false } },
    )

    rerender({ l1: true, l2: false })
    rerender({ l1: true, l2: true })
    expect(sim.getCursor()).toBe(2)

    // Close bottom layer programmatically while top layer stays open
    rerender({ l1: false, l2: true })
    act(() => {
      vi.advanceTimersByTime(10)
    })
    expect(onClose1).not.toHaveBeenCalled()
    expect(onClose2).not.toHaveBeenCalled()
    expect(sim.getCursor()).toBe(1)

    // Close remaining top layer programmatically -> must return cleanly to root (cursor 0)
    rerender({ l1: false, l2: false })
    act(() => {
      vi.advanceTimersByTime(10)
    })
    expect(sim.getCursor()).toBe(0)
    expect(sim.getCurrentState()).toEqual({ root: true })
    expect(onClose1).not.toHaveBeenCalled()
    expect(onClose2).not.toHaveBeenCalled()
  })

  it('keeps newly swapped layer open when async popstate fires after layer-2 -> layer-3 swap (Bug 2)', () => {
    vi.useFakeTimers()
    const sim = installSimulatedHistory({ asyncPopstate: true })
    const onClose1 = vi.fn()
    const onClose2 = vi.fn()
    const onClose3 = vi.fn()

    const { rerender } = renderHook(
      ({ l1, l2, l3 }) =>
        useModalHistory([
          { id: 'layer-1', open: l1, onClose: onClose1 },
          { id: 'layer-2', open: l2, onClose: onClose2 },
          { id: 'layer-3', open: l3, onClose: onClose3 },
        ]),
      { initialProps: { l1: false, l2: false, l3: false } },
    )

    rerender({ l1: true, l2: false, l3: false })
    rerender({ l1: true, l2: true, l3: false })
    expect(sim.getCursor()).toBe(2)

    // Swap layer-2 -> layer-3 in a single render
    rerender({ l1: true, l2: false, l3: true })

    // Allow async popstate from history.back() to fire and settle
    act(() => {
      vi.advanceTimersByTime(50)
    })

    expect(onClose3).not.toHaveBeenCalled()
    expect(onClose2).not.toHaveBeenCalled()
    expect(onClose1).not.toHaveBeenCalled()
    expect(sim.getCursor()).toBe(2)
    expect(
      (sim.getCurrentState() as { __mpModalToken?: string }).__mpModalToken,
    ).toBeTruthy()
  })

  it('recovers via fallback timer if history.back does not emit popstate', () => {
    vi.useFakeTimers()
    const pushSpy = vi.spyOn(window.history, 'pushState')
    const backSpy = vi.spyOn(window.history, 'back').mockImplementation(() => {})
    const onClose2 = vi.fn()
    const onClose3 = vi.fn()

    const { rerender } = renderHook(
      ({ l2, l3 }) =>
        useModalHistory([
          { id: 'layer-2', open: l2, onClose: onClose2 },
          { id: 'layer-3', open: l3, onClose: onClose3 },
        ]),
      { initialProps: { l2: true, l3: false } },
    )

    expect(pushSpy).toHaveBeenCalledTimes(1)
    pushSpy.mockClear()

    // Swap without popstate emission
    rerender({ l2: false, l3: true })
    expect(backSpy).toHaveBeenCalledTimes(1)
    expect(pushSpy).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(160)
    })
    expect(pushSpy).toHaveBeenCalledTimes(1)
    expect(onClose3).not.toHaveBeenCalled()
  })
})
