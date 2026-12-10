import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { TodayInteractiveTour } from '../../src/components/TodayInteractiveTour'

describe('TodayInteractiveTour — Guide rapide des boutons', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('navigue entre les 5 étapes du guide interactif et se ferme', () => {
    const onClose = vi.fn()
    render(<TodayInteractiveTour open onClose={onClose} />)

    expect(
      screen.getByRole('dialog', { name: /Guide rapide · Aujourd’hui/i }),
    ).toBeTruthy()
    expect(
      screen.getByText('Météo de la jungle & Tournée express'),
    ).toBeTruthy()

    // Avancer à l'étape 2
    fireEvent.click(screen.getByRole('button', { name: /Suivant/i }))
    expect(screen.getByText('Bouton « Arrosée »')).toBeTruthy()

    // Sauter directement à l'étape 4 via la pastille
    fireEvent.click(screen.getByRole('tab', { name: /Étape 4/i }))
    expect(screen.getByText('Frise 7 jours & Routines')).toBeTruthy()

    // Terminer le guide
    fireEvent.click(screen.getByRole('button', { name: /C’est compris/i }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
