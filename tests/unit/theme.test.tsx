import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useTheme } from '../../src/hooks/useTheme'

describe('useTheme — Charte Serre de Nuit & bascule clair', () => {
  beforeEach(() => {
    window.localStorage.clear()
    delete document.documentElement.dataset.theme
  })

  afterEach(() => {
    cleanup()
  })

  it('démarre en mode sombre par défaut et applique data-theme="dark"', () => {
    const { result } = renderHook(() => useTheme())
    expect(result.current.theme).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('bascule en mode clair, persiste dans localStorage et restaure au rechargement', () => {
    const { result, unmount } = renderHook(() => useTheme())

    act(() => {
      result.current.toggleTheme()
    })

    expect(result.current.theme).toBe('light')
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(window.localStorage.getItem('mes-plantes-theme')).toBe('light')

    unmount()

    const { result: reloaded } = renderHook(() => useTheme())
    expect(reloaded.current.theme).toBe('light')

    act(() => {
      reloaded.current.setTheme('dark')
    })
    expect(reloaded.current.theme).toBe('dark')
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
})
