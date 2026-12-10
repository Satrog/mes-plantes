import { expect, test } from '@playwright/test'
import {
  DESKTOP_1280,
  MOBILE_360,
  MOBILE_390,
  getVisibleNav,
  gotoApp,
  navigateToTab,
  openAddPlantForm,
  openSettings,
} from './helpers/app'

test.describe('F-A11y-Mobile — Responsive, accessibilité & ergonomie tactile', () => {
  test('@tier1 @m1 affiche la navigation mobile sans débordement horizontal à 390x844 sur les 3 onglets', async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE_390)
    await gotoApp(page)

    const mobileNav = page.getByRole('navigation', {
      name: 'Navigation principale',
      exact: true,
    })
    const desktopNav = page.getByRole('navigation', {
      name: 'Navigation principale (ordinateur)',
    })
    await expect(mobileNav).toBeVisible()
    await expect(desktopNav).toBeHidden()

    for (const tab of ['today', 'plants', 'discover', 'origins', 'pots'] as const) {
      await navigateToTab(page, tab)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      )
      expect(overflow).toBeLessThanOrEqual(0)
    }
  })

  test('@tier1 @m1 conserve zéro débordement horizontal sur mobile étroit 360x844 y compris dans les modales', async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE_360)
    await gotoApp(page)

    for (const tab of ['today', 'plants', 'discover', 'origins', 'pots'] as const) {
      await navigateToTab(page, tab)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      )
      expect(overflow).toBeLessThanOrEqual(0)
    }

    await openAddPlantForm(page)
    const modalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(modalOverflow).toBeLessThanOrEqual(0)
  })

  test('@tier1 @m1 affiche la navigation desktop et masque la barre basse à 1280x800', async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP_1280)
    await gotoApp(page)

    const mobileNav = page.getByRole('navigation', {
      name: 'Navigation principale',
      exact: true,
    })
    const desktopNav = page.getByRole('navigation', {
      name: 'Navigation principale (ordinateur)',
    })
    await expect(desktopNav).toBeVisible()
    await expect(mobileNav).toBeHidden()

    for (const tab of ['today', 'plants', 'discover', 'origins', 'pots'] as const) {
      await navigateToTab(page, tab)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      )
      expect(overflow).toBeLessThanOrEqual(0)
    }
  })

  test('@tier1 @m1 ferme les modales BottomSheet via Escape, clic sur Fermer, clic sur fond et retour navigateur', async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP_1280)
    await gotoApp(page)

    // 1. Escape
    const s1 = await openSettings(page)
    await expect(s1).toHaveAttribute('aria-modal', 'true')
    await page.keyboard.press('Escape')
    await expect(s1).toBeHidden()

    // 2. Bouton Fermer
    const s2 = await openSettings(page)
    await s2.getByRole('button', { name: 'Fermer' }).click()
    await expect(s2).toBeHidden()

    // 3. Clic sur backdrop (coin haut gauche de la fenêtre)
    const s3 = await openSettings(page)
    await page.mouse.click(8, 8)
    await expect(s3).toBeHidden()

    // 4. Retour navigateur (popstate)
    const s4 = await openSettings(page)
    await expect(s4).toBeVisible()
    await page.goBack()
    await expect(s4).toBeHidden()
  })

  test('@tier1 @m3 piège le focus Tab / Shift+Tab, restaure le focus et verrouille le scroll dans BottomSheet', async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP_1280)
    await gotoApp(page)

    const settingsTrigger = page.getByRole('button', {
      name: 'Synchro, sauvegarde et aide iPhone',
    })
    await settingsTrigger.focus()
    await settingsTrigger.click()

    const dialog = page.getByRole('dialog', { name: 'Synchro, sauvegarde & iPhone' })
    await expect(dialog).toBeVisible()

    // Focus initial placé à l'intérieur de la modale
    const initialInside = await page.evaluate(() => {
      const dlg = document.querySelector('[role="dialog"]')
      return !!dlg && dlg.contains(document.activeElement)
    })
    expect(initialInside).toBe(true)

    // Le scroll du body est verrouillé pendant l'ouverture
    const bodyOverflow = await page.evaluate(
      () => getComputedStyle(document.body).overflow,
    )
    expect(bodyOverflow).toBe('hidden')

    // Parcourir plusieurs Tab et Shift+Tab : le focus ne doit jamais sortir de [role="dialog"]
    for (let i = 0; i < 16; i += 1) {
      await page.keyboard.press('Tab')
      const stillInside = await page.evaluate(() => {
        const dlg = document.querySelector('[role="dialog"]')
        return !!dlg && dlg.contains(document.activeElement)
      })
      expect(stillInside).toBe(true)
    }

    for (let i = 0; i < 6; i += 1) {
      await page.keyboard.press('Shift+Tab')
      const stillInside = await page.evaluate(() => {
        const dlg = document.querySelector('[role="dialog"]')
        return !!dlg && dlg.contains(document.activeElement)
      })
      expect(stillInside).toBe(true)
    }

    // Fermeture via Escape : restauration du focus sur le bouton déclencheur
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(settingsTrigger).toBeFocused()
  })

  test('@tier1 @m3 respecte une cible tactile >= 44px sur tous les contrôles interactifs principaux', async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE_390)
    await gotoApp(page)

    // Bouton réglages header + fermer conseil
    const settingsBox = await page
      .getByRole('button', { name: 'Synchro, sauvegarde et aide iPhone' })
      .boundingBox()
    expect(settingsBox).not.toBeNull()
    expect(settingsBox!.width).toBeGreaterThanOrEqual(44)
    expect(settingsBox!.height).toBeGreaterThanOrEqual(44)

    const closeTipBox = await page
      .getByRole('button', { name: 'Masquer le conseil' })
      .boundingBox()
    expect(closeTipBox).not.toBeNull()
    expect(closeTipBox!.height).toBeGreaterThanOrEqual(44)

    // Bouton Fermer dans BottomSheet (attendre fin d'animation d'ouverture)
    const settingsDialog = await openSettings(page)
    const closeSheetBtn = settingsDialog.getByRole('button', { name: 'Fermer' })
    await expect
      .poll(async () => {
        const box = await closeSheetBtn.boundingBox()
        return box ? Math.min(box.width, box.height) : 0
      })
      .toBeGreaterThanOrEqual(44)
    await closeSheetBtn.click()

    // Onglets segmentés, filtres et densité dans Mon herbier
    await navigateToTab(page, 'plants')
    for (const locator of [
      page.getByRole('tab', { name: 'SOS' }),
      page.getByRole('tab', { name: 'Placement & Lumière' }),
      page.getByRole('tab', { name: 'École de Botanique' }),
      page.getByRole('button', { name: 'Affichage liste détaillée' }),
      page.getByRole('button', { name: 'Ajouter' }),
    ]) {
      const box = await locator.boundingBox()
      expect(box).not.toBeNull()
      expect(box!.height).toBeGreaterThanOrEqual(44)
    }
  })

  test('@tier2 @m1 garantit déjà >= 44px sur les boutons d’action, champs et barre de navigation mobile', async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE_390)
    await gotoApp(page)

    for (const tabBtn of await getVisibleNav(page).getByRole('button').all()) {
      const box = await tabBtn.boundingBox()
      expect(box).not.toBeNull()
      expect(box!.height).toBeGreaterThanOrEqual(44)
    }

    const waterBtnBox = await page
      .getByRole('button', { name: 'Arrosée' })
      .first()
      .boundingBox()
    expect(waterBtnBox).not.toBeNull()
    expect(waterBtnBox!.height).toBeGreaterThanOrEqual(44)

    await navigateToTab(page, 'plants')
    const searchBox = await page
      .getByRole('searchbox', { name: 'Rechercher une plante' })
      .boundingBox()
    expect(searchBox).not.toBeNull()
    expect(searchBox!.height).toBeGreaterThanOrEqual(44)
  })

  test('@tier2 @m3 atteint un contraste WCAG AA >= 4.5:1 pour --text-muted sur le fond et les cartes', async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP_1280)
    await gotoApp(page)

    const cardBg = await page.evaluate(() => {
      const card = document.querySelector('.card')
      return card ? getComputedStyle(card).backgroundColor : ''
    })
    expect(cardBg).toBeTruthy()

    await navigateToTab(page, 'plants')
    await expect(page.locator('.botanical-tile-latin').first()).toBeVisible()

    const ratios = await page.evaluate((todayCardBg) => {
      const parseRgb = (css: string): [number, number, number] => {
        const match = css.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/)
        if (!match) return [0, 0, 0]
        return [Number(match[1]), Number(match[2]), Number(match[3])]
      }
      const luminance = ([r, g, b]: [number, number, number]): number => {
        const toLinear = (c: number) => {
          const s = c / 255
          return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
        }
        return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b)
      }
      const contrast = (fgCss: string, bgCss: string): number => {
        const l1 = luminance(parseRgb(fgCss))
        const l2 = luminance(parseRgb(bgCss))
        return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
      }

      const latin = document.querySelector('.botanical-tile-latin')
      const tile = document.querySelector('.botanical-tile')
      if (!latin || !tile) return null

      const mutedToken = getComputedStyle(document.documentElement)
        .getPropertyValue('--text-muted')
        .trim()
      const fgColor = getComputedStyle(latin).color
      const tileBg = getComputedStyle(tile).backgroundColor
      const bodyBg = getComputedStyle(document.body).backgroundColor

      return {
        mutedToken,
        fgColor,
        onTileSurface: contrast(fgColor, tileBg),
        onCardSurface: contrast(fgColor, todayCardBg),
        onBg: contrast(fgColor, bodyBg),
      }
    }, cardBg)

    expect(ratios).not.toBeNull()
    expect(ratios!.mutedToken).toBeTruthy()
    expect(ratios!.onTileSurface).toBeGreaterThanOrEqual(4.5)
    expect(ratios!.onCardSurface).toBeGreaterThanOrEqual(4.5)
    expect(ratios!.onBg).toBeGreaterThanOrEqual(4.5)
  })

  test('@tier2 @m3 affiche un anneau :focus-visible visible lors de la navigation au clavier', async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP_1280)
    await gotoApp(page)

    const tabUntilMatch = async (selector: string) => {
      for (let i = 0; i < 30; i += 1) {
        await page.keyboard.press('Tab')
        const match = await page.evaluate((sel) => {
          const el = document.activeElement as HTMLElement | null
          if (!el || !el.matches(sel)) return null
          const style = getComputedStyle(el)
          return {
            matchesFocusVisible: el.matches(':focus-visible'),
            outlineStyle: style.outlineStyle,
            outlineWidth: Number.parseFloat(style.outlineWidth),
            boxShadow: style.boxShadow,
          }
        }, selector)
        if (match) return match
      }
      return null
    }

    const assertCustomFocusRing = (
      info: {
        matchesFocusVisible: boolean
        outlineStyle: string
        outlineWidth: number
        boxShadow: string
      } | null,
    ) => {
      expect(info).not.toBeNull()
      expect(info!.matchesFocusVisible).toBe(true)
      const hasCustomRing =
        (info!.outlineStyle !== 'none' &&
          info!.outlineStyle !== 'auto' &&
          info!.outlineWidth >= 2) ||
        (info!.boxShadow !== 'none' && info!.boxShadow.trim() !== '')
      expect(hasCustomRing).toBe(true)
    }

    assertCustomFocusRing(await tabUntilMatch('.desktop-nav-item'))
    assertCustomFocusRing(await tabUntilMatch('.icon-btn'))
    assertCustomFocusRing(await tabUntilMatch('.btn'))

    await navigateToTab(page, 'plants')
    assertCustomFocusRing(await tabUntilMatch('.filter-pill'))
  })

  test('@tier2 @m3 empile .form-grid-2 en une seule colonne sur écran étroit 360x844', async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE_360)
    await gotoApp(page)
    const dialog = await openAddPlantForm(page)

    const intervalBox = await dialog.getByLabel('Rappel vérif. (jours)').boundingBox()
    const diameterBox = await dialog.getByLabel('Diamètre pot (cm)').boundingBox()
    expect(intervalBox).not.toBeNull()
    expect(diameterBox).not.toBeNull()

    expect(diameterBox!.y).toBeGreaterThan(intervalBox!.y + intervalBox!.height * 0.5)
    expect(Math.abs(diameterBox!.x - intervalBox!.x)).toBeLessThanOrEqual(4)
  })

  test('@tier2 @m3 respecte une hiérarchie de titres sans saut de niveau (h1 -> h2 -> h3) sur tous les onglets', async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP_1280)
    await gotoApp(page)

    for (const tab of ['today', 'plants', 'pots'] as const) {
      await navigateToTab(page, tab)
      if (tab === 'plants') {
        await page.getByRole('button', { name: 'Affichage liste détaillée' }).click()
      }
      const levels = await page.evaluate(() =>
        Array.from(document.querySelectorAll('h1, h2, h3, h4')).map((el) =>
          Number(el.tagName.slice(1)),
        ),
      )
      expect(levels[0]).toBe(1)
      for (let i = 1; i < levels.length; i += 1) {
        expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1)
      }
    }
  })

  test('@tier2 @v2 garantit >= 44px et zéro débordement à 360px sur tous les nouveaux contrôles V2', async ({
    page,
  }) => {
    await page.setViewportSize(MOBILE_360)
    await gotoApp(page)

    const assertMinHeight = async (locator: ReturnType<typeof page.locator>) => {
      await expect(locator).toBeVisible()
      const box = await locator.boundingBox()
      expect(box).not.toBeNull()
      expect(box!.height).toBeGreaterThanOrEqual(44)
    }

    const assertNoOverflow = async () => {
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      )
      expect(overflow).toBeLessThanOrEqual(0)
    }

    // 1. Aujourd’hui : Arrosée, Terreau encore humide, Tour hebdo
    await assertMinHeight(page.getByRole('button', { name: 'Arrosée' }).first())
    await assertMinHeight(
      page.getByRole('button', { name: 'Terreau encore humide' }).first(),
    )
    await assertMinHeight(page.getByRole('button', { name: /Tour hebdo/i }))

    // Déclencher Terreau encore humide (+2 j par défaut) et un rappel > 7 j pour vérifier .rhythm-later-toggle
    await page.getByRole('button', { name: 'Terreau encore humide' }).first().click()
    const humidModal = page.getByRole('dialog')
    await humidModal.getByRole('button', { name: /Reporter|Enregistrer|Valider/i }).click()

    await page.getByRole('button', { name: 'Arrosée' }).first().click()
    const firstModal = page.getByRole('dialog')
    await firstModal.getByRole('button', { name: 'Dans 10 j' }).click()
    await firstModal.getByRole('button', { name: 'Valider le rappel' }).click()
    await assertMinHeight(page.locator('.rhythm-later-toggle'))
    await assertNoOverflow()

    // CommitActivityWidget (déplié)
    const commitToggle = page.locator('.commit-widget-toggle')
    if ((await commitToggle.count()) > 0) {
      await assertMinHeight(commitToggle)
      await commitToggle.click()
      await assertMinHeight(page.locator('.commit-action-btn'))
      await assertMinHeight(page.locator('.commit-action-link'))
      await assertNoOverflow()
    }

    // 2. Mon herbier : filtres pièces (créer 1 plante placée) + SOS + Placement & Lumière
    await navigateToTab(page, 'plants')
    await page.getByRole('button', { name: 'Ajouter' }).click()
    const addDlg = page.getByRole('dialog', { name: 'Ajouter une plante' })
    await addDlg.getByLabel('Nom courant *').fill('Pothos salon')
    await addDlg.getByLabel('Pièce ou emplacement').fill('Salon')
    await addDlg.getByRole('button', { name: 'Enregistrer' }).click()
    await expect(addDlg).toBeHidden()

    await assertMinHeight(page.locator('.filter-pill-room').first())
    await assertNoOverflow()

    await page.getByRole('tab', { name: 'SOS' }).click()
    await assertMinHeight(page.locator('.sos-symptom-btn').first())
    await page.getByRole('button', { name: /Feuilles jaunes/i }).click()
    await assertMinHeight(page.locator('.sos-branch-btn').first())
    await page.getByRole('button', { name: /Terreau encore humide/i }).click()
    await assertNoOverflow()

    await page.getByRole('tab', { name: 'Placement & Lumière' }).click()
    await assertMinHeight(page.locator('.placement-light-btn').first())
    await assertNoOverflow()
  })
})
