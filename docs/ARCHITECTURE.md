# Architecture Technique — « Mes plantes » (`ARCHITECTURE.md`)

> Statut : `Actif (V1.2)` — Synchronisé avec le code en production

## 1. Stack technique
- **Framework :** React 19 + TypeScript 7 + Vite 8 (`npm.cmd run build` = `tsc -b && vite build`, lint via `oxlint`)
- **Styling :** CSS custom properties mobile-first (`src/styles/app.css`), responsive `@media (min-width: 768px)` / `(min-width: 1080px)`, icônes `lucide-react` + SVG botaniques originaux (`src/components/BotanicalArtwork.tsx`)
- **Stockage local hors ligne :** IndexedDB (`idb`) — base `mes-plantes-db` (`plants`, `events`, `photos`, `potItems`, `repottings`, `meta`)
- **Cloud & Synchronisation :** Firebase (`la-vie-de-mes-plantes`, région Europe `eur3`, plan Spark gratuit) — Firebase Auth (e-mail/mot de passe + Google) et Cloud Firestore `(default)` avec cache persistant + règles strictes `firestore.rules`
- **PWA :** Manifeste `public/manifest.webmanifest`, icônes PNG `180`/`192`/`512`, Service Worker `dist/sw.js` généré au build par un plugin Vite (`vite.config.ts`)
- **Dates & Fuseau :** `Intl.DateTimeFormat` en `fr-FR` forcé sur `Europe/Paris`, format interne `YYYY-MM-DD`
- **Déploiement & Git :** Dépôt GitHub privé `Satrog/mes-plantes` (branche `main`) connecté à Vercel (`mes-plantes`, équipe `paul-projet`) → https://mes-plantes-tan.vercel.app

## 2. Arborescence du projet
```text
mes-plantes/
├── .agent/                      # Règles et workflows multi-agents Antigravity
├── docs/                        # Mémoire partagée (SPEC, ARCHITECTURE, DESIGN_SYSTEM, TASKS)
├── public/                      # manifest.webmanifest, favicon.svg, icônes PNG PWA/iOS
├── src/
│   ├── components/
│   │   ├── ActionModals.tsx     # 1er contrôle, report terreau humide, édition d'événement
│   │   ├── BotanicalArtwork.tsx # Silhouettes de feuilles SVG + 4 illustrations d'entretien
│   │   ├── BottomSheet.tsx      # Feuille mobile / modale centrée desktop
│   │   ├── CareAccordions.tsx   # Accordéons « Ta plante au quotidien » & « SOS »
│   │   ├── CommitActivityWidget.tsx # Widget pied de page repliable des derniers commits admin (hybride build + GitHub)
│   │   ├── PlantAvatar.tsx      # Photo utilisateur ou illustration botanique dédiée
│   │   ├── PlantDetailModal.tsx # Fiche plante (Suivi & historique + Fiche d'entretien)
│   │   ├── PlantFormModal.tsx   # Création/édition de fiche + upload/compression photo
│   │   ├── PlantsView.tsx       # Herbier 2→4 col, Liste, recherche, filtres, Récap, Guide SOS
│   │   ├── PotModals.tsx        # Formulaires articles, rempotages et finalisation « Fait »
│   │   ├── PotsView.tsx         # Rempotages, Inventaire, Liste d'achats groupée
│   │   ├── SettingsModal.tsx    # Synchro Firebase, Export/Import JSON, Guide Safari iPhone
│   │   └── TodayView.tsx        # Écran principal « Aujourd’hui »
│   ├── data/
│   │   ├── careGuides.ts        # Encyclopédie botanique + guides Quotidien / SOS
│   │   └── starterPlants.ts     # 5 fiches préchargées modifiables
│   ├── db/
│   │   └── storage.ts           # Couche IndexedDB transactionnelle + recalcul des dates
│   ├── firebase/
│   │   ├── client.ts            # Initialisation Firebase App, Auth et Firestore offline
│   │   └── cloudSync.ts         # Bootstrap 1re synchro, onSnapshot temps réel, écritures miroir
│   ├── styles/app.css           # Tokens CSS, mobile-first iPhone 12 + breakpoints PC
│   ├── types/models.ts          # Contrats TypeScript partagés
│   ├── utils/                   # dates.ts, photos.ts, backup.ts, clipboard.ts, labels.ts
│   ├── App.tsx                  # Orchestrateur d'état local-first + synchro cloud
│   └── main.tsx                 # Montage React + enregistrement Service Worker prod
├── firebase.json                # Config Firestore (eur3) + Auth providers
├── firestore.rules              # Règles strictes par propriétaire (/users/{userId}/...)
├── firestore.indexes.json
├── vercel.json                  # Headers Cache-Control sur sw.js et manifest.webmanifest
└── vite.config.ts               # Build Vite + injection commit Git + génération sw.js
```

## 3. Modèle de données (IndexedDB & Firestore `/users/{uid}/...`)
Toutes les collections sont strictement isolées sous `/users/{userId}/` (accès réservé à `request.auth.uid == userId`, vérifié par `firestore.rules`) :
- `plants/{plantId}` : `Plant` (nom, botanique, emplacement, lumière, critère, `classic|reservoir`, intervalle, diamètre, notes, `nextCheckDate`, `lastWateredDate`, `lastReservoirFillDate`, `lastCheckedDate`, `archived`)
- `events/{eventId}` : `PlantEvent` (`watered | soil_humid | reservoir_filled | repotted`, `date`, `postponedDays`, `nextCheckDateAfter`, `note`, `repottingPlanId`, `newPotDiameterCm`)
- `potItems/{itemId}` : `PotItem` (`grow_pot | cache_pot | saucer`, `diameterCm`, `quantity`, `to_buy | available | used`, `plantId`, `usedByRepottingId`)
- `repottings/{repottingId}` : `RepottingPlan` (`plantId`, `currentPotInfo`, `targetDiameterCm`, `neededItemsNote`, `linkedItemIds`, `plannedDate`, `completedDate`, `to_prepare | ready | done`)
- `photos/{photoId}` : en local `Blob` dans IndexedDB ; dans Firestore `{ id, mimeType, dataUrl, updatedAt }` compressé (`≤ 760 px`, JPEG, `< 850 Ko`) pour fonctionner sur le plan gratuit Spark
- `meta/{metaKey}` : préférences locales/utilisateur (`starterBannerDismissed`)

## 4. Architecture de synchronisation (Local-First)
1. Chaque écriture s’enregistre **d’abord dans IndexedDB** (latence 0 ms, 100 % hors ligne).
2. Si l’utilisateur est connecté à Firebase, l’écriture est **mirorée vers Firestore** (avec file hors ligne intégrée au SDK).
3. À la connexion sur un nouvel appareil, `ensureCloudInitialized` pousse les données locales si le cloud est vide, puis `subscribeToCloudData` (`onSnapshot`) synchronise en temps réel et met à jour IndexedDB en miroir.

## 5. Variables d’environnement (facultatives)
La configuration publique client Firebase Web est intégrée dans `src/firebase/client.ts` avec surcharge possible via `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`. Aucun secret serveur n’est exposé côté client.
