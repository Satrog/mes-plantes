import { expect, test } from '@playwright/test'
import {
  createPlant,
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

const CORRUPTED_PNG_DATA_URL = 'data:image/png;base64,AAAA'

test.describe('F-Plants — Catalogue, filtres, fiches & illustrations', () => {
  test('@tier1 @m1 bascule entre Fiches, Récap tableau, Guide SOS et modes Herbier / Liste', async ({
    page,
  }) => {
    await gotoApp(page)
    await navigateToTab(page, 'plants')

    const modeTabs = page.getByRole('tablist', { name: 'Mode d’affichage' })
    await expect(modeTabs.getByRole('tab', { name: /^Fiches \(5\)/ })).toHaveAttribute(
      'aria-selected',
      'true',
    )

    // Herbier par défaut -> Liste détaillée
    await page.getByRole('button', { name: 'Affichage liste détaillée' }).click()
    await expect(page.getByRole('heading', { level: 3, name: 'Plante ZZ' })).toBeVisible()
    await page.getByRole('button', { name: 'Affichage grille botanique' }).click()
    await expect(page.getByRole('button', { name: /Plante ZZ/ })).toBeVisible()

    // Récap tableau
    await modeTabs.getByRole('tab', { name: 'Récap tableau' }).click()
    await expect(page.getByRole('button', { name: 'Copier le récap' })).toBeEnabled()
    await expect(page.getByRole('heading', { level: 3, name: 'Emplacement à définir' })).toBeVisible()

    // Guide SOS (V2 : diagnostic interactif + rythmes d’entretien + fiches détaillées repliables)
    await modeTabs.getByRole('tab', { name: 'Guide SOS' }).click()
    await expect(page.getByRole('heading', { name: 'Quel signe vois-tu ?' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Rythmes d’entretien' })).toBeVisible()
    await page.getByRole('button', { name: /Pour aller plus loin/i }).click()
    await expect(page.getByRole('heading', { name: 'Ta plante au quotidien' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Que se passe-t-il ? (SOS)' })).toBeVisible()
  })

  test('@tier1 @m1 filtre les plantes par Débutant, Pet-friendly, À réserve et À vérifier', async ({
    page,
  }) => {
    await gotoApp(page)
    await navigateToTab(page, 'plants')

    await page.getByRole('button', { name: 'Pet-friendly', exact: true }).click()
    await expect(page.getByRole('button', { name: /Maranta ‘Lemon Lime’/ })).toBeVisible()
    await expect(page.getByRole('button', { name: /Plante ZZ/ })).toBeHidden()

    await page.getByRole('button', { name: 'À réserve', exact: true }).click()
    await expect(page.getByRole('button', { name: /Anthurium cristal/ })).toBeVisible()
    await expect(page.getByRole('button', { name: /Maranta ‘Lemon Lime’/ })).toBeHidden()

    await page.getByRole('button', { name: 'Débutant', exact: true }).click()
    await expect(page.getByRole('button', { name: /Plante ZZ/ })).toBeVisible()
    await expect(page.getByRole('button', { name: /Kalanchoé blanc/ })).toBeVisible()
    await expect(page.getByRole('button', { name: /Philodendron ‘Brasil’/ })).toBeVisible()
    await expect(page.getByRole('button', { name: /Anthurium cristal/ })).toBeHidden()

    await page.getByRole('button', { name: 'À vérifier', exact: true }).click()
    await expect(page.getByRole('button', { name: /Plante ZZ/ })).toBeVisible()

    await page.getByRole('button', { name: /^Toutes \(5\)/ }).click()
    await expect(page.getByRole('button', { name: /Anthurium cristal/ })).toBeVisible()
  })

  test('@tier1 @m1 recherche une plante par nom et efface la recherche', async ({
    page,
  }) => {
    await gotoApp(page)
    await navigateToTab(page, 'plants')

    const search = page.getByRole('searchbox', { name: 'Rechercher une plante' })
    await search.fill('Maranta')
    await expect(page.getByRole('button', { name: /Maranta ‘Lemon Lime’/ })).toBeVisible()
    await expect(page.getByRole('button', { name: /Plante ZZ/ })).toBeHidden()

    await page.getByRole('button', { name: 'Effacer la recherche' }).click()
    await expect(search).toHaveValue('')
    await expect(page.getByRole('button', { name: /Plante ZZ/ })).toBeVisible()
  })

  test('@tier1 @m1 ajoute une nouvelle plante et la retrouve après rechargement', async ({
    page,
  }) => {
    await gotoApp(page)

    await createPlant(page, {
      name: 'Ficus lyrata',
      botanicalName: 'Ficus lyrata',
      location: 'Salon — baie vitrée',
      lightNeeds: 'Lumière vive sans soleil brûlant',
      wateringCriteria: '3 cm secs en surface',
      wateringMode: 'reservoir',
      checkIntervalDays: 10,
      potDiameterCm: 24,
      notes: 'Essuyer les feuilles chaque mois',
    })

    await expect(page.getByRole('status')).toContainText('Plante « Ficus lyrata » ajoutée.')
    await expect(page.getByRole('tab', { name: 'Fiches (6)' })).toBeVisible()
    await expect(page.getByRole('button', { name: /Ficus lyrata/ })).toBeVisible()

    await page.reload()
    await navigateToTab(page, 'plants')
    await expect(page.getByRole('tab', { name: 'Fiches (6)' })).toBeVisible()
    await expect(page.getByRole('button', { name: /Ficus lyrata/ })).toBeVisible()
  })

  test('@tier1 @m1 modifie, archive puis restaure une plante', async ({ page }) => {
    await gotoApp(page)
    await navigateToTab(page, 'plants')

    await page.getByRole('button', { name: /Plante ZZ/ }).click()
    const detail = page.getByRole('dialog', { name: 'Plante ZZ' })
    await detail.getByRole('button', { name: 'Modifier la fiche' }).click()

    const form = page.getByRole('dialog', { name: 'Modifier — Plante ZZ' })
    await form.getByLabel('Pièce ou emplacement').fill('Entrée lumineuse')
    await form.getByLabel('Diamètre pot (cm)').fill('19')
    await form.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(form).toBeHidden()
    await expect(page.getByRole('status')).toContainText('Fiche « Plante ZZ » mise à jour.')

    // Archiver depuis la fiche détail toujours ouverte
    await expect(detail).toContainText('Entrée lumineuse')
    await detail.getByRole('button', { name: 'Archiver' }).click()
    await expect(page.getByRole('status')).toContainText('« Plante ZZ » archivée.')
    await expect(page.getByRole('tab', { name: 'Fiches (4)' })).toBeVisible()

    // Filtrer Archivées et restaurer
    await page.getByRole('button', { name: 'Archivées (1)' }).click()
    await page.getByRole('button', { name: /Plante ZZ/ }).click()
    await page.getByRole('dialog', { name: 'Plante ZZ' }).getByRole('button', { name: 'Restaurer' }).click()
    await expect(page.getByRole('status')).toContainText('« Plante ZZ » restaurée.')
    await expect(page.getByRole('tab', { name: 'Fiches (5)' })).toBeVisible()
  })

  test('@tier1 @m2 propose le sélecteur d’illustrations botaniques sans ajout de photo et sauvegarde le choix', async ({
    page,
  }) => {
    await gotoApp(page)
    const dialog = await openAddPlantForm(page)

    // Plus de CTA d'ajout de photo
    await expect(dialog.getByText('Ajouter une photo')).toHaveCount(0)
    await expect(dialog.locator('input[type="file"]')).toHaveCount(0)

    // Sélecteur visuel d'espèces (SPECIES_PRESETS) avec choix représentatifs
    await dialog.getByLabel('Nom courant *').fill('Ma plante surprise')
    const orchidOption = dialog.getByRole('button', { name: /Orchidée/i })
    await expect(orchidOption).toBeVisible()
    await orchidOption.click()
    await dialog.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(dialog).toBeHidden()

    await page.reload()
    await navigateToTab(page, 'plants')
    await page.getByRole('button', { name: /Ma plante surprise/ }).click()
    const detail = page.getByRole('dialog', { name: 'Ma plante surprise' })
    await expect(detail.locator('img')).toHaveCount(0)
    await expect(detail.locator('.plant-detail-stage svg')).toBeVisible()
    await detail.getByRole('tab', { name: 'Fiche d’entretien' }).click()
    await expect(detail).toContainText('En 10 secondes')
    await detail.getByRole('button', { name: /Voir les détails/i }).click()
    await expect(detail).toContainText(/Orchidacées/i)
  })

  test('@tier1 @m2 associe automatiquement le guide et l’illustration d’une espèce étendue par mots-clés', async ({
    page,
  }) => {
    await gotoApp(page)

    await createPlant(page, {
      name: 'Monstera du salon',
      botanicalName: 'Monstera deliciosa',
      location: 'Salon',
    })

    await page.getByRole('button', { name: /Monstera du salon/ }).click()
    const detail = page.getByRole('dialog', { name: 'Monstera du salon' })
    await expect(detail.locator('img')).toHaveCount(0)
    await expect(detail.locator('.plant-detail-stage svg')).toBeVisible()
    await detail.getByRole('tab', { name: 'Fiche d’entretien' }).click()
    await expect(detail).toContainText('Monstera deliciosa')
    await detail.getByRole('button', { name: /Voir les détails/i }).click()
    await expect(detail).toContainText('Aracées')
  })

  test('@tier2 @m1 affiche un état vide lorsque recherche et filtres ne retournent aucune plante', async ({
    page,
  }) => {
    await gotoApp(page)
    await navigateToTab(page, 'plants')

    await page.getByRole('searchbox', { name: 'Rechercher une plante' }).fill('InexistanteXYZ')
    await expect(
      page.getByRole('heading', { name: 'Aucune plante trouvée' }),
    ).toBeVisible()
    await expect(
      page.getByText('Essayez un autre filtre ou effacez la recherche.'),
    ).toBeVisible()
  })

  test('@tier2 @m1 rejette les saisies invalides à la création (nom vide, intervalle 0, diamètre 0 ou > 200)', async ({
    page,
  }) => {
    await gotoApp(page)
    const dialog = await openAddPlantForm(page)

    // Nom vide
    await dialog.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(dialog).toContainText('Indiquez au moins le nom courant de la plante.')

    // Intervalle 0
    await dialog.getByLabel('Nom courant *').fill('Test plante')
    await dialog.getByLabel('Rappel vérif. (jours)').fill('0')
    await dialog.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(dialog).toContainText('L’intervalle de vérification doit être un entier compris entre 1 et 365 jours.')

    // Diamètre 0 puis 201
    await dialog.getByLabel('Rappel vérif. (jours)').fill('7')
    await dialog.getByLabel('Diamètre pot (cm)').fill('0')
    await dialog.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(dialog).toContainText('Le diamètre du pot doit être compris entre 1 et 200 cm.')

    await dialog.getByLabel('Diamètre pot (cm)').fill('201')
    await dialog.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(dialog).toContainText('Le diamètre du pot doit être compris entre 1 et 200 cm.')
  })

  test('@tier2 @m2 gère une ancienne photo importée (« Retirer l’ancienne photo ») et bascule sur le SVG si l’image échoue', async ({
    page,
  }) => {
    await gotoApp(page)
    const settings = await openSettings(page)

    const legacyBackup = makeBackupFixture({
      plants: [
        makePlantFixture({
          id: 'legacy-valid-photo',
          name: 'Pothos hérité',
          botanicalName: 'Epipremnum aureum',
          photoId: 'photo-valid',
        }),
        makePlantFixture({
          id: 'legacy-broken-photo',
          name: 'Calathea corrompu',
          botanicalName: 'Calathea orbifolia',
          photoId: 'photo-broken',
        }),
      ],
      photos: [
        {
          id: 'photo-valid',
          mimeType: 'image/png',
          dataUrl: VALID_1X1_PNG_DATA_URL,
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'photo-broken',
          mimeType: 'image/png',
          dataUrl: CORRUPTED_PNG_DATA_URL,
          updatedAt: new Date().toISOString(),
        },
      ],
    })

    await uploadBackupPayload(settings, legacyBackup)
    await settings.getByRole('button', { name: 'Remplacer et restaurer' }).click()
    await expect(settings).toBeHidden()

    await navigateToTab(page, 'plants')

    // L'image corrompue déclenche onError et bascule sur le SVG botanique sans <img> cassée
    const brokenTile = page.getByRole('button', { name: /Calathea corrompu/ })
    await expect(brokenTile).toBeVisible()
    await expect(brokenTile.locator('img')).toHaveCount(0)
    await expect(brokenTile.locator('.botanical-tile-stage svg')).toBeVisible()

    // En vue Liste également, PlantAvatar bascule vers le SVG sans <img> cassée
    await page.getByRole('button', { name: 'Affichage liste détaillée' }).click()
    const brokenListTrigger = page.getByRole('button', { name: /Calathea corrompu/ })
    await expect(brokenListTrigger.locator('img')).toHaveCount(0)
    await expect(brokenListTrigger.locator('.plant-avatar svg')).toBeVisible()
    await page.getByRole('button', { name: 'Affichage grille botanique' }).click()

    // La photo valide héritée permet de la retirer proprement sans promouvoir d'upload
    await page.getByRole('button', { name: /Pothos hérité/ }).click()
    const detail = page.getByRole('dialog', { name: 'Pothos hérité' })
    await detail.getByRole('button', { name: 'Modifier la fiche' }).click()
    const form = page.getByRole('dialog', { name: 'Modifier — Pothos hérité' })
    await expect(form.getByText('Ajouter une photo')).toHaveCount(0)
    await expect(form.getByText('Changer la photo')).toHaveCount(0)

    const removeLegacyBtn = form.getByRole('button', { name: 'Retirer l’ancienne photo' })
    await expect(removeLegacyBtn).toBeVisible()
    await removeLegacyBtn.click()
    await form.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(form).toBeHidden()

    const pothosTile = page.getByRole('button', { name: /Pothos hérité/ })
    await expect(pothosTile.locator('img')).toHaveCount(0)
    await expect(pothosTile.locator('.botanical-tile-stage svg')).toBeVisible()
  })

  test('@tier2 @m3 aligne les bornes de formulaire Plante avec firestore.rules (1..365 j et maxLength)', async ({
    page,
  }) => {
    await gotoApp(page)
    const dialog = await openAddPlantForm(page)

    await expect(dialog.getByLabel('Nom courant *')).toHaveAttribute('maxlength', '120')
    await expect(dialog.getByLabel('Nom botanique')).toHaveAttribute('maxlength', '120')
    await expect(dialog.getByLabel('Pièce ou emplacement')).toHaveAttribute('maxlength', '120')
    await expect(dialog.getByLabel('Besoins en lumière')).toHaveAttribute('maxlength', '120')
    await expect(dialog.getByLabel('Critère d’arrosage')).toHaveAttribute('maxlength', '240')
    await expect(dialog.getByLabel('Notes d’entretien')).toHaveAttribute('maxlength', '2000')
    await expect(dialog.getByLabel('Rappel vérif. (jours)')).toHaveAttribute('max', '365')

    await dialog.getByLabel('Nom courant *').fill('Cactus annuel')
    await dialog.getByLabel('Rappel vérif. (jours)').fill('366')
    await dialog.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(dialog).toContainText('365')

    await dialog.getByLabel('Rappel vérif. (jours)').fill('365')
    await dialog.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(dialog).toBeHidden()
  })

  test('@tier2 @m3 utilise des boutons natifs dans Récap tableau et ouvre la fiche au clavier', async ({
    page,
  }) => {
    await gotoApp(page)
    await navigateToTab(page, 'plants')
    await page.getByRole('tab', { name: 'Récap tableau' }).click()

    const rowBtn = page.getByRole('button', { name: /Plante ZZ/ })
    await expect(rowBtn).toBeVisible()
    const tagName = await rowBtn.evaluate((el) => el.tagName.toLowerCase())
    expect(tagName).toBe('button')

    await rowBtn.focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('dialog', { name: 'Plante ZZ' })).toBeVisible()
  })

  test('@tier2 @m1 désactive « Copier le récap » lorsqu’aucune plante active n’est présente', async ({
    page,
  }) => {
    await gotoApp(page)
    const settings = await openSettings(page)
    await uploadBackupPayload(settings, makeBackupFixture({ plants: [] }))
    await settings.getByRole('button', { name: 'Remplacer et restaurer' }).click()
    await expect(settings).toBeHidden()

    await navigateToTab(page, 'plants')
    await page.getByRole('tab', { name: 'Récap tableau' }).click()
    await expect(page.getByRole('button', { name: 'Copier le récap' })).toBeDisabled()
  })
})
