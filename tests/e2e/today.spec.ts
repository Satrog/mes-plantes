import { expect, test } from '@playwright/test'
import {
  getDueCard,
  getDueSection,
  getParisIsoDate,
  getUpcomingSection,
  getVisibleNav,
  gotoApp,
  navigateToTab,
} from './helpers/app'

test.describe('F-Today — Contrôle quotidien et rappels', () => {
  test('@tier1 @m1 affiche les 5 plantes de départ à vérifier au premier lancement', async ({
    page,
  }) => {
    await gotoApp(page)

    await expect(page.getByRole('note')).toContainText('Points de départ :')
    const dueSection = getDueSection(page)
    await expect(dueSection).toBeVisible()
    await expect(dueSection.getByRole('heading', { level: 2 })).toContainText('5')

    for (const name of [
      'Plante ZZ',
      'Maranta ‘Lemon Lime’',
      'Kalanchoé blanc',
      'Anthurium cristal',
      'Philodendron ‘Brasil’',
    ]) {
      await expect(getDueCard(page, name)).toBeVisible()
    }

    await expect(
      getVisibleNav(page).getByRole('button', { name: /Aujourd’hui 5/ }),
    ).toBeVisible()
  })

  test('@tier1 @m1 arrose une plante classique, enregistre l’intervalle et déplace vers Prochaines vérifications', async ({
    page,
  }) => {
    await gotoApp(page)

    const zzCard = getDueCard(page, 'Plante ZZ')
    await zzCard.getByRole('button', { name: 'Arrosée' }).click()

    const modal = page.getByRole('dialog', { name: 'Arrosage enregistré — Plante ZZ' })
    await expect(modal).toBeVisible()
    await modal.getByRole('button', { name: 'Dans 10 j' }).click()
    await modal.getByRole('button', { name: 'Valider le rappel' }).click()

    await expect(modal).toBeHidden()
    await expect(page.getByRole('status')).toContainText(
      'Arrosage enregistré pour Plante ZZ',
    )
    await expect(page.getByRole('note')).toBeHidden()
    await expect(getDueCard(page, 'Plante ZZ')).toBeHidden()
    await expect(getDueSection(page).getByRole('heading', { level: 2 })).toContainText('4')

    const upcoming = getUpcomingSection(page)
    await expect(upcoming).toBeVisible()
    await expect(upcoming.getByText('Plante ZZ')).toBeVisible()

    // Intervalle enregistré : un second arrosage depuis la fiche ne redemande pas FirstCheckDateModal
    await upcoming.getByText('Plante ZZ').click()
    const detail = page.getByRole('dialog', { name: 'Plante ZZ' })
    await expect(detail).toBeVisible()
    await detail.getByRole('button', { name: 'Arrosée' }).click()
    await expect(
      page.getByRole('dialog', { name: 'Arrosage enregistré — Plante ZZ' }),
    ).toBeHidden()
    await expect(page.getByRole('status')).toContainText(
      'Arrosage enregistré pour Plante ZZ',
    )
  })

  test('@tier1 @m1 remplit la réserve d’une plante en pot à réserve (Anthurium cristal)', async ({
    page,
  }) => {
    await gotoApp(page)

    const anthuriumCard = getDueCard(page, 'Anthurium cristal')
    await expect(anthuriumCard.getByRole('button', { name: 'Réserve remplie' })).toBeVisible()
    await anthuriumCard.getByRole('button', { name: 'Réserve remplie' }).click()

    const modal = page.getByRole('dialog', {
      name: 'Réserve remplie — Anthurium cristal',
    })
    await expect(modal).toBeVisible()
    await modal.getByRole('button', { name: 'Dans 14 j' }).click()
    await modal.getByRole('button', { name: 'Valider le rappel' }).click()

    await expect(modal).toBeHidden()
    await expect(page.getByRole('status')).toContainText(
      'Réserve remplie pour Anthurium cristal',
    )
    const upcoming = getUpcomingSection(page)
    await expect(upcoming.getByText('Anthurium cristal')).toBeVisible()

    // Intervalle enregistré : un second remplissage depuis la fiche ne redemande pas FirstCheckDateModal
    await upcoming.getByText('Anthurium cristal').click()
    const detail = page.getByRole('dialog', { name: 'Anthurium cristal' })
    await expect(detail).toBeVisible()
    await detail.getByRole('button', { name: 'Réserve remplie' }).click()
    await expect(
      page.getByRole('dialog', { name: 'Réserve remplie — Anthurium cristal' }),
    ).toBeHidden()
    await expect(detail.getByRole('heading', { name: 'Historique (2)' })).toBeVisible()
    await expect(page.getByRole('status')).toContainText(
      'Réserve remplie pour Anthurium cristal',
    )
  })

  test('@tier1 @m1 reporte une vérification avec « Terreau encore humide » sans modifier le dernier arrosage', async ({
    page,
  }) => {
    await gotoApp(page)

    const marantaCard = getDueCard(page, 'Maranta ‘Lemon Lime’')
    await marantaCard.getByRole('button', { name: 'Terreau encore humide' }).click()

    const modal = page.getByRole('dialog', {
      name: 'Terreau encore humide — Maranta ‘Lemon Lime’',
    })
    await expect(modal).toBeVisible()
    await modal.getByRole('button', { name: '+3 jours' }).click()
    await modal.getByRole('button', { name: /^Reporter au / }).click()

    await expect(modal).toBeHidden()
    await expect(page.getByRole('status')).toContainText(
      'Vérification reportée',
    )
    await expect(getDueCard(page, 'Maranta ‘Lemon Lime’')).toBeHidden()
    await expect(getUpcomingSection(page).getByText('Maranta ‘Lemon Lime’')).toBeVisible()

    // Vérifier dans la fiche que Dernier arrosage reste Jamais / non modifié
    await getUpcomingSection(page).getByText('Maranta ‘Lemon Lime’').click()
    const detail = page.getByRole('dialog', { name: 'Maranta ‘Lemon Lime’' })
    await expect(detail).toContainText('Dernier arrosage inconnu')
  })

  test('@tier1 @m1 annule un arrosage via le toast Undo et restaure la plante dans Terreau à vérifier', async ({
    page,
  }) => {
    await gotoApp(page)

    await getDueCard(page, 'Kalanchoé blanc').getByRole('button', { name: 'Arrosée' }).click()
    const modal = page.getByRole('dialog', { name: 'Arrosage enregistré — Kalanchoé blanc' })
    await modal.getByRole('button', { name: 'Valider le rappel' }).click()
    await expect(modal).toBeHidden()
    await expect(getDueCard(page, 'Kalanchoé blanc')).toBeHidden()

    const toast = page.getByRole('status')
    await expect(toast).toContainText('Arrosage enregistré pour Kalanchoé blanc')
    await toast.getByRole('button', { name: 'Annuler' }).click()

    await expect(toast).toContainText('Action annulée.')
    await expect(getDueCard(page, 'Kalanchoé blanc')).toBeVisible()
    await expect(getDueSection(page).getByRole('heading', { level: 2 })).toContainText('5')
  })

  test('@tier1 @m3 affiche Prochaines vérifications de façon compacte et ouvre la fiche au clic', async ({
    page,
  }) => {
    await gotoApp(page)

    await getDueCard(page, 'Plante ZZ').getByRole('button', { name: 'Arrosée' }).click()
    const modal = page.getByRole('dialog', { name: 'Arrosage enregistré — Plante ZZ' })
    await modal.getByRole('button', { name: 'Dans 7 j' }).click()
    await modal.getByRole('button', { name: 'Valider le rappel' }).click()

    const upcoming = getUpcomingSection(page)
    await expect(upcoming).toBeVisible()
    await expect(upcoming.getByText('Plante ZZ')).toBeVisible()
    // En M3, les vérifications à venir sont compactes : pas de boutons d'action complets ni Critère à vérifier
    await expect(upcoming.getByRole('button', { name: 'Arrosée' })).toHaveCount(0)
    await expect(upcoming.getByText('Critère à vérifier')).toHaveCount(0)

    await upcoming.getByRole('button', { name: /Plante ZZ/ }).click()
    await expect(page.getByRole('dialog', { name: 'Plante ZZ' })).toBeVisible()
  })

  test('@tier2 @m1 masque le conseil de départ et persiste ce choix après rechargement', async ({
    page,
  }) => {
    await gotoApp(page)

    const banner = page.getByRole('note')
    await expect(banner).toBeVisible()
    await page.getByRole('button', { name: 'Masquer le conseil' }).click()
    await expect(banner).toBeHidden()

    await page.reload()
    await expect(
      page.getByRole('heading', { level: 1, name: 'Aujourd’hui' }),
    ).toBeVisible()
    await expect(page.getByRole('note')).toBeHidden()
  })

  test('@tier2 @m1 affiche l’état vide « Tout est vérifié pour aujourd’hui » quand les 5 plantes sont reportées', async ({
    page,
  }) => {
    await gotoApp(page)

    for (const name of [
      'Plante ZZ',
      'Maranta ‘Lemon Lime’',
      'Kalanchoé blanc',
      'Anthurium cristal',
      'Philodendron ‘Brasil’',
    ]) {
      await getDueCard(page, name).getByRole('button', { name: 'Terreau encore humide' }).click()
      const modal = page.getByRole('dialog', {
        name: `Terreau encore humide — ${name}`,
      })
      await modal.getByRole('button', { name: /^Reporter au / }).click()
      await expect(modal).toBeHidden()
    }

    const dueSection = getDueSection(page)
    await expect(
      dueSection.getByRole('heading', { name: 'Tout est vérifié pour aujourd’hui' }),
    ).toBeVisible()
    await expect(
      getVisibleNav(page).getByRole('button', { name: 'Aujourd’hui', exact: true }),
    ).toBeVisible()
  })

  test('@tier2 @m1 ne mémorise pas l’intervalle si la case par défaut est décochée dans FirstCheckDateModal', async ({
    page,
  }) => {
    await gotoApp(page)

    await getDueCard(page, 'Philodendron ‘Brasil’')
      .getByRole('button', { name: 'Arrosée' })
      .click()
    const modal = page.getByRole('dialog', {
      name: 'Arrosage enregistré — Philodendron ‘Brasil’',
    })
    const checkbox = modal.getByRole('checkbox', {
      name: /Enregistrer .* comme intervalle de vérification habituel/,
    })
    await expect(checkbox).toBeChecked()
    await checkbox.uncheck()
    await modal.getByRole('button', { name: 'Valider le rappel' }).click()
    await expect(modal).toBeHidden()

    // En ouvrant la fiche et en arrosant à nouveau, la modale doit encore s'ouvrir
    await getUpcomingSection(page).getByText('Philodendron ‘Brasil’').click()
    const detail = page.getByRole('dialog', { name: 'Philodendron ‘Brasil’' })
    await detail.getByRole('button', { name: 'Arrosée' }).click()
    await expect(
      page.getByRole('dialog', { name: 'Arrosage enregistré — Philodendron ‘Brasil’' }),
    ).toBeVisible()
  })

  test('@tier2 @m1 valide les bornes de date personnalisée (>= demain) dans FirstCheckDateModal et PostponeCheckModal', async ({
    page,
  }) => {
    await gotoApp(page)
    const tomorrow = getParisIsoDate(1)
    const plusFive = getParisIsoDate(5)

    // FirstCheckDateModal
    await getDueCard(page, 'Plante ZZ').getByRole('button', { name: 'Arrosée' }).click()
    const firstModal = page.getByRole('dialog', { name: 'Arrosage enregistré — Plante ZZ' })
    const firstDateInput = firstModal.getByLabel('Ou choisir une date précise')
    await expect(firstDateInput).toHaveAttribute('min', tomorrow)
    await firstDateInput.fill(plusFive)
    await firstModal.getByRole('button', { name: 'Valider le rappel' }).click()
    await expect(firstModal).toBeHidden()

    // PostponeCheckModal
    await getDueCard(page, 'Kalanchoé blanc')
      .getByRole('button', { name: 'Terreau encore humide' })
      .click()
    const postponeModal = page.getByRole('dialog', {
      name: 'Terreau encore humide — Kalanchoé blanc',
    })
    const postponeDateInput = postponeModal.getByLabel('Ou choisir une autre date')
    await expect(postponeDateInput).toHaveAttribute('min', tomorrow)
    await postponeDateInput.fill(getParisIsoDate(4))
    await postponeModal.getByRole('button', { name: /^Reporter au / }).click()
    await expect(postponeModal).toBeHidden()

    await expect(getUpcomingSection(page).getByText('Plante ZZ')).toBeVisible()
    await expect(getUpcomingSection(page).getByText('Kalanchoé blanc')).toBeVisible()
  })

  test('@tier2 @m1 retire une plante archivée de Terreau à vérifier sans l’afficher dans Prochaines vérifications', async ({
    page,
  }) => {
    await gotoApp(page)

    await getDueCard(page, 'Kalanchoé blanc').getByText('Kalanchoé blanc').click()
    const detail = page.getByRole('dialog', { name: 'Kalanchoé blanc' })
    await detail.getByRole('button', { name: 'Archiver' }).click()
    await expect(detail).toBeHidden()

    await navigateToTab(page, 'today')
    await expect(getDueCard(page, 'Kalanchoé blanc')).toBeHidden()
    await expect(getDueSection(page).getByRole('heading', { level: 2 })).toContainText('4')
    await expect(getUpcomingSection(page)).toBeHidden()
  })
})
