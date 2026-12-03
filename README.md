# Mes plantes

Carnet personnel hors ligne (PWA) pour suivre l’humidité du terreau, l’arrosage, les fiches d’entretien botaniques et les rempotages de vos plantes d’appartement.

## Fonctionnalités principales

- **Aujourd’hui :** rappels centrés sur la vérification du terreau (*Arrosée*, *Terreau encore humide*, *Réserve remplie*) et liste compacte des *Prochaines vérifications*.
- **Plantes (Herbier, Liste, Récap & Guide SOS) :** 18 illustrations SVG botaniques représentatives par espèce, recherche instantanée, filtres rapides, récapitulatif groupé par pièce exportable dans le presse-papiers et guide *Au quotidien / SOS*.
- **Pots & rempotages :** inventaire des pots/cache-pots/soucoupes (*À acheter*, *Disponible*, *Utilisé*) et suivi des rempotages avec consommation des articles liés.
- **Local-first & Synchro Cloud :** stockage local IndexedDB, fonctionnement hors ligne via Service Worker, export/import JSON validé, et synchronisation optionnelle Firebase Auth + Firestore avec résolution de conflits (*Fusionner*, *Garder le Cloud*, *Garder mes données locales*).

## Stack technique

- **Frontend :** React 19, TypeScript, Vite 8, Vanilla CSS (`src/styles/app.css`), `lucide-react`
- **Persistance & PWA :** `idb` (IndexedDB), Service Worker précaché (`vite.config.ts`), `public/manifest.webmanifest`
- **Cloud (optionnel) :** Firebase Auth + Cloud Firestore (`firestore.rules`)
- **Qualité & Tests :** Oxlint, Vitest + React Testing Library + `fake-indexeddb`, Playwright

## Scripts disponibles

```bash
npm ci              # Installer les dépendances
npm run dev         # Démarrer le serveur de développement Vite
npm run lint        # Vérifier le code avec Oxlint
npm run build       # Compiler TypeScript (tsc -b) et générer le bundle Vite
npm run preview     # Prévisualiser le build de production
npm test            # Exécuter les tests unitaires et composants (Vitest)
npm run test:e2e    # Exécuter les tests E2E Playwright
```
