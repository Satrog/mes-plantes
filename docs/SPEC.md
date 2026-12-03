# Spécification Produit — « Mes plantes » (`SPEC.md`)

> Statut : `En production (V1.2)` — Déployé sur https://mes-plantes-tan.vercel.app

## 1. Objectif du site
- **Concept :** Application personnelle en français pour suivre les plantes d’appartement au quotidien, savoir lesquelles vérifier aujourd’hui, organiser leur placement selon la lumière, consulter leur fiche d’entretien et préparer les achats de pots et rempotages.
- **Public cible :** Usage personnel (Paul), conçu d’abord pour **iPhone 12 (`390×844`)** en PWA installée via Safari (*Partager → Sur l’écran d’accueil*), avec mise en page responsive confortable sur **ordinateur (`≥ 768 px`)**.
- **Proposition de valeur :** Rappels centrés sur la **vérification du terreau** (jamais d’arrosage imposé par le calendrier seul), 100 % fonctionnel **hors ligne** (IndexedDB + Service Worker), avec **synchronisation cloud optionnelle PC ↔ iPhone** via Firebase.

## 2. Fonctionnalités en place (V1.2)
- [x] **Écran « Aujourd’hui »** : section *Terreau à vérifier* puis *Prochaines vérifications*, actions rapides *Arrosée*, *Terreau encore humide* (report sans modifier le dernier arrosage), *Réserve remplie* (pots à réserve), choix de date au premier contrôle, annulation immédiate (Undo) et correction d’événement daté.
- [x] **Écran « Plantes »** : 5 fiches préchargées modifiables (*Plante ZZ*, *Maranta ‘Lemon Lime’*, *Kalanchoé blanc*, *Anthurium cristal*, *Philodendron ‘Brasil’*), vue **Herbier** (grille 2→4 colonnes avec illustrations botaniques SVG sur mesure ou photos personnelles) / **Liste**, recherche instantanée, filtres rapides (*À vérifier*, *Débutant*, *Pet-friendly*, *À réserve*, *Archivées*), vue **Récap tableau** copiable, **Fiche d’entretien** illustrée (*Exposition*, *Arrosage*, *Rempotage*, *Engrais*, *Identité botanique*) et **Guide SOS** (*Ta plante au quotidien* + *Que se passe-t-il ?*).
- [x] **Écran « Pots et rempotages »** : inventaire (*Pots de culture*, *Cache-pots*, *Soucoupes*), rempotages (*À préparer*, *Prêt*, *Fait* avec mise à jour automatique du diamètre, de l’historique et consommation des articles réservés), et liste d’achats regroupée par type et diamètre copiable en un geste.
- [x] **PWA, hors ligne & synchro cloud** : IndexedDB local, export/import JSON validé (avec photos et confirmation), synchronisation temps réel Firebase Auth (e-mail + Google) + Firestore (`/users/{uid}/...`), affichage de l’heure/minute du dernier commit Git (`Europe/Paris`).

## 3. Hors périmètre actuel (pistes V2+)
- Notifications push natives iOS (les rappels restent volontairement dans l’écran *Aujourd’hui*).
- Partage multi-utilisateurs (données strictement privées par utilisateur).
- Saisie de nouvelles fiches d’entretien personnalisées par espèce au-delà des guides intégrés.

## 4. Arborescence des écrans et parcours clés
| Onglet / Vue | Rôle | Accès | Action principale |
| :--- | :--- | :--- | :--- |
| `Aujourd’hui` | Tableau de bord quotidien du terreau | Local + Cloud privé | Valider *Arrosée*, *Terreau encore humide* ou *Réserve remplie* |
| `Plantes` (`Fiches` / `Récap` / `Guide SOS`) | Herbier, fiches complètes, historique, guide d’entretien | Local + Cloud privé | Ajouter/modifier une fiche, photo, consulter l’entretien ou copier le récap |
| `Pots` (`Rempotages` / `Inventaire` / `Achats`) | Préparation des rempotages et achats | Local + Cloud privé | Préparer/valider un rempotage, gérer les pots, copier la liste d’achats |
| Modale `Synchro, sauvegarde & iPhone` | Compte cloud Firebase, export/import JSON, guide Safari | Local + Cloud privé | Connecter la synchro PC ↔ iPhone, sauvegarder ou restaurer |
