---
description: Escouade V2 UX/UI, Fluidité & Expertise Botanique Interactive (5 sous-agents spécialisés) pour « Mes plantes ».
---

# Escouade V2 — Compagnon Botanique Ultra-Rapide & Interactif

Objectif produit : faire de « Mes plantes » une extension immédiate du savoir de l’utilisateur sur ses plantes — **interfaces clairement distinguables**, **rythme Quotidien / Hebdomadaire / Saisonnier évident en < 3 secondes**, **expertise botanique interactive sans murs de texte**, **fluidité 60 fps** sur iPhone 12 (`390×844` / `360px`) et ordinateur (`≥ 768px`).

## 1. Sous-agents spécialisés et périmètres verrouillés

| Sous-agent | Rôle principal | Périmètre autorisé | Critère de succès clé |
| :--- | :--- | :--- | :--- |
| `ux-ia-architect` | Architecture UX, repérage visuel et rythmes (*Quotidien / Hebdo / Saisonnier*) | `docs/SPEC.md`, `docs/TASKS.md` | Savoir où aller et où l’on en est en `< 3 s` et minimum de taps |
| `botanical-interactive-expert` | Expertise botanique interactive (jauges, diagnostic SOS guidé par symptôme, gestes courts) | `src/data/*`, composants de guide/diagnostic interactif, tests associés | **Zéro mur de texte** : scannable, interactif, botaniquement fiable |
| `ui-design-craftsman` | Design System « Herbier Doux », identités visuelles distinctes par écran, micro-interactions | `docs/DESIGN_SYSTEM.md`, `src/styles/*`, `src/components/BotanicalArtwork.tsx` | Chaque écran reconnaissable au 1er coup d’œil, WCAG AA+, cibles `≥ 44 px` |
| `frontend-perf-engineer` | Implémentation interactive, code-splitting Vite, fluidité local-first & PWA hors ligne | `src/App.tsx`, `src/components/*`, `src/hooks/*`, `src/utils/*`, `vite.config.ts` | Chunk initial allégé, latence `0 ms` local-first, SW hors ligne intact |
| `qa-ux-verifier` | QA automatisée (`oxlint`, Vitest, Playwright), accessibilité et audit rapidité des parcours | `tests/*`, `docs/TASKS.md` | 0 erreur lint/TS, 100 % tests verts, 0 scroll horizontal `360/390/1280` |

*(Pour toute évolution de schéma cloud / règles de sécurité Firestore, recourir obligatoirement à `03-backend` et `firestore-rules-author`.)*

## 2. Séquence recommandée d'exécution
1. **Audit & Cadrage (`UX-2`)** — `ux-ia-architect` audite les 3 onglets actuels + la fiche plante, propose la distinction visuelle claire des interfaces et la vue des rythmes (*Aujourd’hui / Cette semaine / Plus tard & Saisonnier*).
2. **Design System & Distinction visuelle (`UI-2`)** — `ui-design-craftsman` traduit les signatures d’écran, badges d’état et cartes allégées dans `docs/DESIGN_SYSTEM.md` et `src/styles/app.css`.
3. **Expertise interactive (`BOT-2`)** — `botanical-interactive-expert` transforme les fiches d’entretien et le Guide SOS en expériences interactives visuelles (diagnostic par symptôme, jauges rapides, check-lists courtes).
4. **Intégration & Optimisation (`PERF-2`)** — `frontend-perf-engineer` intègre les parcours, découpe les chunks lourds (lazy-loading modales / Firebase / encyclopédie) et garantit la fluidité hors ligne.
5. **Validation complète (`QA-2`)** — `qa-ux-verifier` vérifie lint, tests unitaires, build, E2E responsive/a11y et nombre de taps des parcours quotidiens et hebdomadaires.
