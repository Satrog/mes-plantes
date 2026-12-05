import { expect, test } from '@playwright/test'
import { getParisIsoDate, gotoApp, navigateToTab } from './helpers/app'

test.describe('F-Pots — Inventaire, achats & rempotages', () => {
  test('@tier1 @m1 ajoute des articles à acheter et disponibles et met à jour le compteur Achats', async ({
    page,
  }) => {
    await gotoApp(page)
    await navigateToTab(page, 'pots')

    const subTabs = page.getByRole('tablist', { name: 'Sections pots' })
    await expect(subTabs.getByRole('tab', { name: 'Rempotages (0)' })).toBeVisible()
    await expect(subTabs.getByRole('tab', { name: 'Achats (0)' })).toBeVisible()

    await subTabs.getByRole('tab', { name: 'Inventaire' }).click()
    await page.getByRole('button', { name: 'Article', exact: true }).click()

    const itemModal = page.getByRole('dialog', { name: 'Ajouter un article' })
    await itemModal.getByRole('button', { name: 'Pot de culture' }).click()
    await itemModal.getByLabel('Diamètre (cm)').fill('16')
    await itemModal.getByLabel('Quantité').fill('2')
    await itemModal.getByRole('button', { name: 'À acheter' }).click()
    await itemModal.getByLabel('Plante concernée (facultatif)').selectOption('starter-zz')
    await itemModal.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(itemModal).toBeHidden()

    await expect(subTabs.getByRole('tab', { name: 'Achats (2)' })).toBeVisible()
    await expect(
      page.getByRole('button', { name: /2 articles dans Achats/i }),
    ).toBeVisible()
    await expect(
      page.getByRole('heading', { level: 3, name: 'Pot de culture · Ø 16 cm' }),
    ).toHaveCount(0)

    // Deuxième article disponible
    await page.getByRole('button', { name: 'Article', exact: true }).click()
    const itemModal2 = page.getByRole('dialog', { name: 'Ajouter un article' })
    await itemModal2.getByRole('button', { name: 'Soucoupe' }).click()
    await itemModal2.getByLabel('Diamètre (cm)').fill('16')
    await itemModal2.getByRole('button', { name: 'Disponible' }).click()
    await itemModal2.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(itemModal2).toBeHidden()

    await expect(
      page.getByRole('heading', { level: 3, name: 'Soucoupe · Ø 16 cm' }),
    ).toBeVisible()
  })

  test('@tier1 @m1 regroupe les achats par catégorie et diamètre puis passe en disponible via Acheté', async ({
    page,
  }) => {
    await gotoApp(page)
    await navigateToTab(page, 'pots')

    const subTabs = page.getByRole('tablist', { name: 'Sections pots' })
    await subTabs.getByRole('tab', { name: 'Achats (0)' }).click()

    // Ajouter 2 lignes Cache-pot Ø 18 cm pour plantes différentes
    for (const plantId of ['starter-zz', 'starter-maranta']) {
      await page.getByRole('button', { name: 'Ajouter' }).click()
      const modal = page.getByRole('dialog', { name: 'Ajouter un article' })
      await modal.getByRole('button', { name: 'Cache-pot' }).click()
      await modal.getByLabel('Diamètre (cm)').fill('18')
      await modal.getByLabel('Quantité').fill('1')
      await modal.getByLabel('Plante concernée (facultatif)').selectOption(plantId)
      await modal.getByRole('button', { name: 'Enregistrer' }).click()
      await expect(modal).toBeHidden()
    }

    await expect(subTabs.getByRole('tab', { name: 'Achats (2)' })).toBeVisible()
    await expect(page.getByText('2 × Ø 18 cm')).toBeVisible()
    await expect(page.getByText(/Pour : .*Maranta.*Plante ZZ|Pour : .*Plante ZZ.*Maranta/)).toBeVisible()

    await page.getByRole('button', { name: 'Acheté' }).click()
    await expect(subTabs.getByRole('tab', { name: 'Achats (0)' })).toBeVisible()
    await expect(page.getByText('Liste d’achats vide')).toBeVisible()
  })

  test('@tier1 @m1 filtre l’inventaire par catégorie et passe un article en disponible', async ({
    page,
  }) => {
    await gotoApp(page)
    await navigateToTab(page, 'pots')
    await page.getByRole('tab', { name: 'Inventaire' }).click()

    await page.getByRole('button', { name: 'Article', exact: true }).click()
    const m1 = page.getByRole('dialog', { name: 'Ajouter un article' })
    await m1.getByRole('button', { name: 'Pot de culture' }).click()
    await m1.getByLabel('Diamètre (cm)').fill('14')
    await m1.getByRole('button', { name: 'Disponible' }).click()
    await m1.getByRole('button', { name: 'Enregistrer' }).click()

    await page.getByRole('button', { name: 'Article', exact: true }).click()
    const m2 = page.getByRole('dialog', { name: 'Ajouter un article' })
    await m2.getByRole('button', { name: 'Soucoupe' }).click()
    await m2.getByLabel('Diamètre (cm)').fill('14')
    await m2.getByRole('button', { name: 'Disponible' }).click()
    await m2.getByRole('button', { name: 'Enregistrer' }).click()

    await page.getByRole('button', { name: 'Article', exact: true }).click()
    const m3 = page.getByRole('dialog', { name: 'Ajouter un article' })
    await m3.getByRole('button', { name: 'Cache-pot' }).click()
    await m3.getByLabel('Diamètre (cm)').fill('14')
    await m3.getByRole('button', { name: 'À acheter' }).click()
    await m3.getByRole('button', { name: 'Enregistrer' }).click()

    await page.getByRole('button', { name: 'Soucoupes' }).click()
    await expect(
      page.getByRole('heading', { level: 3, name: 'Soucoupe · Ø 14 cm' }),
    ).toBeVisible()
    await expect(
      page.getByRole('heading', { level: 3, name: 'Pot de culture · Ø 14 cm' }),
    ).toBeHidden()

    await page.getByRole('button', { name: 'Tous' }).click()
    await page.getByRole('button', { name: /1 article dans Achats/i }).click()
    await page.getByRole('button', { name: 'Acheté' }).click()
    await expect(page.getByRole('status')).toContainText('Article passé en disponible.')
  })

  test('@tier1 @m1 crée, change de statut et modifie un plan de rempotage', async ({
    page,
  }) => {
    await gotoApp(page)
    await navigateToTab(page, 'pots')

    await page.getByRole('button', { name: 'Nouveau rempotage' }).click()
    const modal = page.getByRole('dialog', { name: 'Préparer un rempotage' })
    await modal.getByLabel('Plante *').selectOption('starter-maranta')
    await modal.getByLabel('Diamètre cible (cm)').fill('17')
    await modal.getByLabel('Articles nécessaires').fill('Pot 17 cm + perlite')
    await modal.getByLabel('Date prévue').fill(getParisIsoDate(7))
    await modal.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(modal).toBeHidden()

    await expect(
      page.getByRole('tablist', { name: 'Sections pots' }).getByRole('tab', {
        name: 'Rempotages (1)',
      }),
    ).toBeVisible()
    await expect(
      page.getByRole('heading', { level: 3, name: 'Maranta ‘Lemon Lime’' }),
    ).toBeVisible()

    // Passer en Prêt
    await page.getByRole('button', { name: 'Prêt', exact: true }).click()
    await expect(
      page.locator('article .meta-row').getByText('Prêt', { exact: true }),
    ).toBeVisible()

    // Modifier
    await page.getByRole('button', { name: 'Modifier ce rempotage' }).click()
    const editModal = page.getByRole('dialog', { name: 'Modifier le rempotage' })
    await editModal.getByLabel('Notes').fill('Ajouter bille d’argile au fond')
    await editModal.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(editModal).toBeHidden()
    await expect(page.getByText('Ajouter bille d’argile au fond')).toBeVisible()
  })

  test('@tier1 @m1 termine un rempotage en ne consommant que les articles disponibles cochés', async ({
    page,
  }) => {
    await gotoApp(page)
    await navigateToTab(page, 'pots')

    // 1. Pot disponible (sera coché)
    await page.getByRole('tab', { name: 'Inventaire' }).click()
    await page.getByRole('button', { name: 'Article', exact: true }).click()
    const potDlg = page.getByRole('dialog', { name: 'Ajouter un article' })
    await potDlg.getByRole('button', { name: 'Pot de culture' }).click()
    await potDlg.getByLabel('Diamètre (cm)').fill('18')
    await potDlg.getByRole('button', { name: 'Disponible' }).click()
    await potDlg.getByLabel('Plante concernée (facultatif)').selectOption('starter-zz')
    await potDlg.getByRole('button', { name: 'Enregistrer' }).click()

    // 2. Soucoupe disponible réservée pour la même plante mais NON cochée
    await page.getByRole('button', { name: 'Article', exact: true }).click()
    const saucerDlg = page.getByRole('dialog', { name: 'Ajouter un article' })
    await saucerDlg.getByRole('button', { name: 'Soucoupe' }).click()
    await saucerDlg.getByLabel('Diamètre (cm)').fill('18')
    await saucerDlg.getByRole('button', { name: 'Disponible' }).click()
    await saucerDlg.getByLabel('Plante concernée (facultatif)').selectOption('starter-zz')
    await saucerDlg.getByRole('button', { name: 'Enregistrer' }).click()

    // 3. Cache-pot À acheter (coché mais non disponible -> ne doit pas être consommé)
    await page.getByRole('button', { name: 'Article', exact: true }).click()
    const cacheDlg = page.getByRole('dialog', { name: 'Ajouter un article' })
    await cacheDlg.getByRole('button', { name: 'Cache-pot' }).click()
    await cacheDlg.getByLabel('Diamètre (cm)').fill('20')
    await cacheDlg.getByRole('button', { name: 'À acheter' }).click()
    await cacheDlg.getByRole('button', { name: 'Enregistrer' }).click()

    // Créer le rempotage et lier Pot de culture (Disponible) + Cache-pot (À acheter)
    await page.getByRole('tab', { name: /Rempotages/ }).click()
    await page.getByRole('button', { name: 'Nouveau rempotage' }).click()
    const repotDlg = page.getByRole('dialog', { name: 'Préparer un rempotage' })
    await repotDlg.getByLabel('Plante *').selectOption('starter-zz')
    await repotDlg.getByLabel('Diamètre cible (cm)').fill('18')
    await repotDlg
      .locator('label.checkbox-row', { hasText: 'Pot de culture · Ø 18 cm (Disponible' })
      .locator('input[type="checkbox"]')
      .check()
    await repotDlg
      .locator('label.checkbox-row', { hasText: 'Cache-pot · Ø 20 cm (À acheter' })
      .locator('input[type="checkbox"]')
      .check()
    await repotDlg.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(repotDlg).toBeHidden()

    // Terminer le rempotage
    await page.getByRole('button', { name: 'Marquer comme fait' }).click()
    const completeDlg = page.getByRole('dialog', {
      name: 'Terminer le rempotage — Plante ZZ',
    })
    await expect(completeDlg).toContainText('Pot de culture · Ø 18 cm')
    await expect(completeDlg).not.toContainText('Soucoupe · Ø 18 cm')
    await expect(completeDlg).not.toContainText('Cache-pot · Ø 20 cm')
    await completeDlg.getByRole('button', { name: 'Confirmer « Fait »' }).click()
    await expect(completeDlg).toBeHidden()

    await expect(page.getByRole('status')).toContainText(
      'Rempotage de Plante ZZ enregistré (pot Ø 18 cm).',
    )

    // Vérifier dans Inventaire : Soucoupe reste disponible, Cache-pot reste dans Achats, Pot de culture est utilisé
    await page.getByRole('tab', { name: 'Inventaire' }).click()
    await expect(
      page.getByRole('heading', { level: 3, name: 'Soucoupe · Ø 18 cm' }),
    ).toBeVisible()
    await expect(
      page.getByRole('button', { name: /1 article dans Achats/i }),
    ).toBeVisible()
    await expect(
      page.getByRole('heading', { level: 3, name: 'Cache-pot · Ø 20 cm' }),
    ).toHaveCount(0)
    await page.getByRole('button', { name: 'Utilisés (1)' }).click()
    await expect(
      page.getByRole('heading', { level: 3, name: 'Pot de culture · Ø 18 cm' }),
    ).toBeVisible()
  })

  test('@tier2 @m1 décrémente la quantité d’un lot multi-quantité lors d’un rempotage terminé', async ({
    page,
  }) => {
    await gotoApp(page)
    await navigateToTab(page, 'pots')

    await page.getByRole('tab', { name: 'Inventaire' }).click()
    await page.getByRole('button', { name: 'Article', exact: true }).click()
    const itemModal = page.getByRole('dialog', { name: 'Ajouter un article' })
    await itemModal.getByRole('button', { name: 'Pot de culture' }).click()
    await itemModal.getByLabel('Diamètre (cm)').fill('15')
    await itemModal.getByLabel('Quantité').fill('3')
    await itemModal.getByRole('button', { name: 'Disponible' }).click()
    await itemModal.getByRole('button', { name: 'Enregistrer' }).click()

    await page.getByRole('tab', { name: /Rempotages/ }).click()
    await page.getByRole('button', { name: 'Nouveau rempotage' }).click()
    const repotModal = page.getByRole('dialog', { name: 'Préparer un rempotage' })
    await repotModal.getByLabel('Plante *').selectOption('starter-kalanchoe')
    await repotModal.getByLabel('Diamètre cible (cm)').fill('15')
    await repotModal
      .locator('label.checkbox-row', { hasText: 'Pot de culture · Ø 15 cm' })
      .locator('input[type="checkbox"]')
      .check()
    await repotModal.getByRole('button', { name: 'Enregistrer' }).click()

    await page.getByRole('button', { name: 'Marquer comme fait' }).click()
    await page.getByRole('button', { name: 'Confirmer « Fait »' }).click()

    await page.getByRole('tab', { name: 'Inventaire' }).click()
    await expect(page.getByText('Quantité : 2')).toBeVisible()
    await page.getByRole('button', { name: 'Utilisés (1)' }).click()
    await expect(page.getByText('Quantité : 1')).toBeVisible()
  })

  test('@tier2 @m1 rejette les quantités et diamètres invalides dans PotItemModal et RepottingFormModal', async ({
    page,
  }) => {
    await gotoApp(page)
    await navigateToTab(page, 'pots')

    // PotItemModal
    await page.getByRole('tab', { name: 'Inventaire' }).click()
    await page.getByRole('button', { name: 'Article', exact: true }).click()
    const itemModal = page.getByRole('dialog', { name: 'Ajouter un article' })

    await itemModal.getByLabel('Quantité').fill('0')
    await itemModal.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(itemModal).toContainText('La quantité doit être un entier compris entre 1 et 999.')

    await itemModal.getByLabel('Quantité').fill('1')
    await itemModal.getByLabel('Diamètre (cm)').fill('0')
    await itemModal.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(itemModal).toContainText('Le diamètre doit être compris entre 1 et 200 cm.')
    await itemModal.getByRole('button', { name: 'Annuler' }).click()

    // RepottingFormModal
    await page.getByRole('tab', { name: /Rempotages/ }).click()
    await page.getByRole('button', { name: 'Nouveau rempotage' }).click()
    const repotModal = page.getByRole('dialog', { name: 'Préparer un rempotage' })
    await repotModal.getByLabel('Diamètre cible (cm)').fill('-5')
    await repotModal.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(repotModal).toContainText(
      'Le diamètre cible doit être compris entre 1 et 200 cm.',
    )
  })

  test('@tier2 @m1 affiche les états vides et désactive « Copier » quand la liste d’achats est vide', async ({
    page,
  }) => {
    await gotoApp(page)
    await navigateToTab(page, 'pots')

    await expect(
      page.getByRole('heading', { name: 'Aucun rempotage prévu' }),
    ).toBeVisible()

    await page.getByRole('tab', { name: 'Achats (0)' }).click()
    await expect(page.getByRole('heading', { name: 'Liste d’achats vide' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Copier' })).toBeDisabled()
  })

  test('@tier2 @m3 applique les bornes max (diamètre <= 200, quantité <= 999 et maxLength) dans les modales Pots', async ({
    page,
  }) => {
    await gotoApp(page)
    await navigateToTab(page, 'pots')

    await page.getByRole('tab', { name: 'Inventaire' }).click()
    await page.getByRole('button', { name: 'Article', exact: true }).click()
    const itemModal = page.getByRole('dialog', { name: 'Ajouter un article' })

    await expect(itemModal.getByLabel('Diamètre (cm)')).toHaveAttribute('max', '200')
    await expect(itemModal.getByLabel('Quantité')).toHaveAttribute('max', '999')
    await expect(itemModal.getByLabel('Note facultative')).toHaveAttribute('maxlength', '1000')

    await itemModal.getByLabel('Diamètre (cm)').fill('201')
    await itemModal.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(itemModal.locator('.alert-error')).toBeVisible()
    await expect(itemModal.locator('.alert-error')).toContainText(/200/)

    await itemModal.getByLabel('Diamètre (cm)').fill('20')
    await itemModal.getByLabel('Quantité').fill('1000')
    await itemModal.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(itemModal.locator('.alert-error')).toBeVisible()
    await expect(itemModal.locator('.alert-error')).toContainText(/999/)
    await itemModal.getByRole('button', { name: 'Annuler' }).click()

    await page.getByRole('tab', { name: /Rempotages/ }).click()
    await page.getByRole('button', { name: 'Nouveau rempotage' }).click()
    const repotModal = page.getByRole('dialog', { name: 'Préparer un rempotage' })
    await expect(repotModal.getByLabel('Pot actuel')).toHaveAttribute('maxlength', '120')
    await expect(repotModal.getByLabel('Diamètre cible (cm)')).toHaveAttribute('max', '200')
    await expect(repotModal.getByLabel('Articles nécessaires')).toHaveAttribute('maxlength', '500')
    await expect(repotModal.getByLabel('Notes')).toHaveAttribute('maxlength', '2000')

    await repotModal.getByLabel('Plante *').selectOption('starter-zz')
    await repotModal.getByLabel('Diamètre cible (cm)').fill('201')
    await repotModal.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(repotModal.locator('.alert-error')).toBeVisible()
    await expect(repotModal.locator('.alert-error')).toContainText(/200/)

    // Créer un plan valide pour vérifier aussi la borne 200 dans CompleteRepottingModal
    await repotModal.getByLabel('Diamètre cible (cm)').fill('18')
    await repotModal.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(repotModal).toBeHidden()

    await page.getByRole('button', { name: 'Marquer comme fait' }).click()
    const completeDlg = page.getByRole('dialog', {
      name: 'Terminer le rempotage — Plante ZZ',
    })
    await expect(completeDlg.getByLabel('Nouveau diamètre (cm)')).toHaveAttribute('max', '200')
    await completeDlg.getByLabel('Nouveau diamètre (cm)').fill('201')
    await completeDlg.getByRole('button', { name: 'Confirmer « Fait »' }).click()
    await expect(completeDlg).toBeVisible()
    await expect(completeDlg.locator('.alert-error')).toBeVisible()
    await expect(completeDlg.locator('.alert-error')).toContainText(/200/)
  })

  test('@tier2 @m3 protège la suppression d’un article et d’un rempotage par confirmation ou Undo', async ({
    page,
  }) => {
    await gotoApp(page)
    await navigateToTab(page, 'pots')

    // 1. Protection sur PotItem
    await page.getByRole('tab', { name: 'Inventaire' }).click()
    await page.getByRole('button', { name: 'Article' }).click()
    const addModal = page.getByRole('dialog', { name: 'Ajouter un article' })
    await addModal.getByLabel('Diamètre (cm)').fill('13')
    await addModal.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(addModal).toBeHidden()

    await page.getByRole('button', { name: 'Modifier cet article' }).click()
    const editItem = page.getByRole('dialog', { name: 'Modifier l’article' })
    await editItem.getByRole('button', { name: 'Supprimer' }).click()

    const confirmItemBtn = editItem.getByRole('button', {
      name: /Confirmer|Supprimer définitivement|Oui/i,
    })
    if ((await confirmItemBtn.count()) > 0) {
      await expect(confirmItemBtn.first()).toBeVisible()
      const cancelItemConfirm = editItem.getByRole('button', { name: /Annuler|Non/i })
      if ((await cancelItemConfirm.count()) > 0) {
        await cancelItemConfirm.first().click()
        await expect(
          page.getByRole('heading', { level: 3, name: 'Pot de culture · Ø 13 cm' }),
        ).toBeVisible()
        if (!(await editItem.isVisible())) {
          await page.getByRole('button', { name: 'Modifier cet article' }).click()
        }
        await editItem.getByRole('button', { name: 'Supprimer' }).click()
      }
      await confirmItemBtn.first().click()
      await expect(editItem).toBeHidden()
      await expect(
        page.getByRole('heading', { level: 3, name: 'Pot de culture · Ø 13 cm' }),
      ).toHaveCount(0)
    } else {
      await expect(editItem).toBeHidden()
      const undoBtn = page.getByRole('status').getByRole('button', { name: 'Annuler' })
      await expect(undoBtn).toBeVisible()
      await undoBtn.click()
      await expect(
        page.getByRole('heading', { level: 3, name: 'Pot de culture · Ø 13 cm' }),
      ).toBeVisible()
    }

    // 2. Protection sur RepottingPlan
    await page.getByRole('tab', { name: /Rempotages/ }).click()
    await page.getByRole('button', { name: 'Nouveau rempotage' }).click()
    const addRepot = page.getByRole('dialog', { name: 'Préparer un rempotage' })
    await addRepot.getByLabel('Plante *').selectOption('starter-zz')
    await addRepot.getByLabel('Diamètre cible (cm)').fill('16')
    await addRepot.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(addRepot).toBeHidden()

    await page.getByRole('button', { name: 'Modifier ce rempotage' }).click()
    const editRepot = page.getByRole('dialog', { name: 'Modifier le rempotage' })
    await editRepot.getByRole('button', { name: 'Supprimer' }).click()

    const confirmRepotBtn = editRepot.getByRole('button', {
      name: /Confirmer|Supprimer définitivement|Oui/i,
    })
    if ((await confirmRepotBtn.count()) > 0) {
      await expect(confirmRepotBtn.first()).toBeVisible()
      const cancelRepotConfirm = editRepot.getByRole('button', { name: /Annuler|Non/i })
      if ((await cancelRepotConfirm.count()) > 0) {
        await cancelRepotConfirm.first().click()
        await expect(
          page.getByRole('heading', { level: 3, name: 'Plante ZZ' }),
        ).toBeVisible()
        if (!(await editRepot.isVisible())) {
          await page.getByRole('button', { name: 'Modifier ce rempotage' }).click()
        }
        await editRepot.getByRole('button', { name: 'Supprimer' }).click()
      }
      await confirmRepotBtn.first().click()
      await expect(editRepot).toBeHidden()
      await expect(page.getByRole('tab', { name: 'Rempotages (0)' })).toBeVisible()
    } else {
      await expect(editRepot).toBeHidden()
      const undoRepotBtn = page.getByRole('status').getByRole('button', { name: 'Annuler' })
      await expect(undoRepotBtn).toBeVisible()
      await undoRepotBtn.click()
      await expect(page.getByRole('tab', { name: 'Rempotages (1)' })).toBeVisible()
      await expect(
        page.getByRole('heading', { level: 3, name: 'Plante ZZ' }),
      ).toBeVisible()
    }
  })
})
