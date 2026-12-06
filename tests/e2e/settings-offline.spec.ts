import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import {
  createPlant,
  getParisIsoDate,
  gotoApp,
  makeBackupFixture,
  makePlantFixture,
  navigateToTab,
  openSettings,
  uploadBackupPayload,
} from './helpers/app'

test.describe('F-Settings-Offline — Sauvegarde JSON, À propos & hors ligne', () => {
  test('@tier1 @m1 affiche les sections Réglages, le statut local et les compteurs exacts', async ({
    page,
  }) => {
    await gotoApp(page)
    const dialog = await openSettings(page)

    await expect(dialog.getByText('Local uniquement')).toBeVisible()
    await expect(dialog.getByText('Prêt hors ligne')).toBeVisible()
    await expect(
      dialog.getByText(
        'Copie locale hors ligne sur cet appareil (5 plantes, 0 événement, 0 photo, 0 article, 0 rempotage).',
      ),
    ).toBeVisible()
    await expect(
      dialog.getByText('Installer « Mes plantes » sur iPhone'),
    ).toBeVisible()
  })

  test('@tier1 @m1 exporte une sauvegarde JSON complète et valide', async ({ page }) => {
    await gotoApp(page)
    const dialog = await openSettings(page)

    const downloadPromise = page.waitForEvent('download')
    await dialog.getByRole('button', { name: 'Exporter toutes les données (.json)' }).click()
    const download = await downloadPromise

    const today = getParisIsoDate(0)
    expect(download.suggestedFilename()).toBe(`mes-plantes-sauvegarde-${today}.json`)

    const filePath = await download.path()
    expect(filePath).toBeTruthy()
    const raw = await readFile(filePath!, 'utf-8')
    const payload = JSON.parse(raw) as {
      app: string
      schemaVersion: number
      plants: Array<{ id: string }>
      events: unknown[]
      potItems: unknown[]
      repottings: unknown[]
      photos: unknown[]
    }

    expect(payload.app).toBe('mes-plantes')
    expect(payload.schemaVersion).toBe(1)
    expect(payload.plants).toHaveLength(5)
    expect(Array.isArray(payload.events)).toBe(true)
    expect(Array.isArray(payload.potItems)).toBe(true)
    expect(Array.isArray(payload.repottings)).toBe(true)
    expect(Array.isArray(payload.photos)).toBe(true)
    await expect(page.getByRole('status')).toContainText('Sauvegarde exportée')
  })

  test('@tier1 @m1 prévisualise une sauvegarde valide, permet Annuler puis Remplacer et restaurer avec persistance', async ({
    page,
  }) => {
    await gotoApp(page)
    const dialog = await openSettings(page)

    const payload = makeBackupFixture({
      plants: [
        makePlantFixture({
          id: 'restored-1',
          name: 'Ficus elastica importé',
          botanicalName: 'Ficus elastica',
          location: 'Bureau',
        }),
        makePlantFixture({
          id: 'restored-2',
          name: 'Pothos doré importé',
          botanicalName: 'Epipremnum aureum',
          location: 'Cuisine',
        }),
      ],
    })

    await uploadBackupPayload(dialog, payload)
    await expect(dialog.getByText('Confirmer la restauration ?')).toBeVisible()
    await expect(dialog).toContainText('2 plantes')

    // Annuler ne remplace pas les 5 plantes de départ
    await dialog.getByRole('button', { name: 'Annuler', exact: true }).click()
    await expect(dialog.getByText('Confirmer la restauration ?')).toBeHidden()
    await dialog.getByRole('button', { name: 'Fermer' }).click()
    await navigateToTab(page, 'plants')
    await expect(page.getByRole('tab', { name: 'Herbier (5)' })).toBeVisible()

    // Réimporter et confirmer
    const dialog2 = await openSettings(page)
    await uploadBackupPayload(dialog2, payload)
    await dialog2.getByRole('button', { name: 'Remplacer et restaurer' }).click()
    await expect(dialog2).toBeHidden()
    await expect(page.getByRole('status')).toContainText('Sauvegarde restaurée avec succès.')

    await page.reload()
    await navigateToTab(page, 'plants')
    await expect(page.getByRole('tab', { name: 'Herbier (2)' })).toBeVisible()
    await expect(page.getByRole('button', { name: /Ficus elastica importé/ })).toBeVisible()
    await expect(page.getByRole('button', { name: /Pothos doré importé/ })).toBeVisible()
  })

  test('@tier1 @m1 affiche Hors ligne, désactive la synchro cloud et enregistre en IndexedDB hors ligne', async ({
    page,
    context,
  }) => {
    await gotoApp(page)
    await page.evaluate(async () => {
      if (!('serviceWorker' in navigator)) return
      await navigator.serviceWorker.ready
      if (!navigator.serviceWorker.controller) {
        await new Promise<void>((resolve) => {
          navigator.serviceWorker.addEventListener(
            'controllerchange',
            () => resolve(),
            { once: true },
          )
        })
      }
    })

    await context.setOffline(true)
    await expect(page.getByText('Hors ligne', { exact: true })).toBeVisible()

    const dialog = await openSettings(page)
    await expect(dialog.getByRole('button', { name: 'Continuer avec Google' })).toBeDisabled()
    await dialog.getByRole('button', { name: 'Fermer' }).click()

    await createPlant(page, {
      name: 'Plante créée hors ligne',
      location: 'Chambre',
    })
    await expect(page.getByRole('button', { name: /Plante créée hors ligne/ })).toBeVisible()

    await context.setOffline(false)
    await page.reload()
    await navigateToTab(page, 'plants')
    await expect(page.getByRole('button', { name: /Plante créée hors ligne/ })).toBeVisible()
  })

  test('@tier1 @m3 déplace les métadonnées de commit et MàJ vers Réglages → À propos', async ({
    page,
  }) => {
    await gotoApp(page)

    // Plus de MàJ dans le sous-titre ni de footer commit sur l'écran principal
    await expect(page.locator('header')).not.toContainText('MàJ')
    await expect(page.locator('footer.commit-footer')).toHaveCount(0)

    const dialog = await openSettings(page)
    const aboutCard = dialog.locator('section, .card').filter({ hasText: /À propos/i })
    await expect(aboutCard).toBeVisible()
    await expect(aboutCard).toContainText(/Dernier commit/i)
  })

  test('@tier1 @m3 utilise un bouton natif accessible pour Importer une sauvegarde (.json)', async ({
    page,
  }) => {
    await gotoApp(page)
    const dialog = await openSettings(page)

    const importBtn = dialog.locator('button', { hasText: /Importer une sauvegarde/i })
    await expect(importBtn).toBeVisible()
    const tagName = await importBtn.evaluate((el) => el.tagName.toLowerCase())
    expect(tagName).toBe('button')
  })

  test('@tier2 @m1 rejette JSON malformé, application étrangère et schemaVersion non supportée', async ({
    page,
  }) => {
    await gotoApp(page)
    const dialog = await openSettings(page)

    await uploadBackupPayload(dialog, '{invalid json', 'corrupt.json')
    await expect(dialog).toContainText('Le fichier n’est pas un JSON valide.')

    await uploadBackupPayload(dialog, { app: 'autre-app', schemaVersion: 1 })
    await expect(dialog).toContainText(
      'Ce fichier ne semble pas être une sauvegarde « Mes plantes ».',
    )

    await uploadBackupPayload(
      dialog,
      makeBackupFixture({ schemaVersion: 99 }),
    )
    await expect(dialog).toContainText('Version de sauvegarde non prise en charge (99).')
  })

  test('@tier2 @m1 bloque toute tentative d’import de photo SVG (mimeType ou dataUrl)', async ({
    page,
  }) => {
    await gotoApp(page)
    const dialog = await openSettings(page)

    await uploadBackupPayload(
      dialog,
      makeBackupFixture({
        photos: [
          {
            id: 'svg-mime',
            mimeType: 'image/svg+xml',
            dataUrl: 'data:image/png;base64,iVBORw0KGgo=',
            updatedAt: new Date().toISOString(),
          },
        ],
      }),
    )
    await expect(dialog).toContainText('SVG interdit')

    await uploadBackupPayload(
      dialog,
      makeBackupFixture({
        photos: [
          {
            id: 'svg-data',
            mimeType: 'image/png',
            dataUrl: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=',
            updatedAt: new Date().toISOString(),
          },
        ],
      }),
    )
    await expect(dialog).toContainText('SVG interdit')
  })

  test('@tier2 @m1 rejette les sauvegardes dépassant les bornes (photo > 840k, nom > 120, fréquence 400, quantité 1000, > 50 liens)', async ({
    page,
  }) => {
    await gotoApp(page)
    const dialog = await openSettings(page)

    // Photo trop volumineuse
    await uploadBackupPayload(
      dialog,
      makeBackupFixture({
        photos: [
          {
            id: 'huge-photo',
            mimeType: 'image/png',
            dataUrl: `data:image/png;base64,${'A'.repeat(840_005)}`,
            updatedAt: new Date().toISOString(),
          },
        ],
      }),
    )
    await expect(dialog).toContainText('trop volumineuse dans la sauvegarde')

    // Nom > 120 caractères
    await uploadBackupPayload(
      dialog,
      makeBackupFixture({
        plants: [
          makePlantFixture({
            id: 'long-name',
            name: 'X'.repeat(121),
          }),
        ],
      }),
    )
    await expect(dialog).toContainText('doit contenir entre 1 et 120 caractères')

    // Fréquence 400 (> 365)
    await uploadBackupPayload(
      dialog,
      makeBackupFixture({
        plants: [
          makePlantFixture({
            id: 'bad-interval',
            name: 'Plante test',
            checkIntervalDays: 400,
          }),
        ],
      }),
    )
    await expect(dialog).toContainText('Fréquence invalide')

    // Quantité 1000 (> 999)
    await uploadBackupPayload(
      dialog,
      makeBackupFixture({
        potItems: [
          {
            id: 'bad-qty',
            category: 'grow_pot',
            diameterCm: 14,
            quantity: 1000,
            status: 'available',
            plantId: null,
            notes: '',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ],
      }),
    )
    await expect(dialog).toContainText('Quantité invalide')

    // Plus de 50 linkedItemIds
    await uploadBackupPayload(
      dialog,
      makeBackupFixture({
        repottings: [
          {
            id: 'too-many-links',
            plantId: 'imported-monstera',
            currentPotInfo: '14 cm',
            targetDiameterCm: 16,
            neededItemsNote: '',
            linkedItemIds: Array.from({ length: 51 }, (_, i) => `item-${i}`),
            plannedDate: null,
            completedDate: null,
            status: 'to_prepare',
            notes: '',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ],
      }),
    )
    await expect(dialog).toContainText('Liste d’articles liés invalide')
  })

  test('@tier2 @m1 effectue un aller-retour export puis réimport après modifications', async ({
    page,
  }) => {
    await gotoApp(page)
    await createPlant(page, {
      name: 'Pilea aller-retour',
      botanicalName: 'Pilea peperomioides',
      location: 'Cuisine',
    })

    const dialog = await openSettings(page)
    const downloadPromise = page.waitForEvent('download')
    await dialog.getByRole('button', { name: 'Exporter toutes les données (.json)' }).click()
    const download = await downloadPromise
    const exportedJson = await readFile((await download.path())!, 'utf-8')

    // Remplacer par une sauvegarde vide puis restaurer l'export
    await uploadBackupPayload(dialog, makeBackupFixture({ plants: [] }))
    await dialog.getByRole('button', { name: 'Remplacer et restaurer' }).click()
    await expect(dialog).toBeHidden()

    const dialog2 = await openSettings(page)
    await uploadBackupPayload(dialog2, JSON.parse(exportedJson))
    await dialog2.getByRole('button', { name: 'Remplacer et restaurer' }).click()
    await expect(dialog2).toBeHidden()

    await navigateToTab(page, 'plants')
    await expect(page.getByRole('tab', { name: 'Herbier (6)' })).toBeVisible()
    await expect(page.getByRole('button', { name: /Pilea aller-retour/ })).toBeVisible()
  })

  test('@tier2 @m1 rétablit les indicateurs en ligne dès le retour réseau', async ({
    page,
    context,
  }) => {
    await gotoApp(page)

    await context.setOffline(true)
    await expect(page.locator('header').getByText('Hors ligne')).toBeVisible()

    await context.setOffline(false)
    await expect(page.locator('header').getByText('Hors ligne')).toBeHidden()

    const dialog = await openSettings(page)
    await expect(dialog.getByText('Prêt hors ligne')).toBeVisible()
    await expect(dialog.getByRole('button', { name: 'Continuer avec Google' })).toBeEnabled()
  })
})
