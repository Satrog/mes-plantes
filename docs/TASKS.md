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

---

## Journal de passation (3 à 5 lignes max par tâche)

- **V1.2 (`ARCH-1` / `UI-1` / `BE-1` / `FE-1` / `QA-1`) :** Application « Mes plantes » en ligne sur `https://mes-plantes-tan.vercel.app` (dépôt `Satrog/mes-plantes`). Stockage local IndexedDB + Service Worker hors ligne + synchro cloud Firebase (`la-vie-de-mes-plantes`, `firestore.rules` déployées) + Herbier botanique, fiches d’entretien, Guide SOS et layout responsive PC/iPhone 12.
- **V1.3 (`M1` / `M2` / `M3` / `SEO-1`) :** Architecture modularisée (`src/hooks/*`), synchro cloud non destructive avec résolution de conflits, 18 illustrations SVG botaniques représentatives par espèce, direction artistique « Herbier Doux & Lumière Naturelle » (`Fraunces`, palette parchemin/canopée), accessibilité WCAG AA (`≥ 44px`, `:focus-visible`, focus trap `BottomSheet`, `prefers-reduced-motion`), balises OpenGraph/Twitter et suite de tests Vitest/Playwright.

---

## Bugs & Escalades (Règle des 2 échecs)

*(Aucune escalade pour le moment.)*
