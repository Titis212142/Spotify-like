# 🚀 Guide de démarrage rapide

## Installation en 3 étapes

### 1. Installer les dépendances

```bash
npm run install-all
```

### 2. Configurer Spotify API

Créez un fichier `.env` à la racine avec :

```env
PORT=5000
CLIENT_URL=http://localhost:3000
SPOTIFY_CLIENT_ID=votre_client_id
SPOTIFY_CLIENT_SECRET=votre_client_secret
```

📖 **Besoin d'aide ?** Voir [ENV_SETUP.md](./ENV_SETUP.md) pour obtenir vos credentials Spotify.

### 3. Lancer l'application

```bash
npm run dev
```

L'application sera disponible sur :
- Frontend : http://localhost:3000
- Backend : http://localhost:5000

## Utilisation

1. **Créer une session** : Entrez votre nom et laissez l'ID de session vide
2. **Partager l'ID** : Copiez l'ID de session affiché et partagez-le avec votre ami
3. **Rejoindre** : Votre ami entre son nom et l'ID de session
4. **Jouer** : Recherchez des musiques et ajoutez-les à la file d'attente !

## ⚠️ Note importante

L'API Spotify gratuite ne permet pas de jouer des musiques complètes. L'application utilise :
- Les previews de 30 secondes quand disponibles
- Des liens vers Spotify pour les autres musiques

Pour la lecture complète, vous devrez intégrer le Spotify Web Playback SDK (nécessite Spotify Premium).

## 🐛 Problèmes courants

**Erreur de recherche Spotify** : Vérifiez que vos credentials sont corrects dans `.env`

**Le client ne se connecte pas** : Vérifiez que le serveur tourne sur le port 5000

**Les musiques ne jouent pas** : C'est normal, utilisez les previews ou intégrez le Spotify Web Playback SDK
