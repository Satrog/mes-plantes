# Architecture Technique — « Mes plantes » (`ARCHITECTURE.md`)

> Statut : `Actif (V2 — Herbier Doux & Performance)` — Synchronisé avec le code en production

## 1. Stack technique
- **Framework :** React 19 + TypeScript 7 + Vite 8 / Rolldown (`npm run build` = `tsc -b && vite build`, lint via `oxlint`)
- **Styling :** CSS custom properties mobile-first (`src/styles/app.css`), responsive `@media (min-width: 768px)` / `(min-width: 1080px)`, icônes `lucide-react` + 18 SVG botaniques originaux (`src/components/BotanicalArtwork.tsx`)
- **Stockage local hors ligne :** IndexedDB (`idb`) — base `mes-plantes-db` (`plants`, `events`, `photos`, `potItems`, `repottings`, `meta`)
- **Cloud & Synchronisation :** Firebase (`la-vie-de-mes-plantes`, région Europe `eur3`, plan Spark gratuit) — Firebase Auth (e-mail/mot de passe + Google) et Cloud Firestore `(default)` avec cache persistant + règles strictes `firestore.rules`
- **PWA & Performances :** Manifeste `public/manifest.webmanifest`, icônes PNG `180`/`192`/`512`, Service Worker `dist/sw.js` généré au build par un plugin Vite (`vite.config.ts`) pré-cachant **100 % des chunks JS/CSS** (entrée, vendors et vues lazy), découpage Rolldown (`build.rolldownOptions.output.codeSplitting`) + `React.lazy` / `<Suspense>` + préchargement en arrière-plan post-render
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
│   │   ├── ActionModals.tsx           # 1er contrôle, report terreau humide, édition d'événement (synchrone)
│   │   ├── BotanicalArtwork.tsx       # 18 silhouettes de feuilles SVG + 4 illustrations d'entretien
│   │   ├── BottomSheet.tsx            # Feuille mobile / modale centrée desktop (focus trap, Escape, scroll lock)
│   │   ├── CareAccordions.tsx         # Guide SOS & fiches détaillées (lazy-loadé dans PlantsView)
│   │   ├── CareRhythmChecklist.tsx    # Checklist rythmes dynamique + persistance semaine ISO
│   │   ├── CommitActivityWidget.tsx   # Widget pied de page repliable des derniers commits admin (hybride build + GitHub)
│   │   ├── InteractiveSosDiagnostic.tsx # Diagnostic SOS guidé 1–2 taps par symptôme et espèce
│   │   ├── LightPlacementAssistant.tsx  # Assistant interactif « Où placer mes plantes ? » (Mi-ombre / Indirecte / Plein soleil)
│   │   ├── PlantAvatar.tsx            # Photo utilisateur ou illustration botanique dédiée
│   │   ├── PlantDetailModal.tsx       # Fiche plante + Fiche d'entretien interactive (lazy-loadé)
│   │   ├── PlantFormModal.tsx         # Création/édition de fiche + sélecteur d'espèce (lazy-loadé)
│   │   ├── PlantQuickGauges.tsx       # Jauges rapides eau/lumière/humidité/sécurité (full & micro)
│   │   ├── PlantsView.tsx             # Mon herbier 2→4 col, filtres par pièce, Liste, Récap, Guide SOS (lazy-loadé)
│   │   ├── PotModals.tsx              # Formulaires articles, rempotages et finalisation « Fait »
│   │   ├── PotsView.tsx               # Atelier pots : Rempotages, Inventaire stock, Achats groupés (lazy-loadé)
│   │   ├── QuickTourModal.tsx         # Mode « Tournée express » plante par plante avec jauge de progression
│   │   ├── SettingsModal.tsx          # Synchro Firebase, Export/Import JSON, Guide Safari iPhone (lazy-loadé)
│   │   ├── TodayView.tsx              # Écran principal « Aujourd’hui », Pulse 3 rythmes & Humide +2 j (synchrone)
│   │   └── WeekStrip.tsx              # Frise interactive 7 jours + tiroir inline des vérifications du jour
│   ├── data/
│   │   ├── careGuides.ts              # Encyclopédie botanique 18 espèces + métriques structurées
│   │   ├── careRoutines.ts            # Routines hebdo/saisonnières dynamiques
│   │   ├── sosDiagnostics.ts          # Catalogue de diagnostic SOS par symptôme
│   │   └── starterPlants.ts           # 5 fiches préchargées modifiables
│   ├── db/
│   │   └── storage.ts                 # Couche IndexedDB transactionnelle + recalcul des dates
│   ├── firebase/
│   │   ├── client.ts                  # Initialisation Firebase App, Auth et Firestore offline
│   │   ├── cloudSync.ts               # Bootstrap 1re synchro, onSnapshot temps réel, écritures miroir
│   │   └── cloudSyncHelpers.ts        # Résolution de conflits non destructive & fusion de snapshots
│   ├── hooks/
│   │   ├── useCloudSync.ts            # État réseau, Auth, résolution conflits & cache ObjectURL photos
│   │   ├── useModalHistory.ts         # Pile d'historique navigateur pour fermer les modales au bouton Retour
│   │   ├── usePlantsApp.ts            # État local-first IndexedDB, mutations optimistes & Undo
│   │   └── useToast.ts                # Notifications temporisées avec action Annuler
│   ├── styles/app.css                 # Tokens CSS « Herbier Doux », mobile-first iPhone 12 + breakpoints PC
│   ├── types/models.ts                # Contrats TypeScript partagés
│   ├── utils/                         # dates.ts, photos.ts, backup.ts, clipboard.ts, labels.ts, viewHelpers.ts, lightPlacement.ts, editorial.ts
│   ├── App.tsx                        # Orchestrateur d'état local-first + Suspense/lazy + prefetch idle
│   └── main.tsx                       # Montage React + enregistrement Service Worker prod
├── firebase.json                      # Config Firestore (eur3) + Auth providers
├── firestore.rules                    # Règles strictes par propriétaire (/users/{userId}/...)
├── firestore.indexes.json
├── vercel.json                        # Headers Cache-Control sur sw.js et manifest.webmanifest
└── vite.config.ts                     # Build Vite 8 / Rolldown codeSplitting + métadonnées Git + sw.js
```

## 3. Modèle de données (IndexedDB & Firestore `/users/{uid}/...`)
Toutes les collections sont strictement isolées sous `/users/{userId}/` (accès réservé à `request.auth.uid == userId`, vérifié par `firestore.rules`) :
- `plants/{plantId}` : `Plant` (nom, botanique, emplacement, lumière, critère, `classic|reservoir`, intervalle, diamètre, notes, `nextCheckDate`, `lastWateredDate`, `lastReservoirFillDate`, `lastCheckedDate`, `archived`)
- `events/{eventId}` : `PlantEvent` (`watered | soil_humid | reservoir_filled | repotted`, `date`, `postponedDays`, `nextCheckDateAfter`, `note`, `repottingPlanId`, `newPotDiameterCm`)
- `potItems/{itemId}` : `PotItem` (`grow_pot | cache_pot | saucer`, `diameterCm`, `quantity`, `to_buy | available | used`, `plantId`, `usedByRepottingId`)
- `repottings/{repottingId}` : `RepottingPlan` (`plantId`, `currentPotInfo`, `targetDiameterCm`, `neededItemsNote`, `linkedItemIds`, `plannedDate`, `completedDate`, `to_prepare | ready | done`)
- `photos/{photoId}` : en local `Blob` dans IndexedDB ; dans Firestore `{ id, mimeType, dataUrl, updatedAt }` compressé (`≤ 760 px`, JPEG, `< 850 Ko`) pour fonctionner sur le plan gratuit Spark
- `meta/{metaKey}` : préférences locales/utilisateur (`starterBannerDismissed`, `syncedUid`)

## 4. Architecture de synchronisation (Local-First)
1. Chaque écriture s’enregistre **d’abord dans IndexedDB** (latence 0 ms, 100 % hors ligne).
2. Si l’utilisateur est connecté à Firebase, l’écriture est **mirorée vers Firestore** (avec file hors ligne intégrée au SDK).
3. À la connexion sur un nouvel appareil, `ensureCloudInitialized` détecte les conflits sans écrasement silencieux (`merge` / `use_cloud` / `use_local`), puis `subscribeToCloudData` (`onSnapshot`) synchronise en temps réel et met à jour IndexedDB en miroir.

## 5. Découpage bundle & mode hors ligne PWA
- **Vendors découpés (`vite.config.ts` → `build.rolldownOptions.output.codeSplitting.groups`) :** `firebase-core`, `firebase-auth`, `firebase-firestore`, `react-vendor`, `icons-vendor` — tous sous la limite de 500 Ko (zéro warning au build).
- **Chargement différé (`React.lazy` + `<Suspense>`) :** `TodayView` et `ActionModals` restent synchrones pour une réactivité immédiate au premier écran ; `PlantsView`, `PotsView`, `PlantDetailModal`, `PlantFormModal`, `SettingsModal` et `CareAccordions` sont découpés en chunks dynamiques avec montage conditionnel des modales et préchargement discret en `requestIdleCallback` (avec repli `setTimeout`) + survol/focus.
- **Précache intégral (`dist/sw.js`) :** le plugin `mesPlantesPwaPlugin` ajoute automatiquement tous les fichiers du `bundle` (entrée, vendors, chunks lazy et CSS) dans `PRECACHE_URLS`, garantissant le fonctionnement 100 % hors ligne sur chaque onglet et modale.

## 6. Variables d’environnement (facultatives)
La configuration publique client Firebase Web est intégrée dans `src/firebase/client.ts` avec surcharge possible via `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`. Aucun secret serveur n’est exposé côté client.
