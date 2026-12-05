# Tableau de suivi multi-agents — « Mes plantes » (`TASKS.md`)

> **Statuts autorisés :** `À faire` | `En cours` | `Terminé` | `Bloqué`

## Backlog actif

| ID | Agent | Tâche | Dépendances | Statut | Critère d'acceptation |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `ARCH-1` | `01-architect` | Documenter l’architecture réelle (`SPEC.md`, `ARCHITECTURE.md`, `DESIGN_SYSTEM.md`) et initialiser l’équipe | Aucune | `Terminé` | Fichiers `docs/*` à jour avec la V1.2 en production |
| `UI-1` | `02-ui-ux` | Consolider le Design System botanique, vue Herbier et responsive PC/iPhone 12 | `ARCH-1` | `Terminé` | Vérifié en prod `390×844` et `1280×800` |
| `BE-1` | `03-backend` | Synchro cloud Firebase Auth + Firestore (`eur3`) + règles strictes `firestore.rules` | `ARCH-1` | `Terminé` | Règles déployées et isolées par `uid` |
| `FE-1` | `04-frontend` | Intégrer écrans Aujourd’hui, Plantes, Pots, Fiches d’entretien, Guide SOS et heure du dernier commit | `UI-1`, `BE-1` | `Terminé` | Build + lint 0 erreur, déployé sur Vercel |
| `QA-1` | `05-qa-tester` | Vérifier parcours critiques iPhone 12, hors ligne Service Worker, export/import et layout PC | `FE-1` | `Terminé` | Tous parcours validés en navigateur |
| `SEO-1` | `06-seo-copy` | Vérifier micro-copy française, balises meta/OpenGraph et accessibilité (`alt`, titres, WCAG AA) | `FE-1` | `Terminé` | Balises OpenGraph/Twitter, Fraunces serif, contrastes AA, cibles `≥ 44px`, focus trap & tests unitaires validés |
| `FE-2` | `04-frontend` | Réintégrer le widget pied de page repliable de suivi des derniers commits admin (hybride build + GitHub) sur V1.3 | `FE-1` | `Terminé` | `oxlint` 0 erreur, tests unitaires dédiés verts, build prod + SW OK |
| `UX-2` | `ux-ia-architect` | Auditer l’architecture d’info : distinction visuelle claire des interfaces + vue rythmes Quotidien / Hebdo / Saisonnier | `FE-2` | `Terminé` | Signatures distinctes par onglet, bandeau Pulse 3 rythmes, Humide +2 j en 1 tap |
| `UI-2` | `ui-design-craftsman` | Signatures visuelles distinctes par onglet, cartes plus scannables et micro-interactions « Herbier Doux » | `UX-2` | `Terminé` | Contraste WCAG AA+, cibles `≥ 44px`, 0 scroll horizontal `360/390/1280` |
| `BOT-2` | `botanical-interactive-expert` | Transformer fiches d’entretien et Guide SOS en expériences interactives (diagnostic guidé par symptôme, jauges visuelles, 0 mur de texte) | `UX-2` | `Terminé` | Diagnostic interactif + repères visuels rapides sur les 18 espèces |
| `PERF-2` | `frontend-perf-engineer` | Intégrer les vues V2 et optimiser le bundle (code-splitting / lazy-loading) sans régression hors ligne | `UI-2`, `BOT-2` | `Terminé` | Chunk principal `1 151,54 Ko` (`339,19 Ko` gzip) → `176,84 Ko` (`50,19 Ko` gzip), 0 warning build/lint, 16/16 assets dans `dist/sw.js` |
| `QA-2` | `qa-ux-verifier` | Valider lint, Vitest, Playwright (`360/390/1280`), a11y et rapidité des parcours quotidiens/hebdomadaires | `PERF-2` | `Terminé` | 0 erreur lint/build, 80/80 Vitest + 80/80 Playwright E2E verts (dont hors ligne SW + mobile `360/390`) |

---

## Journal de passation (3 à 5 lignes max par tâche)

- **V1.2 (`ARCH-1` / `UI-1` / `BE-1` / `FE-1` / `QA-1`) :** Application « Mes plantes » en ligne sur `https://mes-plantes-tan.vercel.app` (dépôt `Satrog/mes-plantes`). Stockage local IndexedDB + Service Worker hors ligne + synchro cloud Firebase (`la-vie-de-mes-plantes`, `firestore.rules` déployées) + Herbier botanique, fiches d’entretien, Guide SOS et layout responsive PC/iPhone 12.
- **V1.3 (`M1` / `M2` / `M3` / `SEO-1`) :** Architecture modularisée (`src/hooks/*`), synchro cloud non destructive avec résolution de conflits, 18 illustrations SVG botaniques représentatives par espèce, direction artistique « Herbier Doux & Lumière Naturelle » (`Fraunces`, palette parchemin/canopée), accessibilité WCAG AA (`≥ 44px`, `:focus-visible`, focus trap `BottomSheet`, `prefers-reduced-motion`), balises OpenGraph/Twitter et suite de tests Vitest/Playwright.
- **`FE-2` & préparation Escouade V2 :** Réintégration de `src/components/CommitActivityWidget.tsx` sur V1.3 (`vite.config.ts`, `vitest.config.ts`, `src/App.tsx`, `src/styles/app.css`, `tests/unit/commitActivityWidget.test.tsx`). Préparation des 5 sous-agents V2 (`ux-ia-architect`, `botanical-interactive-expert`, `ui-design-craftsman`, `frontend-perf-engineer`, `qa-ux-verifier`) et du workflow `.agent/workflows/07-ux-botanical-squad.md`.
- **Incrément 1 V2 (`UX-2`) :** Signatures visuelles par onglet (`Aujourd’hui` / `Mon herbier` / `Atelier pots`, `data-tab`, pastille pétrole `Pots`), bandeau Pulse 3 rythmes, découpage *Cette semaine (J+1→J+7)* / *Plus tard (>7 j, replié)* et action express `Humide +2 j` en 1 tap + Undo (`src/App.tsx`, `src/components/TodayView.tsx`, `src/styles/app.css`, `tests/unit/todayRhythm.test.tsx`).
- **Incrément 2 V2 (`BOT-2`) :** Expertise botanique interactive sans mur de texte : métriques structurées (jauges eau/lumière/humidité/sécurité, `soilDryCue`, `quickRhythm`) sur les 18 espèces (`src/data/careGuides.ts`), diagnostic SOS 1–2 taps avec embranchement sec/humide et conseils par espèce (`src/data/sosDiagnostics.ts`, `src/components/InteractiveSosDiagnostic.tsx`), checklist rythmes dynamique + persistance semaine ISO (`src/data/careRoutines.ts`, `src/components/CareRhythmChecklist.tsx`), jauges `full`/`micro` (`src/components/PlantQuickGauges.tsx`) intégrées dans `PlantDetailModal`, `PlantsView`, `CareAccordions` et `TodayView`, tests Vitest dédiés (`tests/unit/careGuides.test.ts`, `tests/unit/interactiveBotanical.test.tsx`).
- **Incrément 3 V2 (`UI-2`) :** Mon herbier ultra-rapide par pièce (barre d’outils unifiée compacte `.herbier-controls`, filtres dynamiques 1 tap par pièce réelle avec compteur `MapPin`, tuiles Herbier 3 états *À vérifier* / *Cette semaine* / *Tranquille* sur 1 ligne de pièce), Atelier pots sans doublon (Rempotages séparés *Prêts* / *À préparer* / *Terminés* repliés avec bandeau statut matériel immédiat, Inventaire centré stock avec lien vers *Achats* et *Utilisés* repliés, `defaultStatus` contextuel dans `PotItemModal`), bandeau rempotage actif dans `PlantDetailModal`, styles Herbier Doux WCAG AA+ (`src/styles/app.css`), tests unitaires (`tests/unit/herbierAndPotsV2.test.tsx`) et alignement E2E (`tests/e2e/pots.spec.ts`).
- **Incrément 4 partie 1 V2 (`PERF-2`) :** Code-splitting Vite 8 / Rolldown (`vite.config.ts` → `firebase-core`, `firebase-auth`, `firebase-firestore`, `react-vendor`, `icons-vendor`, tous `< 500 Ko`), `React.lazy` + `<Suspense>` + montage conditionnel + préchargement idle/intent (`src/App.tsx`, `src/components/PlantsView.tsx`, en gardant `TodayView` et `ActionModals` synchrones), et mémoïsation ciblée (`src/components/TodayView.tsx`, `src/components/PotsView.tsx`). Chunk principal réduit de `1 151,54 Ko` (`339,19 Ko` gzip) à `176,84 Ko` (`50,19 Ko` gzip, `-84,6 %`), 0 erreur/0 warning `oxlint` & build, 80/80 tests Vitest verts, et 16/16 chunks vérifiés dans `PRECACHE_URLS` de `dist/sw.js`.
- **Incrément 4 partie 2 V2 (`QA-2`) :** Détection et correction du bug SW hors ligne (`{ ignoreVary: true }` dans `vite.config.ts` pour les imports ES `React.lazy`), alignement + nouveau test mobile a11y `@v2` (`tests/e2e/*`). Validé : `oxlint` 0 erreur/0 warning, **80/80 Vitest**, **80/80 Playwright E2E** (dont 11/11 hors ligne SW, 0 débordement `360/390/1280`, cibles `≥ 44px`).

---

## Bugs & Escalades (Règle des 2 échecs)

*(Aucune escalade ouverte — bug SW `Vary: Origin` détecté en `QA-2` corrigé et validé.)*
