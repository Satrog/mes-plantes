import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import {
  MOBILE_390,
  createPlant,
  getDueCard,
  getDueSection,
  getUpcomingSection,
  gotoApp,
  makeBackupFixture,
  navigateToTab,
  openAddPlantForm,
  openSettings,
  uploadBackupPayload,
} from './helpers/app'

test.describe('Tier 3 — Interactions croisées inter-fonctionnalités (Pairwise)', () => {
  test('@tier3 @m1 [F-Plants × F-Today] créer une plante à réserve la rend due dans Aujourd’hui et synchronise le filtre À vérifier', async ({
    page,
  }) => {
    await gotoApp(page)
    await createPlant(page, {
      name: 'Calathea réserve',
      location: 'Salle de bain',
      wateringMode: 'reservoir',
      potDiameterCm: 14,
    })

    await navigateToTab(page, 'today')
    const card = getDueCard(page, 'Calathea réserve')
    await expect(card).toBeVisible()
    await card.getByRole('button', { name: 'Réserve remplie' }).click()

    const modal = page.getByRole('dialog', {
      name: 'Réserve remplie — Calathea réserve',
    })
    await modal.getByRole('button', { name: 'Dans 7 j' }).click()
    await modal.getByRole('button', { name: 'Valider le rappel' }).click()
    await expect(modal).toBeHidden()

    await expect(getUpcomingSection(page).getByText('Calathea réserve')).toBeVisible()

    // Dans Plantes -> filtre À vérifier ne contient plus Calathea réserve
    await navigateToTab(page, 'plants')
    await page.getByRole('button', { name: 'À vérifier', exact: true }).click()
    await expect(page.getByRole('button', { name: /Calathea réserve/ })).toBeHidden()
  })

  test('@tier3 @m1 [F-Today × F-Detail × Undo] l’arrosage et son annulation synchronisent la fiche détail et les compteurs', async ({
    page,
  }) => {
    await gotoApp(page)

    await getDueCard(page, 'Plante ZZ').getByRole('button', { name: 'Arrosée' }).click()
    const firstModal = page.getByRole('dialog', { name: 'Arrosage enregistré — Plante ZZ' })
    await firstModal.getByRole('button', { name: 'Valider le rappel' }).click()
    await expect(firstModal).toBeHidden()

    // Annuler via toast
    await page.getByRole('status').getByRole('button', { name: 'Annuler' }).click()
    await expect(getDueCard(page, 'Plante ZZ')).toBeVisible()

    // La fiche détail doit avoir 0 événement suite à l'Undo
    await getDueCard(page, 'Plante ZZ').getByText('Plante ZZ').click()
    const detail = page.getByRole('dialog', { name: 'Plante ZZ' })
    await expect(detail.getByRole('heading', { name: 'Historique (0)' })).toBeVisible()

    // Arroser depuis la fiche détail -> met à jour TodayView
    await detail.getByRole('button', { name: 'Arrosée' }).click()
    const firstModal2 = page.getByRole('dialog', { name: 'Arrosage enregistré — Plante ZZ' })
    await firstModal2.getByRole('button', { name: 'Dans 5 j' }).click()
    await firstModal2.getByRole('button', { name: 'Valider le rappel' }).click()
    await expect(detail.getByRole('heading', { name: 'Historique (1)' })).toBeVisible()
    await detail.getByRole('button', { name: 'Fermer' }).click()

    await expect(getDueSection(page).getByRole('heading', { level: 2 })).toContainText('4')
    await expect(getUpcomingSection(page).getByText('Plante ZZ')).toBeVisible()
  })

  test('@tier3 @m1 [F-Pots × F-Detail × F-Plants] terminer un rempotage met à jour le diamètre dans Plantes et l’historique de la fiche', async ({
    page,
  }) => {
    await gotoApp(page)
    await navigateToTab(page, 'pots')

    await page.getByRole('tab', { name: 'Inventaire' }).click()
    await page.getByRole('button', { name: 'Article' }).click()
    const potDlg = page.getByRole('dialog', { name: 'Ajouter un article' })
    await potDlg.getByRole('button', { name: 'Pot de culture' }).click()
    await potDlg.getByLabel('Diamètre (cm)').fill('22')
    await potDlg.getByRole('button', { name: 'Disponible' }).click()
    await potDlg.getByRole('button', { name: 'Enregistrer' }).click()

    await page.getByRole('tab', { name: /Rempotages/ }).click()
    await page.getByRole('button', { name: 'Nouveau rempotage' }).click()
    const repotDlg = page.getByRole('dialog', { name: 'Préparer un rempotage' })
    await repotDlg.getByLabel('Plante *').selectOption('starter-anthurium')
    await repotDlg.getByLabel('Diamètre cible (cm)').fill('22')
    await repotDlg
      .locator('label.checkbox-row', { hasText: 'Pot de culture · Ø 22 cm' })
      .locator('input[type="checkbox"]')
      .check()
    await repotDlg.getByRole('button', { name: 'Enregistrer' }).click()

    await page.getByRole('button', { name: 'Marquer comme fait' }).click()
    await page.getByRole('button', { name: 'Confirmer « Fait »' }).click()

    // Vérifier dans Plantes (Liste) + Fiche détail
    await navigateToTab(page, 'plants')
    await page.getByRole('button', { name: 'Affichage liste détaillée' }).click()
    const anthuriumCard = page
      .locator('article')
      .filter({ has: page.getByRole('heading', { level: 3, name: 'Anthurium cristal' }) })
    await expect(anthuriumCard).toContainText('Ø 22 cm')

    await anthuriumCard.getByText('Anthurium cristal').click()
    const detail = page.getByRole('dialog', { name: 'Anthurium cristal' })
    await expect(detail.getByRole('heading', { name: 'Historique (1)' })).toBeVisible()
    await expect(detail).toContainText('Rempotage')
    await expect(detail).toContainText('22 cm')
  })

  test('@tier3 @m1 [F-Pots Achats × Rempotages] acheter un article lié le rend automatiquement consommable au rempotage', async ({
    page,
  }) => {
    await gotoApp(page)
    await navigateToTab(page, 'pots')

    // Ajouter article À acheter
    await page.getByRole('tab', { name: 'Inventaire' }).click()
    await page.getByRole('button', { name: 'Article' }).click()
    const itemDlg = page.getByRole('dialog', { name: 'Ajouter un article' })
    await itemDlg.getByRole('button', { name: 'Pot de culture' }).click()
    await itemDlg.getByLabel('Diamètre (cm)').fill('19')
    await itemDlg.getByRole('button', { name: 'À acheter' }).click()
    await itemDlg.getByRole('button', { name: 'Enregistrer' }).click()

    // Lier au rempotage alors qu'il est encore À acheter
    await page.getByRole('tab', { name: /Rempotages/ }).click()
    await page.getByRole('button', { name: 'Nouveau rempotage' }).click()
    const repotDlg = page.getByRole('dialog', { name: 'Préparer un rempotage' })
    await repotDlg.getByLabel('Plante *').selectOption('starter-zz')
    await repotDlg.getByLabel('Diamètre cible (cm)').fill('19')
    await repotDlg
      .locator('label.checkbox-row', { hasText: 'Pot de culture · Ø 19 cm (À acheter' })
      .locator('input[type="checkbox"]')
      .check()
    await repotDlg.getByRole('button', { name: 'Enregistrer' }).click()

    // Passer par Achats et marquer Acheté
    await page.getByRole('tab', { name: 'Achats (1)' }).click()
    await page.getByRole('button', { name: 'Acheté' }).click()

    // Revenir sur Rempotages -> Marquer comme fait : l'article est maintenant listé à consommer
    await page.getByRole('tab', { name: 'Rempotages (1)' }).click()
    await page.getByRole('button', { name: 'Marquer comme fait' }).click()
    const completeDlg = page.getByRole('dialog', {
      name: 'Terminer le rempotage — Plante ZZ',
    })
    await expect(completeDlg).toContainText('Pot de culture · Ø 19 cm')
    await completeDlg.getByRole('button', { name: 'Confirmer « Fait »' }).click()
    await expect(completeDlg).toBeHidden()
  })

  test('@tier3 @m1 [F-Settings × F-Today × F-Pots] export et réimport JSON restaurent plantes, événements, articles et rempotages', async ({
    page,
  }) => {
    await gotoApp(page)

    // Créer un événement + un article + un rempotage
    await getDueCard(page, 'Plante ZZ').getByRole('button', { name: 'Arrosée' }).click()
    await page
      .getByRole('dialog', { name: 'Arrosage enregistré — Plante ZZ' })
      .getByRole('button', { name: 'Valider le rappel' })
      .click()

    await navigateToTab(page, 'pots')
    await page.getByRole('tab', { name: 'Inventaire' }).click()
    await page.getByRole('button', { name: 'Article' }).click()
    const itemDlg = page.getByRole('dialog', { name: 'Ajouter un article' })
    await itemDlg.getByLabel('Diamètre (cm)').fill('17')
    await itemDlg.getByRole('button', { name: 'À acheter' }).click()
    await itemDlg.getByRole('button', { name: 'Enregistrer' }).click()

    await page.getByRole('tab', { name: /Rempotages/ }).click()
    await page.getByRole('button', { name: 'Nouveau rempotage' }).click()
    const repotDlg = page.getByRole('dialog', { name: 'Préparer un rempotage' })
    await repotDlg.getByLabel('Plante *').selectOption('starter-maranta')
    await repotDlg.getByLabel('Diamètre cible (cm)').fill('17')
    await repotDlg.getByRole('button', { name: 'Enregistrer' }).click()

    // Exporter
    const settings = await openSettings(page)
    const downloadPromise = page.waitForEvent('download')
    await settings.getByRole('button', { name: 'Exporter toutes les données (.json)' }).click()
    const exported = JSON.parse(await readFile((await (await downloadPromise).path())!, 'utf-8'))

    // Effacer via sauvegarde vide puis restaurer l'export
    await uploadBackupPayload(settings, makeBackupFixture({ plants: [] }))
    await settings.getByRole('button', { name: 'Remplacer et restaurer' }).click()
    await expect(settings).toBeHidden()

    const settings2 = await openSettings(page)
    await uploadBackupPayload(settings2, exported)
    await expect(settings2).toContainText(
      /5 plantes, 1 événements?, 0 photos?, 1 articles? et 1 rempotages?/,
    )
    await settings2.getByRole('button', { name: 'Remplacer et restaurer' }).click()
    await expect(settings2).toBeHidden()

    await navigateToTab(page, 'today')
    await expect(getUpcomingSection(page).getByText('Plante ZZ')).toBeVisible()
    await navigateToTab(page, 'pots')
    await expect(page.getByRole('tab', { name: 'Rempotages (1)' })).toBeVisible()
    await expect(page.getByRole('tab', { name: 'Achats (1)' })).toBeVisible()
  })

  test('@tier3 @m2 [F-Plants × F-Today × F-Settings] l’illustration espèce sélectionnée se propage et survit à un export/import JSON', async ({
    page,
  }) => {
    await gotoApp(page)
    const dialog = await openAddPlantForm(page)
    await dialog.getByLabel('Nom courant *').fill('Plante fétiche')
    await dialog.getByRole('button', { name: /Fougère/i }).click()
    await dialog.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(dialog).toBeHidden()

    await navigateToTab(page, 'today')
    const fetishCard = getDueCard(page, 'Plante fétiche')
    await expect(fetishCard.locator('img')).toHaveCount(0)
    await expect(fetishCard.locator('.plant-avatar svg')).toBeVisible()

    const settings = await openSettings(page)
    const downloadPromise = page.waitForEvent('download')
    await settings.getByRole('button', { name: 'Exporter toutes les données (.json)' }).click()
    const exported = JSON.parse(await readFile((await (await downloadPromise).path())!, 'utf-8')) as {
      plants: Array<{ name: string; illustrationKey?: string | null }>
    }

    const customPlant = exported.plants.find((p) => p.name === 'Plante fétiche')
    expect(customPlant?.illustrationKey).toBe('fougere')

    await uploadBackupPayload(settings, exported)
    await settings.getByRole('button', { name: 'Remplacer et restaurer' }).click()
    await expect(settings).toBeHidden()

    await navigateToTab(page, 'plants')
    await page.getByRole('button', { name: /Plante fétiche/ }).click()
    const detail = page.getByRole('dialog', { name: 'Plante fétiche' })
    await detail.getByRole('tab', { name: 'Fiche d’entretien' }).click()
    await detail.getByRole('button', { name: /Voir les détails/i }).click()
    await expect(detail).toContainText(/Néphrolépidacées|frondes plumeuses/i)
  })

  test('@tier3 @m3 [F-Detail × F-Plants × F-A11y-Mobile] le lien Guide SOS de Fiche d’entretien navigue vers Guide SOS sans débordement mobile', async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE_390)
    await gotoApp(page)

    await getDueCard(page, 'Plante ZZ').getByText('Plante ZZ').click()
    const detail = page.getByRole('dialog', { name: 'Plante ZZ' })
    await detail.getByRole('tab', { name: 'Fiche d’entretien' }).click()
    await detail.getByRole('button', { name: /Guide SOS/i }).click()
    await expect(detail).toBeHidden()

    await expect(page.getByRole('tab', { name: 'Guide SOS' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await page.getByRole('button', { name: /Pointes brunes/i }).click()
    await expect(page.getByText(/Air trop sec/i)).toBeVisible()
    await page.getByRole('button', { name: /Pour aller plus loin/i }).click()
    await page.getByRole('button', { name: /Pointes sèches ou brunes/ }).click()
    await expect(
      page.locator('.guide-more-panel').getByText('radiateurs'),
    ).toBeVisible()

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(overflow).toBeLessThanOrEqual(0)
  })
})
