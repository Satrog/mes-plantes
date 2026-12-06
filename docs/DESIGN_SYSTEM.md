# Design System — « Mes plantes » (`DESIGN_SYSTEM.md`)

> Statut : `Actif (V3 — Serre de Nuit : Émeraude & Cuivre + mode clair)` — Implémenté dans `index.html`, `src/styles/app.css` et `src/styles/theme-serre-nuit.css`

## 1. Direction visuelle
- **Thème par défaut (« Serre de Nuit — Émeraude & Cuivre ») :** Mode sombre botanique profond (`#0D1512`), cartes *Verre & Botanique* (`#15211C`) avec liseré lumineux, vert chlorophylle (`#34D399` / `#2EB886`), cuivre-terracotta (`#F07144`) pour les alertes, or-miel (`#F5B942`) pour les repères, sarcelle (`#2DD4BF`) pour la réserve et l’Atelier pots, halos d’ambiance par onglet et barre de navigation mobile flottante en pilule.
- **Mode clair optionnel (`html[data-theme="light"]`) :** Palette parchemin chaud (`#F6F1E7`), surfaces `#FFFDF8`, vert canopée `#1E4D3B`, basculable en 1 tap depuis l’en-tête ou `SettingsModal` (`useTheme`, persisté dans `localStorage`).
- **Mobile-first (`360px` / `390×844`) :** Zéro défilement horizontal, cibles tactiles `≥ 44×44 px` sur tous les contrôles interactifs, champs `16 px` (anti-zoom iOS Safari), grilles `.form-grid-2` empilées sous `420 px`, respect de `env(safe-area-inset-*)`, barre de navigation flottante à une main.
- **Adaptation ordinateur (`≥ 768 px` / `≥ 1080 px`) :** Conteneur centré `max-width: 1120 px`, navigation en haut dans l’en-tête, grilles 2 à 4 colonnes, modales centrées (`680 px`) avec blocs d’entretien 2×2.
- **Accessibilité (WCAG AA+) :** Contrastes vérifiés en sombre (`--text-muted` `#93ABA0` ≥ 6.5:1) et en clair (`#5B6760` ≥ 4.5:1), encre foncée `#061A13` / `#160904` sur accents lumineux en sombre, `:focus-visible` global, hiérarchie `h1 → h2 → h3`, `BottomSheet` focus trap + `Escape`, et support `@media (prefers-reduced-motion: reduce)`.

## 2. Tokens de couleurs (`src/styles/theme-serre-nuit.css` & `src/styles/app.css`)
- **Serre de Nuit (défaut) :** `--bg: #0D1512`, `--surface: #15211C`, `--text: #EEF5F0`, `--text-secondary: #BDD0C4`, `--text-muted: #93ABA0`, `--green: #2EB886`, `--leaf: #34D399`, `--terracotta: #F07144`, `--honey/--amber: #F5B942`, `--teal: #2DD4BF`.
- **Mode clair (`data-theme="light"`) :** `--bg: #F6F1E7`, `--surface: #FFFDF8`, `--text: #1C2420`, `--text-secondary: #4D5953`, `--text-muted: #5B6760`, `--green: #1E4D3B`, `--terracotta: #A84A24`, `--amber: #7C4F15`, `--teal: #1D5B61`.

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
