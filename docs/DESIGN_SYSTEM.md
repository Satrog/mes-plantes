# Design System — « Mes plantes » (`DESIGN_SYSTEM.md`)

> Statut : `Actif (V1.3 — Herbier Doux & Lumière Naturelle)` — Implémenté dans `index.html` et `src/styles/app.css`

## 1. Direction visuelle
- **Ton et style (« Herbier Doux & Lumière Naturelle ») :** Sobre, organique et éditorial botanique ; papier parchemin chaud avec léger halo solaire (`radial-gradient`), vert canopée profond, feuillage vivant, sauge douce et accents terre cuite pour l’attention (« À vérifier »).
- **Mobile-first (`360px` / `390×844`) :** Zéro défilement horizontal, cibles tactiles `≥ 44×44 px` sur tous les contrôles interactifs, champs `16 px` (anti-zoom iOS Safari), bande de filtres horizontale fluide sur mobile, grilles `.form-grid-2` empilées sous `420 px`, respect de `env(safe-area-inset-*)`, navigation principale en bas à une main.
- **Adaptation ordinateur (`≥ 768 px` / `≥ 1080 px`) :** Conteneur centré `max-width: 1120 px`, navigation en haut dans l’en-tête, grilles 2 à 4 colonnes, modales centrées (`680 px`) avec blocs d’entretien 2×2.
- **Accessibilité (WCAG AA+) :** Contrastes vérifiés (`--text-muted` `#5B6760` ≥ 4.5:1 sur `#F6F1E7` et `#FFFDF8`), `:focus-visible` global, hiérarchie de titres `h1 → h2 → h3`, boutons natifs, `BottomSheet` avec focus initial, focus trap (`Tab` / `Shift+Tab`), fermeture `Escape` sur la modale supérieure, restauration du focus, verrouillage de scroll compté, et support `@media (prefers-reduced-motion: reduce)`.

## 2. Tokens de couleurs (`src/styles/app.css`)
- **Fond principal (`--bg`) :** `#F6F1E7` (parchemin chaud)
- **Surfaces (`--surface` / `--surface-tint` / `--surface-muted`) :** `#FFFDF8` / `#F1ECE0` / `#EBE4D5`
- **Bordures (`--border` / `--border-strong` / `--moss-border`) :** `#E2DACB` / `#CEC3AE` / `#C5D8CB`
- **Texte (`--text` / `--text-secondary` / `--text-muted`) :** `#1C2420` / `#4D5953` / `#5B6760` (contraste AA ≥ 4.5:1)
- **Primaire botanique (`--green` / `--green-hover` / `--leaf` / `--sage-soft`) :** `#1E4D3B` / `#163B2D` / `#3D7A5A` / `#E5EFE8`
- **Pot à réserve (`--teal` / `--teal-soft`) :** `#1D5B61` / `#E4F0F1`
- **Attention / À vérifier (`--terracotta` / `--terracotta-soft`) :** `#A84A24` / `#FBECE4`
- **Cette semaine / J+1→J+7 (`--amber` / `--amber-soft` / `--amber-border`) :** `#7C4F15` / `#FBF4E4` / `#E6CFA3` (contraste AA+ 6.43:1)
- **Danger (`--danger` / `--danger-soft`) :** `#A5302A` / `#FCEBEA`
- **Ombres organiques (`--shadow-sm` / `--shadow-md`) :** `0 2px 10px rgba(30, 50, 38, 0.045)` / `0 10px 28px rgba(30, 50, 38, 0.1)`

## 3. Typographie, Rayons & Breakpoints
- **Titres & noms botaniques (`--font-display`) :** `'Fraunces', 'New York', 'Iowan Old Style', Georgia, 'Times New Roman', serif` (chargée via Google Fonts `display=swap` avec repli hors ligne natif) — appliquée à `.app-brand`, `.sheet-title`, `.section-title`, `.empty-state h2/h3`, `.plant-detail-name`, `.plant-name`, `.botanical-tile-name` et `.upcoming-row-name`.
- **Interface & corps (`--font-sans`) :** `-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Roboto, sans-serif` (`15 px` base, `16 px` inputs).
- **Micro-titres fiches d’entretien :** Majuscules soulignées (`12 px`, `800`, `letter-spacing: 0.06em`).
- **Rayons :** `--radius-sm: 10px`, `--radius-md: 16px`, `--radius-lg: 22px`, pilules `999px`.
- **Breakpoints :** Étroit `≤ 420px` · Mobile `< 768px` · Tablette/PC `≥ 768px` · Grand écran `≥ 1080px`.

## 4. Composants & Visuels disponibles
- [x] `BottomSheet` (tiroir bas sur mobile, modale centrée sur desktop, focus trap, `Escape`, restauration du focus et scroll lock)
- [x] `PlantAvatar` + `BotanicalLeafArtwork` (18 illustrations SVG botaniques multicouches par espèce + repli `onError`)
- [x] `CareSpotIllustration` (4 illustrations éditoriales Exposition / Arrosage / Rempotage / Engrais)
- [x] `CareAccordions` + `InteractiveSosDiagnostic` + `CareRhythmChecklist` (diagnostic SOS guidé 1–2 taps et checklists de rythmes dynamiques)
- [x] `PlantQuickGauges` (`full` dans `PlantDetailModal` et `micro` eau/lumière dans les tuiles Herbier)
- [x] Mon herbier compact (`.herbier-controls` grille 2 rangées mobile / barre unifiée desktop), pilules de filtres par pièce réelle (`.filter-pill-room` avec icône `MapPin` et compteur), et tuiles Herbier 3 états scannables (*À vérifier* `--terracotta`, *Cette semaine* `--amber`, *Tranquille* `--green-soft`)
- [x] Atelier pots sans doublon : Rempotages séparés (*Prêts* / *À préparer* / *Terminés* replié) avec bandeau statut matériel (`.repotting-material-banner`), Inventaire centré stock (*Disponibles* + lien discret vers *Achats* + *Utilisés* replié), et bandeau rempotage actif dans `PlantDetailModal` (`.detail-repotting-banner`)
- [x] Sélecteur d’espèce visuel (`.illustration-picker`) dans `PlantFormModal`
- [x] Liste compacte *Prochaines vérifications* (`.upcoming-row`) dans `TodayView` avec micro-interaction douce d’arrosage
- [x] Boutons (`.btn-primary`, `.btn-secondary`, `.btn-teal`, `.btn-danger`, `.btn-ghost`), badges (`.chip`, `.chip-week`), barre de recherche pilule (`.search-pill-input`), contrôles segmentés (`.segmented`), toast avec annulation (`.toast`)
