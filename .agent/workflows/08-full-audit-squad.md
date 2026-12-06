---
description: Escouade complète d’audit général et de refonte (Architecture d’info, Produit, Brand/Marketing, UI/UX Serre de Nuit, Perf & QA)
---

# Workflow `08-full-audit-squad` — Audit général multi-agents

Ce workflow consolide l’ensemble des rôles de « Mes plantes » pour réaliser un audit complet ou piloter un cycle d’incréments V3+.

## Composition de l’escouade

| Rôle | Agent | Responsabilité principale |
| :--- | :--- | :--- |
| **IA & Dédoublonnage** | `ux-ia-architect` | Architecture des onglets (« 1 besoin = 1 endroit »), suppression des répétitions |
| **Produit & Engagement** | `product-engagement-lead` | Parcours < 3 secondes, charge cognitive, rituels de soin gratifiants |
| **Brand & Micro-copy** | `brand-marketing-director` | Voix « Herbier Vivant », clarté des intitulés, états vides & célébrations |
| **UI/UX & Direction Artistique** | `ui-ux-delight-designer` | Charte *Serre de Nuit — Émeraude & Cuivre* (`theme-serre-nuit.css`) + mode clair, micro-interactions |
| **Expertise Botanique** | `botanical-interactive-expert` | Diagnostic SOS interactif, assistant lumière, fiches 18 espèces sans mur de texte |
| **Frontend & Perf** | `frontend-perf-engineer` | Code-splitting, taille CSS/JS, Service Worker hors ligne, dette technique |
| **QA & Accessibilité** | `qa-ux-verifier` | Vitest, Playwright (`360/390/1280`), WCAG AA (sombre & clair), cibles ≥ 44 px |

## Protocole d’audit général

1. **Lecture préalable obligatoire** : `docs/ARCHITECTURE.md`, `docs/DESIGN_SYSTEM.md`, `docs/TASKS.md`.
2. **Audit parallèle (lecture seule)** : lancer `ux-ia-architect`, `product-engagement-lead`, `frontend-perf-engineer` et `qa-ux-verifier` en parallèle.
3. **Synthèse & plan d’incréments** : regrouper les constats en incréments courts (1 thème = 1 commit + push après validation `oxlint`, Vitest, `npm run build` et Playwright ciblé).
4. **Règles de sécurité** : toute modification de `firestore.rules` reste strictement déléguée au sous-agent `firestore-rules-author`.
