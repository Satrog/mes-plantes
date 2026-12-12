import { expect, test } from '@playwright/test'
import { gotoApp } from './helpers/app'

const IPHONE_12 = { width: 390, height: 844 }

async function collectIphone12Metrics(
  page: import('@playwright/test').Page,
  label: string,
) {
  await page.waitForTimeout(250)
  const report = await page.evaluate(() => {
    const vw = window.innerWidth
    const overflowX = document.documentElement.scrollWidth - vw
    const smallTargets: string[] = []
    const clippedEls: string[] = []
    const zoomInputs: string[] = []

    const interactive = document.querySelectorAll(
      'button, a, input, select, textarea, summary, [role="tab"]',
    )
    for (const el of interactive) {
      const style = window.getComputedStyle(el)
      if (
        style.display === 'none' ||
        style.visibility === 'hidden' ||
        style.opacity === '0'
      ) {
        continue
      }
      const rect = el.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) continue
      if (el.closest('[hidden]')) continue
      if (el.classList.contains('skip-link')) continue

      const text = (
        el.textContent ||
        el.getAttribute('aria-label') ||
        el.tagName
      )
        .trim()
        .replace(/\s+/g, ' ')
        .slice(0, 42)

      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName)) {
        const type = (el as HTMLInputElement).type
        if (type !== 'checkbox' && type !== 'radio' && type !== 'hidden') {
          const fs = parseFloat(style.fontSize)
          if (fs < 16) zoomInputs.push(`${el.tagName}(${fs}px): ${text}`)
        }
      }

      if (el.tagName !== 'INPUT' && rect.height < 43.5) {
        smallTargets.push(
          `${el.className || el.tagName} (${Math.round(rect.width)}x${Math.round(rect.height)}): "${text}"`,
        )
      }

      const inScrollX = el.closest(
        '.filter-row, .week-strip-grid, .cutting-stages, .origins-map-legend',
      )
      if (!inScrollX && rect.right > vw + 1) {
        clippedEls.push(
          `${el.className || el.tagName} right=${Math.round(rect.right)} > ${vw}: "${text}"`,
        )
      }
    }

    const navIssues: string[] = []
    for (const item of document.querySelectorAll('.bottom-nav .nav-item')) {
      const r = item.getBoundingClientRect()
      if (item.scrollWidth > item.clientWidth + 1) {
        navIssues.push(
          `nav-item overflow scrollW=${item.scrollWidth} clientW=${item.clientWidth} text="${item.textContent?.trim()}"`,
        )
      }
      if (r.right > vw + 1) {
        navIssues.push(`nav-item right=${Math.round(r.right)} > ${vw}`)
      }
    }

    return { overflowX, smallTargets, clippedEls, zoomInputs, navIssues }
  })

  console.log(`\n[iPhone 12 · ${label}]`, JSON.stringify(report, null, 2))
  return report
}

test.describe('Audit complet iPhone 12 (390×844)', () => {
  test('@tier1 @iphone12 vérifie zéro débordement, 0 zoom iOS, nav 4 onglets et cibles >= 44px sur tous les écrans', async ({
    page,
  }) => {
    await page.setViewportSize(IPHONE_12)
    await gotoApp(page)

    const reports: Array<{ label: string; report: Awaited<ReturnType<typeof collectIphone12Metrics>> }> = []
    const check = async (label: string) => {
      const report = await collectIphone12Metrics(page, label)
      reports.push({ label, report })
      expect.soft(report.overflowX, `${label}: overflowX`).toBeLessThanOrEqual(0)
      expect.soft(report.zoomInputs, `${label}: iOS zoom inputs < 16px`).toEqual([])
      expect.soft(report.navIssues, `${label}: bottom-nav overflow`).toEqual([])
      expect.soft(report.clippedEls, `${label}: clipped elements`).toEqual([])
      expect.soft(report.smallTargets, `${label}: touch targets < 44px`).toEqual([])
    }

    await check('1. Aujourd’hui')

    await page.locator('.plant-card-trigger').first().click()
    await check('1b. PlantDetailModal (Suivi)')
    await page.getByRole('tab', { name: /Fiche d’entretien/i }).click()
    await check('1c. PlantDetailModal (Fiche entretien)')
    await page.getByRole('button', { name: 'Fermer' }).click()

    const nav = page.getByRole('navigation', {
      name: 'Navigation principale',
      exact: true,
    })
    await expect(nav.getByRole('button')).toHaveCount(4)

    await nav.getByRole('button', { name: /Mon herbier/i }).click()
    await check('2a. Mon herbier — Herbier')

    // Audit PlantFormModal on iPhone 12
    await page.getByRole('button', { name: /Ajouter/i }).click()
    await check('2a-modal. PlantFormModal')
    await page.getByRole('button', { name: 'Fermer' }).click()

    await page.getByRole('tab', { name: /Boutures/i }).click()
    await check('2b. Mon herbier — Boutures')

    await page.getByRole('tab', { name: /SOS/i }).click()
    await check('2c. Mon herbier — SOS')

    await page.getByRole('tab', { name: /Fournitures/i }).click()
    await check('2d. Mon herbier — Fournitures')

    await page.getByRole('tab', { name: /Lumière/i }).click()
    await check('2e. Mon herbier — Lumière')

    await page.getByRole('button', { name: /Vérifier l’éclairage/i }).click()
    await check('2e-audit. Mon herbier — Audit éclairage')

    await page.getByRole('button', { name: /Mes pièces/i }).click()
    await check('2e-modal. RoomsManagerModal')
    await page.getByRole('button', { name: 'Fermer' }).click()

    await page.getByRole('tab', { name: /Guides/i }).click()
    await check('2f. Mon herbier — Guides')

    await nav.getByRole('button', { name: /Découvrir/i }).click()
    await check('3. Découvrir')

    await nav.getByRole('button', { name: /Carnet botanique/i }).click()
    await check('4. Carnet botanique (Atlas)')

    await page.getByRole('button', { name: 'Paramètres' }).click()
    await check('5. SettingsModal')
  })
})
