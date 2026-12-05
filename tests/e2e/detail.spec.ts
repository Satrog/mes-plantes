import { expect, test } from '@playwright/test'
import {
  getDueCard,
  getParisIsoDate,
  gotoApp,
  navigateToTab,
} from './helpers/app'

test.describe('F-Detail — Fiche plante, historique manuel & Guide SOS', () => {
  test('@tier1 @m1 affiche les onglets Suivi & historique et Fiche d’entretien avec l’identité botanique', async ({
    page,
  }) => {
    await gotoApp(page)
    await getDueCard(page, 'Maranta ‘Lemon Lime’').getByText('Maranta ‘Lemon Lime’').click()

    const dialog = page.getByRole('dialog', { name: 'Maranta ‘Lemon Lime’' })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByText('Intermédiaire')).toBeVisible()
    await expect(dialog.getByText('Pet-friendly')).toBeVisible()
    await expect(dialog.getByRole('heading', { name: 'Historique (0)' })).toBeVisible()
    await expect(
      dialog.getByText('Aucun arrosage, contrôle ou rempotage enregistré pour l’instant.'),
    ).toBeVisible()

    await dialog.getByRole('tab', { name: 'Fiche d’entretien' }).click()
    await expect(dialog.getByText('En 10 secondes')).toBeVisible()
    await dialog.getByRole('button', { name: /Voir les détails/i }).click()
    await expect(dialog.getByRole('heading', { name: 'EXPOSITION' })).toBeVisible()
    await expect(dialog.getByRole('heading', { name: 'ARROSAGE' })).toBeVisible()
    await expect(dialog.getByRole('heading', { name: 'REMPOTAGE' })).toBeVisible()
    await expect(dialog.getByRole('heading', { name: 'ENGRAIS' })).toBeVisible()
    await expect(dialog.getByRole('heading', { name: 'IDENTITÉ BOTANIQUE' })).toBeVisible()
    await expect(dialog).toContainText('Maranta leuconeura')
    await expect(dialog).toContainText('Marantacées')
  })

  test('@tier1 @m1 enregistre un report « Terreau humide » directement depuis la fiche plante', async ({
    page,
  }) => {
    await gotoApp(page)
    await getDueCard(page, 'Plante ZZ').getByText('Plante ZZ').click()

    const dialog = page.getByRole('dialog', { name: 'Plante ZZ' })
    await dialog.getByRole('button', { name: 'Terreau humide' }).click()

    const postpone = page.getByRole('dialog', {
      name: 'Terreau encore humide — Plante ZZ',
    })
    await expect(postpone).toBeVisible()
    await postpone.getByRole('button', { name: '+2 jours' }).click()
    await postpone.getByRole('button', { name: /^Reporter au / }).click()
    await expect(postpone).toBeHidden()

    await expect(dialog.getByRole('heading', { name: 'Historique (1)' })).toBeVisible()
    await expect(dialog).toContainText(/terreau encore humide/i)
  })

  test('@tier1 @m1 ajoute un événement manuel à l’historique et le conserve après rechargement', async ({
    page,
  }) => {
    await gotoApp(page)
    await getDueCard(page, 'Philodendron ‘Brasil’').getByText('Philodendron ‘Brasil’').click()

    const dialog = page.getByRole('dialog', { name: 'Philodendron ‘Brasil’' })
    await dialog.getByRole('button', { name: 'Ajouter une date' }).click()
    await dialog.getByLabel('Type').selectOption('repotted')
    await dialog.getByLabel('Date').fill(getParisIsoDate(-2))
    await dialog.getByLabel('Note').fill('Substrat aéré + perlite')
    await dialog.getByRole('button', { name: 'Ajouter à l’historique' }).click()

    await expect(page.getByRole('status')).toContainText(
      'Événement ajouté à l’historique.',
    )
    await expect(dialog.getByRole('heading', { name: 'Historique (1)' })).toBeVisible()
    await expect(dialog).toContainText('Substrat aéré + perlite')

    await page.reload()
    await navigateToTab(page, 'plants')
    await page.getByRole('button', { name: /Philodendron ‘Brasil’/ }).click()
    const reloadedDialog = page.getByRole('dialog', { name: 'Philodendron ‘Brasil’' })
    await expect(
      reloadedDialog.getByRole('heading', { name: 'Historique (1)' }),
    ).toBeVisible()
    await expect(reloadedDialog).toContainText('Substrat aéré + perlite')
  })

  test('@tier1 @m1 corrige un événement existant via EventEditModal', async ({ page }) => {
    await gotoApp(page)
    await getDueCard(page, 'Kalanchoé blanc').getByText('Kalanchoé blanc').click()

    const dialog = page.getByRole('dialog', { name: 'Kalanchoé blanc' })
    await dialog.getByRole('button', { name: 'Ajouter une date' }).click()
    await dialog.getByLabel('Type').selectOption('watered')
    await dialog.getByLabel('Note').fill('Note initiale')
    await dialog.getByRole('button', { name: 'Ajouter à l’historique' }).click()
    await expect(dialog.getByRole('heading', { name: 'Historique (1)' })).toBeVisible()

    await dialog.getByRole('button', { name: 'Corriger cet événement' }).click()
    const editModal = page.getByRole('dialog', {
      name: 'Corriger l’événement — Kalanchoé blanc',
    })
    await expect(editModal).toBeVisible()
    await editModal.getByLabel('Type d’événement').selectOption('soil_humid')
    await editModal.getByLabel('Note facultative').fill('Note corrigée eau filtrée')
    await editModal.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(editModal).toBeHidden()

    await expect(page.getByRole('status')).toContainText('Événement corrigé.')
    await expect(dialog).toContainText('Note corrigée eau filtrée')
  })

  test('@tier1 @m1 ouvre et referme les accordéons du Guide SOS dans Plantes', async ({
    page,
  }) => {
    await gotoApp(page)
    await navigateToTab(page, 'plants')
    await page.getByRole('tab', { name: 'Guide SOS' }).click()
    await expect(page.getByRole('heading', { name: 'Quel signe vois-tu ?' })).toBeVisible()
    await page.getByRole('button', { name: /Pour aller plus loin/i }).click()

    const fingerBtn = page.getByRole('button', { name: /Tester le terreau au doigt/ })
    await expect(fingerBtn).toHaveAttribute('aria-expanded', 'false')
    await fingerBtn.click()
    await expect(fingerBtn).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByText('Enfoncez un doigt de 2 à 3 cm')).toBeVisible()
    await fingerBtn.click()
    await expect(fingerBtn).toHaveAttribute('aria-expanded', 'false')

    const yellowBtn = page
      .locator('.guide-more-panel')
      .getByRole('button', { name: 'Feuilles jaunes', exact: true })
    await yellowBtn.click()
    await expect(yellowBtn).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByText('sénescence')).toBeVisible()
  })

  test('@tier1 @m3 affiche un lien compact vers Guide SOS dans Fiche d’entretien au lieu de dupliquer les accordéons', async ({
    page,
  }) => {
    await gotoApp(page)
    await getDueCard(page, 'Plante ZZ').getByText('Plante ZZ').click()

    const dialog = page.getByRole('dialog', { name: 'Plante ZZ' })
    await dialog.getByRole('tab', { name: 'Fiche d’entretien' }).click()

    await expect(dialog.getByRole('heading', { name: 'Que se passe-t-il ? (SOS)' })).toHaveCount(0)
    const sosLink = dialog.getByRole('button', { name: /Guide SOS/i })
    await expect(sosLink).toBeVisible()
    await sosLink.click()

    await expect(dialog).toBeHidden()
    await expect(
      page.getByRole('tab', { name: 'Guide SOS' }),
    ).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByRole('heading', { name: 'Quel signe vois-tu ?' })).toBeVisible()
  })

  test('@tier2 @m1 masque les actions rapides pour une plante archivée dans sa fiche', async ({
    page,
  }) => {
    await gotoApp(page)
    await navigateToTab(page, 'plants')

    await page.getByRole('button', { name: /Kalanchoé blanc/ }).click()
    await page.getByRole('dialog', { name: 'Kalanchoé blanc' }).getByRole('button', { name: 'Archiver' }).click()
    await page.getByRole('button', { name: 'Archivées (1)' }).click()
    await page.getByRole('button', { name: /Kalanchoé blanc/ }).click()

    const archivedDialog = page.getByRole('dialog', { name: 'Kalanchoé blanc' })
    await expect(archivedDialog.getByText('Archivée')).toBeVisible()
    await expect(archivedDialog.getByRole('button', { name: 'Arrosée' })).toHaveCount(0)
    await expect(archivedDialog.getByRole('button', { name: 'Terreau humide' })).toHaveCount(0)
    await expect(archivedDialog.getByRole('button', { name: 'Restaurer' })).toBeVisible()
  })

  test('@tier2 @m1 permet d’ouvrir et annuler le formulaire d’ajout manuel d’historique', async ({
    page,
  }) => {
    await gotoApp(page)
    await getDueCard(page, 'Anthurium cristal').getByText('Anthurium cristal').click()

    const dialog = page.getByRole('dialog', { name: 'Anthurium cristal' })
    await dialog.getByRole('button', { name: 'Ajouter une date' }).click()
    await expect(dialog.getByRole('button', { name: 'Ajouter à l’historique' })).toBeVisible()

    await dialog.getByLabel('Note').fill('Ne pas enregistrer')
    await dialog.getByRole('button', { name: 'Annuler' }).click()
    await expect(dialog.getByRole('button', { name: 'Ajouter à l’historique' })).toBeHidden()
    await expect(dialog.getByRole('heading', { name: 'Historique (0)' })).toBeVisible()
  })

  test('@tier2 @m3 réinitialise l’onglet actif et le formulaire d’ajout lors du passage d’une plante à une autre', async ({
    page,
  }) => {
    await gotoApp(page)

    // Ouvrir Plante A, basculer sur Fiche d'entretien, puis fermer
    await getDueCard(page, 'Plante ZZ').getByText('Plante ZZ').click()
    const zzDialog = page.getByRole('dialog', { name: 'Plante ZZ' })
    await zzDialog.getByRole('tab', { name: 'Fiche d’entretien' }).click()
    await expect(zzDialog.getByRole('tab', { name: 'Fiche d’entretien' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await zzDialog.getByRole('button', { name: 'Fermer' }).click()
    await expect(zzDialog).toBeHidden()

    // Ouvrir Plante B : doit démarrer réinitialisée sur Suivi & historique
    await getDueCard(page, 'Maranta ‘Lemon Lime’').getByText('Maranta ‘Lemon Lime’').click()
    const marantaDialog = page.getByRole('dialog', { name: 'Maranta ‘Lemon Lime’' })
    await expect(
      marantaDialog.getByRole('tab', { name: 'Suivi & historique' }),
    ).toHaveAttribute('aria-selected', 'true')
    await expect(marantaDialog.getByRole('heading', { name: 'Historique (0)' })).toBeVisible()

    // Ouvrir le formulaire manuel sur Maranta avec des saisies non enregistrées, fermer, rouvrir Plante ZZ :
    // formulaire fermé et valeurs réinitialisées à l'ouverture
    await marantaDialog.getByRole('button', { name: 'Ajouter une date' }).click()
    await expect(
      marantaDialog.getByRole('button', { name: 'Ajouter à l’historique' }),
    ).toBeVisible()
    await marantaDialog.getByLabel('Type').selectOption('repotted')
    await marantaDialog.getByLabel('Date').fill(getParisIsoDate(-3))
    await marantaDialog.getByLabel('Note').fill('Brouillon à ne pas fuiter')
    await marantaDialog.getByRole('button', { name: 'Fermer' }).click()

    await getDueCard(page, 'Plante ZZ').getByText('Plante ZZ').click()
    const zzAgain = page.getByRole('dialog', { name: 'Plante ZZ' })
    await expect(
      zzAgain.getByRole('button', { name: 'Ajouter à l’historique' }),
    ).toBeHidden()

    await zzAgain.getByRole('button', { name: 'Ajouter une date' }).click()
    await expect(zzAgain.getByLabel('Type')).toHaveValue('watered')
    await expect(zzAgain.getByLabel('Date')).toHaveValue(getParisIsoDate(0))
    await expect(zzAgain.getByLabel('Note')).toHaveValue('')
  })

  test('@tier2 @m3 protège la suppression d’un événement par une confirmation ou un Undo restaurable', async ({
    page,
  }) => {
    await gotoApp(page)
    await getDueCard(page, 'Plante ZZ').getByText('Plante ZZ').click()

    const dialog = page.getByRole('dialog', { name: 'Plante ZZ', exact: true })
    await dialog.getByRole('button', { name: 'Ajouter une date' }).click()
    await dialog.getByLabel('Note').fill('Événement à protéger')
    await dialog.getByRole('button', { name: 'Ajouter à l’historique' }).click()
    await expect(dialog.getByRole('heading', { name: 'Historique (1)' })).toBeVisible()

    await dialog.getByRole('button', { name: 'Corriger cet événement' }).click()
    const editModal = page.getByRole('dialog', { name: 'Corriger l’événement — Plante ZZ' })
    await editModal.getByRole('button', { name: 'Supprimer' }).click()

    const confirmBtn = editModal.getByRole('button', {
      name: /Confirmer|Supprimer définitivement|Oui/i,
    })
    const hasInlineConfirm = (await confirmBtn.count()) > 0
    if (hasInlineConfirm) {
      // Tant que la confirmation n'est pas validée, la modale reste ouverte et rien n'est perdu
      await expect(confirmBtn.first()).toBeVisible()
      const cancelConfirmBtn = editModal.getByRole('button', { name: /Annuler|Non/i })
      if ((await cancelConfirmBtn.count()) > 0) {
        await cancelConfirmBtn.first().click()
        await expect(dialog.getByRole('heading', { name: 'Historique (1)' })).toBeVisible()
        await expect(dialog).toContainText('Événement à protéger')
        if (!(await editModal.isVisible())) {
          await dialog.getByRole('button', { name: 'Corriger cet événement' }).click()
        }
        await editModal.getByRole('button', { name: 'Supprimer' }).click()
      }

      await confirmBtn.first().click()
      await expect(editModal).toBeHidden()
      await expect(dialog.getByRole('heading', { name: 'Historique (0)' })).toBeVisible()
    } else {
      await expect(editModal).toBeHidden()
      const toast = page.getByRole('status')
      const undoBtn = toast.getByRole('button', { name: 'Annuler' })
      await expect(undoBtn).toBeVisible()
      await undoBtn.click()
      await expect(dialog.getByRole('heading', { name: 'Historique (1)' })).toBeVisible()
      await expect(dialog).toContainText('Événement à protéger')
    }
  })

  test('@tier2 @m3 borne les notes d’événement à 1000 caractères conformément à firestore.rules', async ({
    page,
  }) => {
    await gotoApp(page)
    await getDueCard(page, 'Plante ZZ').getByText('Plante ZZ').click()

    const dialog = page.getByRole('dialog', { name: 'Plante ZZ' })
    await dialog.getByRole('button', { name: 'Ajouter une date' }).click()
    await expect(dialog.getByLabel('Note')).toHaveAttribute('maxlength', '1000')
    await dialog.getByRole('button', { name: 'Ajouter à l’historique' }).click()

    await dialog.getByRole('button', { name: 'Corriger cet événement' }).click()
    const editModal = page.getByRole('dialog', { name: 'Corriger l’événement — Plante ZZ' })
    await expect(editModal.getByLabel('Note facultative')).toHaveAttribute('maxlength', '1000')
  })
})
