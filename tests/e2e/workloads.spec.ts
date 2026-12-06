import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import {
  DESKTOP_1280,
  MOBILE_360,
  MOBILE_390,
  createPlant,
  getDueCard,
  getDueSection,
  getParisIsoDate,
  getUpcomingSection,
  gotoApp,
  makeBackupFixture,
  makePlantFixture,
  navigateToTab,
  openAddPlantForm,
  openSettings,
  uploadBackupPayload,
} from './helpers/app'

const VALID_1X1_PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='

test.describe('Tier 4 — Parcours utilisateur réalistes de bout en bout', () => {
  test('@tier4 @m1 parcours 1 : routine matinale complète sur mobile 390x844 avec Undo et persistance', async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE_390)
    await gotoApp(page)

    // 1. Plante ZZ -> Arrosée dans 14 j
    await getDueCard(page, 'Plante ZZ').getByRole('button', { name: 'Arrosée' }).click()
    const zzModal = page.getByRole('dialog', { name: 'Arrosage enregistré — Plante ZZ' })
    await zzModal.getByRole('button', { name: 'Dans 14 j' }).click()
    await zzModal.getByRole('button', { name: 'Valider le rappel' }).click()
    await expect(zzModal).toBeHidden()

    // 2. Anthurium cristal -> Réserve remplie dans 10 j
    await getDueCard(page, 'Anthurium cristal')
      .getByRole('button', { name: 'Réserve remplie' })
      .click()
    const anthModal = page.getByRole('dialog', {
      name: 'Réserve remplie — Anthurium cristal',
    })
    await anthModal.getByRole('button', { name: 'Dans 10 j' }).click()
    await anthModal.getByRole('button', { name: 'Valider le rappel' }).click()
    await expect(anthModal).toBeHidden()

    // 3. Maranta -> Terreau encore humide (+2 jours)
    await getDueCard(page, 'Maranta ‘Lemon Lime’')
      .getByRole('button', { name: 'Terreau encore humide' })
      .click()
    const marModal = page.getByRole('dialog', {
      name: 'Terreau encore humide — Maranta ‘Lemon Lime’',
    })
    await marModal.getByRole('button', { name: /^Reporter au / }).click()
    await expect(marModal).toBeHidden()

    // 4. Kalanchoé blanc -> Arrosée par erreur puis Undo -> puis reporté +1 jour
    await getDueCard(page, 'Kalanchoé blanc')
      .getByRole('button', { name: 'Arrosée' })
      .click()
    await page
      .getByRole('dialog', { name: 'Arrosage enregistré — Kalanchoé blanc' })
      .getByRole('button', { name: 'Valider le rappel' })
      .click()
    await page.getByRole('status').getByRole('button', { name: 'Annuler' }).click()
    await expect(getDueCard(page, 'Kalanchoé blanc')).toBeVisible()

    await getDueCard(page, 'Kalanchoé blanc')
      .getByRole('button', { name: 'Terreau encore humide' })
      .click()
    const kalModal = page.getByRole('dialog', {
      name: 'Terreau encore humide — Kalanchoé blanc',
    })
    await kalModal.getByRole('button', { name: '+1 jour' }).click()
    await kalModal.getByRole('button', { name: /^Reporter au / }).click()
    await expect(kalModal).toBeHidden()

    // 5. Philodendron -> Arrosée dans 7 j
    await getDueCard(page, 'Philodendron ‘Brasil’')
      .getByRole('button', { name: 'Arrosée' })
      .click()
    await page
      .getByRole('dialog', { name: 'Arrosage enregistré — Philodendron ‘Brasil’' })
      .getByRole('button', { name: 'Valider le rappel' })
      .click()

    await expect(
      getDueSection(page).getByRole('heading', { name: 'Tout est vérifié pour aujourd’hui' }),
    ).toBeVisible()

    await page.reload()
    const upcoming = getUpcomingSection(page)
    await expect(upcoming).toBeVisible()
    await upcoming.getByRole('button', { name: /Plus tard \(> 7 j\)/ }).click()
    for (const name of [
      'Plante ZZ',
      'Anthurium cristal',
      'Maranta ‘Lemon Lime’',
      'Kalanchoé blanc',
      'Philodendron ‘Brasil’',
    ]) {
      await expect(upcoming.getByText(name)).toBeVisible()
    }
  })

  test('@tier4 @m1 parcours 2 : cycle complet de rempotage des achats jusqu’à la clôture et l’historique', async ({
    page,
  }) => {
    await gotoApp(page)
    await navigateToTab(page, 'pots')

    // Ajouter 2 articles à acheter + 1 disponible
    await page.getByRole('tab', { name: 'Inventaire' }).click()

    await page.getByRole('button', { name: 'Article', exact: true }).click()
    let m = page.getByRole('dialog', { name: 'Ajouter un article' })
    await m.getByRole('button', { name: 'Pot de culture' }).click()
    await m.getByLabel('Diamètre (cm)').fill('18')
    await m.getByRole('button', { name: 'À acheter' }).click()
    await m.getByLabel('Plante concernée (facultatif)').selectOption('starter-philodendron')
    await m.getByRole('button', { name: 'Enregistrer' }).click()

    await page.getByRole('button', { name: 'Article', exact: true }).click()
    m = page.getByRole('dialog', { name: 'Ajouter un article' })
    await m.getByRole('button', { name: 'Cache-pot' }).click()
    await m.getByLabel('Diamètre (cm)').fill('20')
    await m.getByRole('button', { name: 'À acheter' }).click()
    await m.getByLabel('Plante concernée (facultatif)').selectOption('starter-philodendron')
    await m.getByRole('button', { name: 'Enregistrer' }).click()

    await page.getByRole('button', { name: 'Article', exact: true }).click()
    m = page.getByRole('dialog', { name: 'Ajouter un article' })
    await m.getByRole('button', { name: 'Soucoupe' }).click()
    await m.getByLabel('Diamètre (cm)').fill('18')
    await m.getByRole('button', { name: 'Disponible' }).click()
    await m.getByRole('button', { name: 'Enregistrer' }).click()

    // Préparer le rempotage en liant les 3 articles
    await page.getByRole('tab', { name: /Rempotages/ }).click()
    await page.getByRole('button', { name: 'Nouveau rempotage' }).click()
    const repot = page.getByRole('dialog', { name: 'Préparer un rempotage' })
    await repot.getByLabel('Plante *').selectOption('starter-philodendron')
    await repot.getByLabel('Diamètre cible (cm)').fill('18')
    for (const cb of await repot.locator('input[type="checkbox"]').all()) {
      await cb.check()
    }
    await repot.getByRole('button', { name: 'Enregistrer' }).click()

    // Passer les courses en achetées dans Achats
    await page.getByRole('tab', { name: 'Achats (2)' }).click()
    await page.getByRole('button', { name: 'Acheté' }).first().click()
    await page.getByRole('button', { name: 'Acheté' }).first().click()
    await expect(page.getByRole('tab', { name: 'Achats (0)' })).toBeVisible()

    // Passer Prêt -> Marquer comme fait
    await page.getByRole('tab', { name: 'Rempotages (1)' }).click()
    await page.getByRole('button', { name: 'Prêt', exact: true }).click()
    await page.getByRole('button', { name: 'Marquer comme fait' }).click()
    const complete = page.getByRole('dialog', {
      name: 'Terminer le rempotage — Philodendron ‘Brasil’',
    })
    await expect(complete).toContainText('Pot de culture · Ø 18 cm')
    await expect(complete).toContainText('Cache-pot · Ø 20 cm')
    await expect(complete).toContainText('Soucoupe · Ø 18 cm')
    await complete.getByRole('button', { name: 'Confirmer « Fait »' }).click()
    await expect(complete).toBeHidden()

    // Vérifier les 3 articles dans Utilisés
    await page.getByRole('tab', { name: 'Inventaire' }).click()
    await page.getByRole('button', { name: 'Utilisés (3)' }).click()
    await expect(page.getByText('Utilisé', { exact: true })).toHaveCount(3)

    // Vérifier fiche Philodendron mise à jour
    await navigateToTab(page, 'plants')
    await page.getByRole('button', { name: 'Affichage liste détaillée' }).click()
    await page.getByRole('button', { name: /Philodendron ‘Brasil’/ }).click()
    const detail = page.getByRole('dialog', { name: 'Philodendron ‘Brasil’' })
    await expect(detail).toContainText('Ø 18 cm')
    await expect(detail.getByRole('heading', { name: 'Historique (1)' })).toBeVisible()
  })

  test('@tier4 @m1 parcours 3 : gestion complète de la collection, mode hors ligne et sauvegarde JSON', async ({
    page,
    context,
  }) => {
    await gotoApp(page)

    // Ajouter 2 plantes dans des pièces différentes
    await createPlant(page, {
      name: 'Monstera salon',
      botanicalName: 'Monstera deliciosa',
      location: 'Salon',
      potDiameterCm: 24,
      checkIntervalDays: 9,
    })
    await createPlant(page, {
      name: 'Aloe cuisine',
      botanicalName: 'Aloe vera',
      location: 'Cuisine',
      potDiameterCm: 12,
      checkIntervalDays: 14,
    })

    // Archiver Kalanchoé blanc
    await page.getByRole('button', { name: /Kalanchoé blanc/ }).click()
    await page
      .getByRole('dialog', { name: 'Kalanchoé blanc' })
      .getByRole('button', { name: 'Archiver' })
      .click()

    // Vérifier les filtres par pièce dans l'herbier
    const plantFilters = page.getByRole('group', { name: 'Filtrer les plantes' })
    await expect(plantFilters.getByRole('button', { name: /Salon/ })).toBeVisible()
    await expect(plantFilters.getByRole('button', { name: /Cuisine/ })).toBeVisible()

    // Passer hors ligne, ajouter un événement manuel, exporter la sauvegarde
    await context.setOffline(true)
    await expect(page.locator('header').getByText('Hors ligne')).toBeVisible()

    await expect(page.getByRole('tab', { name: /^Herbier \(6\)/ })).toBeVisible()
    await page.getByRole('button', { name: /Monstera salon/ }).click()
    const detail = page.getByRole('dialog', { name: 'Monstera salon' })
    await detail.getByRole('button', { name: 'Ajouter une date' }).click()
    await detail.getByLabel('Date').fill(getParisIsoDate(-1))
    await detail.getByLabel('Note').fill('Arrosage hors ligne')
    await detail.getByRole('button', { name: 'Ajouter à l’historique' }).click()
    await detail.getByRole('button', { name: 'Fermer' }).click()

    const settings = await openSettings(page)
    const downloadPromise = page.waitForEvent('download')
    await settings.getByRole('button', { name: 'Exporter toutes les données (.json)' }).click()
    const exported = JSON.parse(await readFile((await (await downloadPromise).path())!, 'utf-8')) as {
      plants: Array<{ name: string }>
      events: Array<{ note?: string }>
    }
    expect(exported.plants).toHaveLength(7) // 6 actives + 1 archivée
    expect(exported.events.some((e) => e.note === 'Arrosage hors ligne')).toBe(true)

    await context.setOffline(false)
    await gotoApp(page)
    await navigateToTab(page, 'plants')
    await expect(page.getByRole('tab', { name: 'Herbier (6)' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Archivées (1)' })).toBeVisible()
  })

  test('@tier4 @m2 parcours 4 : reprise d’une ancienne sauvegarde photo et enrichissement de l’herbier illustré', async ({
    page,
  }) => {
    await gotoApp(page)

    const settings = await openSettings(page)
    await uploadBackupPayload(
      settings,
      makeBackupFixture({
        plants: [
          makePlantFixture({
            id: 'legacy-1',
            name: 'Ancien Ficus photo',
            botanicalName: 'Ficus benjamina',
            photoId: 'old-photo',
          }),
        ],
        photos: [
          {
            id: 'old-photo',
            mimeType: 'image/png',
            dataUrl: VALID_1X1_PNG_DATA_URL,
            updatedAt: new Date().toISOString(),
          },
        ],
      }),
    )
    await settings.getByRole('button', { name: 'Remplacer et restaurer' }).click()
    await expect(settings).toBeHidden()

    // Retirer l'ancienne photo sur la plante importée
    await navigateToTab(page, 'plants')
    await page.getByRole('button', { name: /Ancien Ficus photo/ }).click()
    const detailDialog = page.getByRole('dialog', {
      name: 'Ancien Ficus photo',
      exact: true,
    })
    await detailDialog.getByRole('button', { name: 'Modifier la fiche' }).click()
    const editForm = page.getByRole('dialog', { name: 'Modifier — Ancien Ficus photo' })
    await editForm.getByRole('button', { name: 'Retirer l’ancienne photo' }).click()
    await editForm.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(editForm).toBeHidden()
    await detailDialog.getByRole('button', { name: 'Fermer' }).click()
    await expect(detailDialog).toBeHidden()

    // Créer 3 plantes avec illustrations d'espèces distinctes
    for (const item of [
      { name: 'Pothos suspendu', preset: /Pothos/i },
      { name: 'Ficus du salon', preset: /Ficus/i },
      { name: 'Orchidée fenêtre', preset: /Orchidée/i },
    ]) {
      const addForm = await openAddPlantForm(page)
      await addForm.getByLabel('Nom courant *').fill(item.name)
      await addForm.getByRole('button', { name: item.preset }).click()
      await addForm.getByRole('button', { name: 'Enregistrer' }).click()
      await expect(addForm).toBeHidden()
    }

    await gotoApp(page)
    await navigateToTab(page, 'plants')
    await expect(page.getByRole('tab', { name: 'Herbier (4)' })).toBeVisible()
    for (const name of [
      'Ancien Ficus photo',
      'Pothos suspendu',
      'Ficus du salon',
      'Orchidée fenêtre',
    ]) {
      const tile = page.getByRole('button', { name: new RegExp(name) })
      await expect(tile).toBeVisible()
      await expect(tile.locator('img')).toHaveCount(0)
      await expect(tile.locator('.botanical-tile-stage svg')).toBeVisible()
    }
  })

  test('@tier4 @m3 parcours 5 : parcours complet ergonomie mobile 360x844 → clavier → desktop 1280x800', async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE_360)
    await gotoApp(page)

    // 1. Formulaire ajout sur 360x844 : champs empilés et borne 365j valide
    const addForm = await openAddPlantForm(page)
    const intervalBox = await addForm.getByLabel('Rappel vérif. (jours)').boundingBox()
    const diameterBox = await addForm.getByLabel('Diamètre pot (cm)').boundingBox()
    expect(diameterBox!.y).toBeGreaterThan(intervalBox!.y + intervalBox!.height * 0.5)

    await addForm.getByLabel('Nom courant *').fill('Cactus minimaliste')
    await addForm.getByLabel('Rappel vérif. (jours)').fill('365')
    await addForm.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(addForm).toBeHidden()

    // 2. Navigation Fiche Plante A -> Fiche d’entretien -> lien compact SOS & Lumière
    await page.getByRole('button', { name: /Plante ZZ/ }).click()
    const detail = page.getByRole('dialog', { name: 'Plante ZZ' })
    await detail.getByRole('tab', { name: 'Fiche d’entretien' }).click()
    await detail.getByRole('button', { name: /Ouvrir SOS & Lumière/i }).click()
    await expect(detail).toBeHidden()
    await expect(page.getByRole('tab', { name: 'SOS & Lumière' })).toHaveAttribute(
      'aria-selected',
      'true',
    )

    // 3. Réglages -> À propos + focus trap clavier + restauration focus
    const settingsTrigger = page.getByRole('button', {
      name: 'Synchro, sauvegarde et aide iPhone',
    })
    await settingsTrigger.focus()
    await settingsTrigger.click()
    const settings = page.getByRole('dialog', { name: 'Synchro, sauvegarde & iPhone' })
    const aboutCard = settings.locator('section, .card').filter({ hasText: /À propos/i })
    await expect(aboutCard).toBeVisible()
    await expect(aboutCard).toContainText(/Dernier commit/i)
    await expect(
      settings.locator('button', { hasText: /Importer une sauvegarde/i }),
    ).toBeVisible()
    await page.keyboard.press('Tab')
    const focusedInside = await page.evaluate(() =>
      !!document.querySelector('[role="dialog"]')?.contains(document.activeElement),
    )
    expect(focusedInside).toBe(true)
    await page.keyboard.press('Escape')
    await expect(settings).toBeHidden()
    await expect(settingsTrigger).toBeFocused()

    // 4. Passage en desktop 1280x800 sans débordement
    await page.setViewportSize(DESKTOP_1280)
    await navigateToTab(page, 'today')
    await expect(
      page.getByRole('navigation', { name: 'Navigation principale (ordinateur)' }),
    ).toBeVisible()
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(overflow).toBeLessThanOrEqual(0)
  })
})
