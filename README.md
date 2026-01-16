# 🎵 Spotify Jam

Une application web pour écouter de la musique en synchronisation avec vos amis, similaire à Spotify. Créez une session de jam, invitez vos amis, et profitez d'une expérience musicale partagée en temps réel.

## ✨ Fonctionnalités

- 🔍 **Recherche Spotify** : Recherchez et découvrez des millions de musiques
- 🎶 **File d'attente partagée** : Ajoutez des musiques que vous et vos amis pouvez voir et modifier
- ⚡ **Synchronisation en temps réel** : La lecture est synchronisée pour tous les participants
- 🎮 **Contrôles partagés** : Play, pause, suivant, volume - tout est synchronisé
- 👥 **Multi-utilisateurs** : Plusieurs personnes peuvent rejoindre la même session
- 🎨 **Interface moderne** : Design élégant et responsive

## 🚀 Installation

### Prérequis

- Node.js (v14 ou supérieur)
- npm ou yarn
- Un compte Spotify Developer (pour les credentials API)

### Configuration Spotify API

1. Allez sur [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Créez une nouvelle application
3. Copiez votre `Client ID` et `Client Secret`
4. Créez un fichier `.env` à la racine du projet :

```env
PORT=5000
CLIENT_URL=http://localhost:3000
SPOTIFY_CLIENT_ID=votre_client_id
SPOTIFY_CLIENT_SECRET=votre_client_secret
```

### Installation des dépendances

```bash
# Installer toutes les dépendances (backend + frontend)
npm run install-all

# Ou manuellement :
npm install
cd client && npm install
```

## 🎯 Utilisation

### Démarrer l'application

```bash
# Démarrer le serveur et le client en même temps
npm run dev

# Ou séparément :
npm run server  # Backend sur http://localhost:5000
npm run client  # Frontend sur http://localhost:3000
```

### Comment utiliser

1. **Créer une session** :
   - Entrez votre nom
   - Laissez le champ "ID de session" vide pour créer une nouvelle session
   - Cliquez sur "Créer une session"
   - Notez l'ID de session affiché

2. **Rejoindre une session** :
   - Entrez votre nom
   - Entrez l'ID de session partagé par votre ami
   - Cliquez sur "Rejoindre"

3. **Ajouter des musiques** :
   - Utilisez la barre de recherche pour trouver des musiques
   - Cliquez sur "Ajouter" pour ajouter une musique à la file d'attente

4. **Contrôler la lecture** :
   - Utilisez les boutons play/pause pour contrôler la lecture
   - Tous les participants voient les mêmes contrôles synchronisés
   - Ajustez le volume avec le bouton volume

## 📝 Notes importantes

### Limitations de l'API Spotify

⚠️ **Important** : L'API Spotify gratuite ne permet pas de jouer des musiques complètes. Cette application utilise :

- **Preview URLs** : Pour les musiques qui ont un extrait de 30 secondes disponible
- **Liens externes** : Pour les autres musiques, un lien vers Spotify s'ouvre dans un nouvel onglet

Pour jouer des musiques complètes, vous devriez :
- Utiliser le **Spotify Web Playback SDK** (nécessite un compte Spotify Premium)
- Ou intégrer une alternative comme YouTube API

### Améliorations possibles

- [ ] Intégration Spotify Web Playback SDK pour la lecture complète
- [ ] Authentification utilisateur
- [ ] Historique des sessions
- [ ] Chat en temps réel
- [ ] Partage de playlists
- [ ] Mode sombre/clair
- [ ] Notifications pour les nouveaux ajouts

## 🛠️ Technologies utilisées

- **Backend** :
  - Node.js / Express
  - Socket.io (synchronisation en temps réel)
  - Spotify Web API

- **Frontend** :
  - React
  - Socket.io Client
  - React Icons
  - CSS moderne avec gradients et glassmorphism

## 📄 Licence

MIT

## 🤝 Contribution

Les contributions sont les bienvenues ! N'hésitez pas à ouvrir une issue ou une pull request.

---

Fait avec ❤️ pour partager la musique avec vos amis
