# Design System — « Mes plantes » (`DESIGN_SYSTEM.md`)

> Statut : `Actif (V1.2)` — Implémenté dans `src/styles/app.css`

## 1. Direction visuelle
- **Ton et style :** Sobre, chaleureux et éditorial botanique (esprit herbier moderne) ; fond crème papier, vert forêt profond, accents terre cuite pour l’attention (« À vérifier ») et vert d’eau doux pour les pots à réserve.
- **Mobile-first iPhone 12 (`390×844`) :** Zéro défilement horizontal, cibles tactiles `≥ 44 px`, champs `16 px` (anti-zoom iOS Safari), respect de `env(safe-area-inset-*)`, navigation principale en bas à une main.
- **Adaptation ordinateur (`≥ 768 px` / `≥ 1080 px`) :** Conteneur centré `max-width: 1120 px`, navigation en haut dans l’en-tête, grilles 2 à 4 colonnes, modales centrées (`680 px`) avec blocs d’entretien 2×2.
- **Accessibilité :** Contraste élevé WCAG AA+, rôles ARIA (`tablist`, `dialog`, `status`, `aria-expanded`), focus visible.

## 2. Tokens de couleurs (`src/styles/app.css`)
- **Fond principal (`--bg`) :** `#F7F3EC` (crème chaleureux)
- **Surfaces (`--surface` / `--surface-tint` / `--surface-muted`) :** `#FFFDF9` / `#F3EEE4` / `#EFE9DD`
- **Bordures (`--border` / `--border-strong`) :** `#E3DAC8` / `#D3C6AF`
- **Texte (`--text` / `--text-secondary` / `--text-muted`) :** `#1C2420` / `#535F59` / `#727D77`
- **Primaire botanique (`--green` / `--green-hover` / `--green-soft`) :** `#1F4E3D` / `#173C2F` / `#E6F0EB`
- **Pot à réserve (`--teal` / `--teal-soft`) :** `#1D5B61` / `#E4F0F1`
- **Attention / À vérifier (`--terracotta` / `--terracotta-soft`) :** `#A34924` / `#FAEAE2`
- **Danger (`--danger` / `--danger-soft`) :** `#A5302A` / `#FCEBEA`

## 3. Typographie, Rayons & Breakpoints
- **Titres marque (`--font-display`) :** `'New York', 'Iowan Old Style', Georgia, serif` (`24 px` mobile / `26 px` desktop)
- **Interface & corps (`--font-sans`) :** `-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Roboto, sans-serif` (`15 px` base, `16 px` inputs)
- **Micro-titres fiches d’entretien :** Majuscules soulignées (`12 px`, `800`, `letter-spacing: 0.06em`)
- **Rayons :** `--radius-sm: 10px`, `--radius-md: 16px`, `--radius-lg: 22px`, pilules `999px`
- **Breakpoints :** Mobile `< 768px` (iPhone 12 : `390×844`) · Tablette/PC `≥ 768px` · Grand écran `≥ 1080px`

## 4. Composants & Visuels disponibles
- [x] `BottomSheet` (tiroir bas sur mobile, modale centrée sur desktop)
- [x] `PlantAvatar` + `BotanicalLeafArtwork` (5 silhouettes SVG sur mesure + générique)
- [x] `CareSpotIllustration` (4 illustrations éditoriales Exposition / Arrosage / Rempotage / Engrais)
- [x] `CareAccordions` (accordéons vert forêt & terre cuite *Au quotidien* / *SOS*)
- [x] Boutons (`.btn-primary`, `.btn-secondary`, `.btn-teal`, `.btn-danger`, `.btn-ghost`), badges (`.chip`), barre de recherche pilule (`.search-pill-input`), contrôles segmentés (`.segmented`), toast avec annulation (`.toast`)
