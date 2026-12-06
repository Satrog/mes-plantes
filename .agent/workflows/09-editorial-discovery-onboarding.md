---
description: Escouade V3.2 — Enrichissement éditorial botanique, Onglet Découvrir, Onglet Origines & Tutoriel interactif Aujourd’hui
---

# Workflow `09-editorial-discovery-onboarding` — Escouade V3.2

Ce workflow ajoute 3 rôles spécialisés dédiés au plaisir de découverte, à la culture botanique et à la prise en main immédiate :

| Rôle | Agent | Périmètre |
| :--- | :--- | :--- |
| **Curateur Éditorial Botanique** | `botanical-editorial-curator` | Enrichissement 100 % original de `src/data/careGuides.ts` (provenance, biotope, histoire, taille adulte, croissance, bouturage) et onglet **Origines** (`HerbierOriginsTab.tsx`) |
| **Conseiller Découverte** | `plant-discovery-advisor` | Moteur de suggestions personnalisées (`src/utils/plantDiscovery.ts`) et onglet **Découvrir** (`PlantDiscoveryTab.tsx`) avec ajout 1-tap à l’herbier |
| **Designer Onboarding** | `onboarding-tour-designer` | Tutoriel interactif pas-à-pas de la vue **Aujourd’hui** (`TodayInteractiveTour.tsx`) expliquant visuellement les principaux boutons |
