import { expect, test } from '@playwright/test'
import {
  DESKTOP_1280,
  MOBILE_390,
  gotoApp,
  navigateToTab,
} from './helpers/app'

test.describe('V3 Experience — Serre de Nuit, Tournée express, WeekStrip & SOS Lumière', () => {

  test('@tier1 @v3 bascule Sombre ↔ Clair, persiste au rechargement et maintient WCAG AA >= 4.5:1 dans les 2 thèmes', async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP_1280)
    await gotoApp(page)

    // Par défaut : mode sombre Serre de Nuit
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

    const measureMutedContrast = async () =>
      page.evaluate(() => {
        const parseRgb = (css: string): [number, number, number] => {
          const m = css.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/)
          return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : [0, 0, 0]
        }
        const lum = ([r, g, b]: [number, number, number]) => {
          const [rs, gs, bs] = [r, g, b].map((v) => {
            const c = v / 255
            return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
          })
          return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs
        }
        const ratio = (a: string, b: string) => {
          const l1 = lum(parseRgb(a))
          const l2 = lum(parseRgb(b))
          return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
        }
        const bodyBg = getComputedStyle(document.body).backgroundColor
        const muted = document.querySelector('.last-watered-line')
        const mutedColor = muted ? getComputedStyle(muted).color : ''
        return ratio(mutedColor, bodyBg)
      })

    expect(await measureMutedContrast()).toBeGreaterThanOrEqual(4.5)

    // Bascule en mode clair depuis l'en-tête
    await page.getByRole('button', { name: 'Passer en mode clair' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    expect(await measureMutedContrast()).toBeGreaterThanOrEqual(4.5)

    // Persiste après rechargement
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')

    // Re-bascule en mode sombre
    await page.getByRole('button', { name: 'Passer en mode sombre' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  })

  test('@tier1 @v3 exécute une Tournée express et consulte la frise 7 jours dans Prochaines vérifications', async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE_390)
    await gotoApp(page)

    // JungleHero visible avec CTA Tournée express (5 plantes dues au démarrage)
    await expect(page.getByText('5 terreaux à sentir')).toBeVisible()
    await page.getByRole('button', { name: /Tournée express/i }).click()

    const dialog = page.getByRole('dialog', { name: 'Tournée express' })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByText('1 / 5')).toBeVisible()

    // Action Terreau encore humide sur la 1re plante -> report +2 j par défaut -> avance à 2 / 5
    await dialog.getByRole('button', { name: /Terreau encore humide/i }).click()
    const postponeDialog = page.getByRole('dialog').last()
    await postponeDialog.getByRole('button', { name: /Reporter|Enregistrer|Valider/i }).click()
    await expect(dialog.getByText('2 / 5')).toBeVisible()

    // Fermer la tournée -> Prochaines vérifications + WeekStrip visibles
    await dialog.getByRole('button', { name: 'Fermer' }).click()
    const weekStrip = page.getByRole('group', { name: 'Jours de la semaine' })
    await expect(weekStrip).toBeVisible()

    // J+2 a 1 plante -> clic ouvre le tiroir
    const jPlus2 = weekStrip.getByRole('button').nth(2)
    await jPlus2.click()
    await expect(jPlus2).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('region', { name: /Détail du/ })).toBeVisible()
  })

  test('@tier1 @v3 utilise SOS & Lumière (LightPlacementAssistant) pour classer ses plantes et ouvrir une fiche', async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE_390)
    await gotoApp(page)

    await navigateToTab(page, 'plants')
    await page.getByRole('tab', { name: 'SOS & Lumière' }).click()

    await expect(page.getByText('Où placer mes plantes ?')).toBeVisible()
    await page.getByRole('button', { name: 'Plein soleil' }).click()
    await expect(page.getByText('Idéal ici')).toBeVisible()
    await expect(page.getByText('À éviter ici')).toBeVisible()

    // Ouvrir la fiche de Plante ZZ depuis l'assistant lumière
    await page
      .locator('.placement-assistant')
      .getByRole('button', { name: /Plante ZZ/ })
      .click()
    await expect(page.getByRole('dialog', { name: 'Plante ZZ' })).toBeVisible()
  })

  test('@tier1 @v3 utilise le Guide rapide Aujourd’hui, Origines et Découvrir (ajout 1-tap)', async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE_390)
    await gotoApp(page)

    // 1. Tutoriel interactif Aujourd'hui
    await page.getByRole('button', { name: /Ouvrir le guide rapide/i }).click()
    const tour = page.getByRole('dialog', { name: /Guide rapide · Aujourd’hui/i })
    await expect(tour).toBeVisible()
    await tour.getByRole('button', { name: /Suivant/i }).click()
    await expect(tour.getByText('Bouton « Arrosée »')).toBeVisible()
    await tour.getByRole('tab', { name: /Étape 4/i }).click()
    await tour.getByRole('button', { name: /C’est compris/i }).click()
    await expect(tour).toBeHidden()

    // 2. Onglet Origines (navigation principale)
    await navigateToTab(page, 'origins')
    await expect(
      page.getByText('Carnet de voyage de votre herbier'),
    ).toBeVisible()
    await expect(page.getByText('Tanzanie & Zanzibar')).toBeVisible()

    // 3. Onglet Découvrir (navigation principale) + ajout 1-tap d'une nouvelle plante
    await navigateToTab(page, 'discover')
    await expect(page.getByText('Plantes qui pourraient vous plaire')).toBeVisible()
    await page
      .getByRole('button', { name: /Ajouter .+ à mon herbier/i })
      .first()
      .click()
    await expect(page.getByRole('tab', { name: 'Herbier (6)' })).toBeVisible()
  })

  test('@tier1 @v3 conserve les filtres en mémoire (Keep-Alive) lors des allers-retours entre onglets', async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP_1280)
    await gotoApp(page)

    // Filtrer dans Plantes (recherche)
    await navigateToTab(page, 'plants')
    const search = page.getByRole('searchbox')
    await search.fill('Maranta')
    await expect(search).toHaveValue('Maranta')

    // Filtrer dans Origines (région)
    await navigateToTab(page, 'origins')
    const africaBtn = page.getByRole('button', { name: /Afrique & Madagascar/i }).first()
    await africaBtn.click()
    await expect(africaBtn).toHaveAttribute('aria-pressed', 'true')

    // Aller sur Aujourd'hui puis revenir sur Plantes et Origines : les filtres restent intacts
    await navigateToTab(page, 'today')
    await navigateToTab(page, 'plants')
    await expect(page.getByRole('searchbox')).toHaveValue('Maranta')

    await navigateToTab(page, 'origins')
    await expect(
      page.getByRole('button', { name: /Afrique & Madagascar/i }).first(),
    ).toHaveAttribute('aria-pressed', 'true')
  })

  test('@tier1 @v3 utilise le Mode Vacances, l’Atlas SVG Origines et la Wishlist Mes envies', async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE_390)
    await gotoApp(page)

    // 1. Mode Vacances depuis Aujourd'hui
    await page
      .getByRole('button', { name: /Ouvrir le mode Vacances/i })
      .click()
    const vacDialog = page.getByRole('dialog', { name: 'Mode Vacances & Garde' })
    await expect(vacDialog).toBeVisible()
    await vacDialog.getByRole('button', { name: '14 jours' }).click()
    await expect(
      vacDialog.getByRole('button', { name: /Copier la fiche/i }),
    ).toBeVisible()
    await vacDialog.getByRole('button', { name: 'Fermer' }).click()
    await expect(vacDialog).toBeHidden()

    // 2. Atlas SVG interactif dans Origines
    await navigateToTab(page, 'origins')
    await expect(
      page.getByRole('img', {
        name: /Carte du monde des origines de votre herbier/i,
      }),
    ).toBeVisible()
    await page
      .getByRole('button', { name: /Filtrer par Afrique & Madagascar/i })
      .click()
    await expect(page.getByText('Tanzanie & Zanzibar')).toBeVisible()

    // 3. Wishlist Mes envies dans Découvrir (persiste au rechargement)
    await navigateToTab(page, 'discover')
    await page
      .getByRole('button', { name: /Ajouter .+ à mes envies/i })
      .first()
      .click()
    await page.getByRole('button', { name: /Mes envies \(1\)/i }).click()
    await expect(
      page.getByRole('button', { name: /Retirer .+ de mes envies/i }),
    ).toHaveCount(1)

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(overflow).toBeLessThanOrEqual(0)
  })

  test('@tier1 @v3 crée une pièce avec lampe de croissance et l’utilise en 1 tap dans la fiche plante', async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE_390)
    await gotoApp(page)

    await navigateToTab(page, 'plants')
    await page
      .getByRole('button', { name: /Gérer les pièces de mon appartement/i })
      .click()

    const roomsDialog = page.getByRole('dialog', { name: 'Mes pièces & lumière' })
    await expect(roomsDialog).toBeVisible()
    await roomsDialog.getByLabel(/Nom de la pièce/i).fill('Bureau')
    await roomsDialog.getByRole('button', { name: /Lampe LED/i }).click()
    await roomsDialog
      .getByLabel(/Précision fenêtre \/ lampe/i)
      .fill('Sous lampe LED 10 h/j')
    await roomsDialog
      .getByRole('button', { name: /Ajouter cette pièce/i })
      .click()
    await expect(roomsDialog.getByText('Sous lampe LED 10 h/j')).toBeVisible()
    await roomsDialog.getByRole('button', { name: 'Fermer' }).click()

    // Ajouter une plante en sélectionnant la pièce créée en 1 tap
    await page.getByRole('button', { name: 'Ajouter' }).click()
    const form = page.getByRole('dialog', { name: 'Ajouter une plante' })
    await form.getByRole('button', { name: /Bureau · Lampe LED/i }).click()
    await expect(form.getByLabel('Pièce ou emplacement')).toHaveValue('Bureau')
    await expect(form.getByLabel('Besoins en lumière')).toHaveValue(
      /Sous lampe LED 10 h\/j/i,
    )
  })

  test('@tier1 @v3 gère plusieurs exemplaires d’une espèce et suit une bouture dans Plantes → Boutures', async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE_390)
    await gotoApp(page)

    // 1. Ajouter un 2e exemplaire de Plante ZZ via Découvrir (Inclure mes espèces)
    await navigateToTab(page, 'discover')
    await page.getByRole('button', { name: /Inclure mes espèces/i }).click()
    await page
      .getByLabel(/Rechercher une plante d’intérieur/i)
      .fill('Plante ZZ')
    await page
      .getByRole('button', { name: /^Ajouter Plante ZZ à mon herbier$/i })
      .click()
    await expect(page.getByRole('tab', { name: 'Herbier (6)' })).toBeVisible()

    // 2. Origines regroupe les 2 Plante ZZ avec le badge ×2 exemplaires
    await navigateToTab(page, 'origins')
    await expect(page.getByText('×2 exemplaires')).toBeVisible()

    // 3. Onglet Boutures dans Plantes : créer une bouture et vérifier les guides
    await navigateToTab(page, 'plants')
    await page.getByRole('tab', { name: /Boutures/i }).click()
    await expect(
      page.getByText('Atelier boutures & multiplication'),
    ).toBeVisible()
    await expect(
      page.getByText('Les 5 points qu’on oublie souvent'),
    ).toBeVisible()

    await page.getByRole('button', { name: /Nouvelle bouture/i }).click()
    await page.getByRole('button', { name: /Lancer le suivi/i }).click()
    await expect(page.getByRole('tab', { name: 'Boutures (1)' })).toBeVisible()

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(overflow).toBeLessThanOrEqual(0)
  })

  test('@tier1 @v3 affiche le statut Local, pré-remplit une plante en 1 tap, regroupe Par pièce et consulte les 8 fiches maladies', async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE_390)
    await gotoApp(page)

    // 1. Pastille Local visible dans le header + bandeau Mode local
    await expect(
      page.getByRole('button', {
        name: /Mode local uniquement — activer la synchronisation cloud/i,
      }),
    ).toBeVisible()
    await expect(page.getByText(/Mode local :/i)).toBeVisible()

    // 2. Ajout express 100 % SVG avec pré-remplissage par espèce
    await navigateToTab(page, 'plants')
    await page.getByRole('button', { name: /^Ajouter$/i }).click()
    const addDialog = page.getByRole('dialog', { name: /Ajouter une plante/i })
    await addDialog.getByRole('button', { name: /Pilea/i }).click()
    await expect(addDialog.getByLabel('Nom courant *')).toHaveValue('Pilea')
    await addDialog.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(page.getByRole('tab', { name: 'Herbier (6)' })).toBeVisible()

    // 3. Bascule Par pièce dans l'Herbier
    await page.getByRole('button', { name: /Affichage par pièce/i }).click()
    await expect(page.locator('.herbier-room-group').first()).toBeVisible()

    // 4. Ouvrir une fiche → Fiche d'entretien (Substrat/Vigilances + Paris saisonnier)
    await page.getByRole('button', { name: /Pilea/ }).first().click()
    const detail = page.getByRole('dialog', { name: 'Pilea' })
    await detail.getByRole('tab', { name: /Fiche d’entretien/i }).click()
    await expect(detail.getByText(/Substrat conseillé/i)).toBeVisible()
    await detail.getByRole('button', { name: 'Fermer' }).click()

    // 5. SOS & Lumière → 8 fiches maladies & nuisibles
    await page.getByRole('tab', { name: /SOS & Lumière/i }).click()
    await expect(
      page.getByText(/Fiches maladies & nuisibles/i),
    ).toBeVisible()
    await expect(page.getByText(/Cochenilles farineuses/i)).toBeVisible()

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(overflow).toBeLessThanOrEqual(0)
  })
})
