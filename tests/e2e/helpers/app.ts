import { expect, type Locator, type Page } from '@playwright/test'

export const MOBILE_390 = { width: 390, height: 844 } as const
export const MOBILE_360 = { width: 360, height: 844 } as const
export const DESKTOP_1280 = { width: 1280, height: 800 } as const

export interface TestPlantInput {
  name: string
  botanicalName?: string
  location?: string
  lightNeeds?: string
  wateringCriteria?: string
  wateringMode?: 'classic' | 'reservoir'
  checkIntervalDays?: number
  potDiameterCm?: number
  notes?: string
}

export interface BackupFixture {
  app: string
  schemaVersion: number
  exportedAt: string
  plants: Array<Record<string, unknown>>
  events: Array<Record<string, unknown>>
  potItems: Array<Record<string, unknown>>
  repottings: Array<Record<string, unknown>>
  photos: Array<Record<string, unknown>>
}

export async function gotoApp(page: Page): Promise<void> {
  await page.goto('/')
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: /Aujourd’hui|Mon herbier|Découvrir|Origines|Atelier pots|Mes plantes|Pots et rempotages/,
    }),
  ).toBeVisible()
  await expect(
    page.getByText(/Chargement de vos plantes…|Réveil de l’herbier…/),
  ).toBeHidden()
}

export function getVisibleNav(page: Page): Locator {
  const width = page.viewportSize()?.width ?? 1280
  return width >= 768
    ? page.getByRole('navigation', { name: 'Navigation principale (ordinateur)' })
    : page.getByRole('navigation', { name: 'Navigation principale', exact: true })
}

export async function navigateToTab(
  page: Page,
  tab: 'today' | 'plants' | 'discover' | 'origins' | 'pots',
): Promise<void> {
  const nav = getVisibleNav(page)
  const navTab = tab === 'pots' ? 'plants' : tab
  const namePattern =
    navTab === 'today'
      ? /Aujourd’hui/
      : navTab === 'plants'
        ? /Mon herbier/
        : navTab === 'discover'
          ? /^Découvrir$/
          : /^Carnet botanique$/
  const btn = nav.getByRole('button', { name: namePattern })
  await btn.click()
  await expect(btn).toHaveAttribute('aria-current', 'page')
  if (tab === 'today') {
    await expect(getDueSection(page)).toBeVisible()
  } else if (tab === 'plants') {
    await expect(
      page.getByRole('tablist', { name: 'Mode d’affichage' }),
    ).toBeVisible()
    const herbierTab = page.getByRole('tab', { name: /^Herbier/ })
    if ((await herbierTab.getAttribute('aria-selected')) !== 'true') {
      await herbierTab.click()
    }
  } else if (tab === 'discover') {
    await expect(
      page.getByRole('searchbox', { name: /Rechercher une plante d’intérieur/i }),
    ).toBeVisible()
  } else if (tab === 'origins') {
    await expect(page.getByText('Atlas botanique du monde')).toBeVisible()
  } else {
    await expect(
      page.getByRole('tablist', { name: 'Mode d’affichage' }),
    ).toBeVisible()
    await page.getByRole('tab', { name: /Atelier/i }).click()
    await expect(
      page.getByRole('tablist', { name: 'Sections pots' }),
    ).toBeVisible()
  }
}

export function getDueSection(page: Page): Locator {
  return page.getByRole('region', { name: /Terreau à vérifier/ })
}

export function getUpcomingSection(page: Page): Locator {
  return page.getByRole('region', { name: /Prochaines vérifications/ })
}

export function getDueCard(page: Page, plantName: string): Locator {
  return getDueSection(page)
    .locator('article')
    .filter({ has: page.getByRole('heading', { level: 3, name: plantName, exact: true }) })
}

export async function openSettings(page: Page): Promise<Locator> {
  await page.getByRole('button', { name: 'Synchro, sauvegarde et aide iPhone' }).click()
  const dialog = page.getByRole('dialog', { name: 'Synchro, sauvegarde & iPhone' })
  await expect(dialog).toBeVisible()
  return dialog
}

export async function openAddPlantForm(page: Page): Promise<Locator> {
  await navigateToTab(page, 'plants')
  await page.getByRole('button', { name: 'Ajouter' }).click()
  const dialog = page.getByRole('dialog', { name: 'Ajouter une plante' })
  await expect(dialog).toBeVisible()
  return dialog
}

export async function createPlant(page: Page, input: TestPlantInput): Promise<void> {
  const dialog = await openAddPlantForm(page)
  await dialog.getByLabel('Nom courant *').fill(input.name)
  if (input.botanicalName !== undefined) {
    await dialog.getByLabel('Nom botanique').fill(input.botanicalName)
  }
  if (input.location !== undefined) {
    await dialog.getByLabel('Pièce ou emplacement').fill(input.location)
  }
  if (input.lightNeeds !== undefined) {
    await dialog.getByLabel('Besoins en lumière').fill(input.lightNeeds)
  }
  if (input.wateringCriteria !== undefined) {
    await dialog.getByLabel('Critère d’arrosage').fill(input.wateringCriteria)
  }
  if (input.wateringMode === 'reservoir') {
    await dialog.getByRole('button', { name: 'Pot à réserve' }).click()
  }
  if (input.checkIntervalDays !== undefined) {
    await dialog.getByLabel('Rappel vérif. (jours)').fill(String(input.checkIntervalDays))
  }
  if (input.potDiameterCm !== undefined) {
    await dialog.getByLabel('Diamètre pot (cm)').fill(String(input.potDiameterCm))
  }
  if (input.notes !== undefined) {
    await dialog.getByLabel('Notes d’entretien').fill(input.notes)
  }
  await dialog.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(dialog).toBeHidden()
}

export function getParisIsoDate(daysOffset = 0): string {
  const now = new Date()
  const parisStr = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
  const [y, m, d] = parisStr.split('-').map(Number)
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1, 12, 0, 0))
  dt.setUTCDate(dt.getUTCDate() + daysOffset)
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(dt)
}

export function makePlantFixture(
  overrides: Partial<Record<string, unknown>> & { id: string; name: string },
): Record<string, unknown> {
  const nowIso = new Date().toISOString()
  return {
    botanicalName: '',
    photoId: null,
    location: 'Salon',
    lightNeeds: 'Lumière indirecte',
    wateringCriteria: '2 cm secs en surface',
    wateringMode: 'classic',
    checkIntervalDays: 7,
    potDiameterCm: 14,
    notes: '',
    nextCheckDate: getParisIsoDate(3),
    lastWateredDate: getParisIsoDate(-4),
    lastReservoirFillDate: null,
    lastCheckedDate: getParisIsoDate(-4),
    archived: false,
    createdAt: nowIso,
    updatedAt: nowIso,
    ...overrides,
  }
}

export function makeBackupFixture(
  overrides: Partial<BackupFixture> = {},
): BackupFixture {
  return {
    app: 'mes-plantes',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    plants: [
      makePlantFixture({
        id: 'imported-monstera',
        name: 'Monstera du salon',
        botanicalName: 'Monstera deliciosa',
      }),
    ],
    events: [],
    potItems: [],
    repottings: [],
    photos: [],
    ...overrides,
  }
}

export async function uploadBackupPayload(
  dialog: Locator,
  payload: unknown,
  fileName = 'sauvegarde-test.json',
): Promise<void> {
  const jsonText = typeof payload === 'string' ? payload : JSON.stringify(payload)
  await dialog.locator('input[type="file"]').setInputFiles({
    name: fileName,
    mimeType: 'application/json',
    buffer: Buffer.from(jsonText, 'utf-8'),
  })
}
