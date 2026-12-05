import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CommitActivityWidget } from '../../src/components/CommitActivityWidget'

describe('CommitActivityWidget', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('est replié par défaut et affiche le dernier commit embarqué', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    render(<CommitActivityWidget isOffline={false} />)

    const toggle = screen.getByRole('button', { name: /Dernier commit/i })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveTextContent('test000')
    expect(screen.queryByText('Mises à jour admin')).not.toBeInTheDocument()
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('fonctionne hors ligne sans appel réseau et affiche les commits embarqués', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    render(<CommitActivityWidget isOffline={true} />)

    fireEvent.click(screen.getByRole('button', { name: /Dernier commit/i }))

    expect(screen.getByText('Mises à jour admin')).toBeInTheDocument()
    expect(screen.getByText('Hors ligne')).toBeInTheDocument()
    expect(screen.getByText('Commit de test initial')).toBeInTheDocument()
    expect(screen.getByText('Actuel')).toBeInTheDocument()
    expect(
      screen.getByRole('button', {
        name: 'Actualiser les derniers commits depuis GitHub',
      }),
    ).toBeDisabled()
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('charge les commits GitHub en direct à l’ouverture et signale une version plus récente', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify([
          {
            sha: 'abc1234567890abcdef1234567890abcdef12345',
            html_url:
              'https://github.com/Satrog/mes-plantes/commit/abc1234567890abcdef1234567890abcdef12345',
            commit: {
              message: 'Feat: nouveau widget commits\n\nDétails ignorés',
              author: { name: 'Paul', date: '2026-12-05T10:15:00Z' },
              committer: { name: 'Paul', date: '2026-12-05T10:15:00Z' },
            },
            author: { login: 'Satrog' },
          },
          {
            sha: 'test000000000000000000000000000000000000',
            html_url:
              'https://github.com/Satrog/mes-plantes/commit/test000000000000000000000000000000000000',
            commit: {
              message: 'Commit de test initial',
              author: { name: 'Paul', date: '2026-01-01T12:00:00Z' },
              committer: { name: 'Paul', date: '2026-01-01T12:00:00Z' },
            },
          },
        ]),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    )

    render(<CommitActivityWidget isOffline={false} />)
    fireEvent.click(screen.getByRole('button', { name: /Dernier commit/i }))

    await waitFor(() => {
      expect(screen.getByText('En direct · GitHub')).toBeInTheDocument()
    })

    expect(fetchSpy).toHaveBeenCalledTimes(1)
    expect(
      screen.getByText('Feat: nouveau widget commits'),
    ).toBeInTheDocument()
    expect(screen.getByText('Nouveau')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Recharger' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Actuel')).toBeInTheDocument()
  })

  it('conserve les commits embarqués avec un message discret si GitHub échoue', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('rate limit', { status: 403 }),
    )

    render(<CommitActivityWidget isOffline={false} />)
    fireEvent.click(screen.getByRole('button', { name: /Dernier commit/i }))

    await waitFor(() => {
      expect(
        screen.getByText(/Limite d’appels GitHub atteinte/i),
      ).toBeInTheDocument()
    })

    expect(screen.getByText('Commit de test initial')).toBeInTheDocument()
    expect(screen.getByText('Version embarquée')).toBeInTheDocument()
  })
})
