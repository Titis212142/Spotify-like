# 🎵 Fonctionnalités de Spotify Jam

## Fonctionnalités principales

### 🔍 Recherche de musiques
- Recherche en temps réel via l'API Spotify
- Affichage des résultats avec :
  - Titre de la chanson
  - Artiste(s)
  - Album
  - Pochette d'album
  - Durée
- Ajout direct à la file d'attente depuis les résultats

### 🎶 File d'attente partagée
- File d'attente visible par tous les participants
- Ajout de musiques par n'importe quel utilisateur
- Affichage de qui a ajouté chaque musique
- Retrait de musiques (sauf la musique en cours)
- Indication visuelle de la musique en cours de lecture
- Numérotation automatique des musiques

### ⚡ Synchronisation en temps réel
- **Lecture synchronisée** : Tous les utilisateurs entendent la même musique au même moment
- **Contrôles synchronisés** : Play/Pause affecte tous les participants
- **Synchronisation du temps** : Le curseur de progression est synchronisé
- **Changement de piste** : Passage à la piste suivante synchronisé
- **Volume partagé** : Le volume est synchronisé (optionnel)

### 🎮 Contrôles de lecture
- **Play/Pause** : Contrôle la lecture pour tous
- **Suivant** : Passe à la piste suivante
- **Barre de progression** : Cliquez pour naviguer dans la piste
- **Volume** : Contrôle du volume avec slider
- **Mute/Unmute** : Activer/désactiver le son

### 👥 Gestion des utilisateurs
- Affichage de tous les utilisateurs connectés
- Indication de l'utilisateur actuel
- Notification quand un utilisateur rejoint/quitte
- Compteur d'utilisateurs en temps réel

### 🎨 Interface utilisateur
- Design moderne avec glassmorphism
- Interface responsive (mobile, tablette, desktop)
- Animations fluides
- Thème sombre avec gradients
- Icônes intuitives

## Options et fonctionnalités avancées

### Sessions de jam
- **Création de session** : Créez une nouvelle session avec un ID unique
- **Rejoindre une session** : Rejoignez une session existante avec son ID
- **Partage d'ID** : Partagez facilement l'ID de session avec vos amis
- **Nettoyage automatique** : Les sessions inactives sont supprimées après 24h

### Gestion de la file d'attente
- **Ordre FIFO** : Premier ajouté, premier joué
- **Retrait sélectif** : Retirez n'importe quelle musique (sauf celle en cours)
- **Affichage détaillé** : Voir toutes les informations de chaque piste
- **Pochette d'album** : Affichage des pochettes pour chaque musique

### Synchronisation
- **Temps réel** : Utilisation de WebSockets (Socket.io) pour une synchronisation instantanée
- **Tolérance aux déconnexions** : Reconnexion automatique
- **État partagé** : Tous les utilisateurs voient le même état

## Limitations actuelles

### API Spotify
- ⚠️ L'API Spotify gratuite ne permet pas de jouer des musiques complètes
- Seules les previews de 30 secondes sont disponibles pour certaines musiques
- Pour les autres, un lien vers Spotify s'ouvre dans un nouvel onglet

### Solutions possibles
1. **Spotify Web Playback SDK** : Nécessite un compte Spotify Premium
2. **YouTube API** : Alternative pour la lecture complète
3. **Autres services** : SoundCloud, Deezer, etc.

## Améliorations futures possibles

- [ ] Intégration Spotify Web Playback SDK
- [ ] Chat en temps réel
- [ ] Historique des sessions
- [ ] Sauvegarde de playlists
- [ ] Mode sombre/clair
- [ ] Notifications push
- [ ] Partage sur les réseaux sociaux
- [ ] Statistiques d'écoute
- [ ] Recommandations de musiques
- [ ] Filtres de recherche avancés
- [ ] Tri de la file d'attente (drag & drop)
- [ ] Répétition et shuffle
- [ ] Égaliseur audio
- [ ] Sous-titres/paroles synchronisées

## Configuration

Toutes les options sont configurables via le fichier `.env` :
- Port du serveur
- URL du client
- Credentials Spotify API

Voir [ENV_SETUP.md](./ENV_SETUP.md) pour plus de détails.
