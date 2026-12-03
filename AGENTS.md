# Règles globales du projet « Mes plantes »

Ce fichier active automatiquement les règles de l’équipe multi-agents Antigravity pour tout le dépôt `mes-plantes`.

Voir et appliquer systématiquement `.agent/rules/global-rules.md` :
- Toujours lire `docs/ARCHITECTURE.md` et `docs/TASKS.md` avant toute modification de code (et `docs/DESIGN_SYSTEM.md` pour toute tâche UI).
- Respecter le périmètre de chaque rôle (`01-architect` à `06-seo-copy`) et mettre à jour `docs/TASKS.md` à la fin de chaque tâche.
- Ne jamais commiter de secret ; toute modification de `firestore.rules` doit passer par les règles de sécurité strictes par propriétaire (`/users/{userId}/...`).
- Préserver la compatibilité mobile-first **iPhone 12 (`390×844`)** (zéro défilement horizontal, PWA hors ligne) et le rendu responsive PC (`≥ 768 px`).
