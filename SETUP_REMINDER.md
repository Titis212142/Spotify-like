# ⚠️ Configuration requise

## Spotify API - Configuration nécessaire

Pour utiliser la fonctionnalité de recherche de musiques, vous devez configurer vos credentials Spotify.

### Étape 1 : Créer le fichier .env

Créez un fichier `.env` à la **racine du projet** (même niveau que `package.json`) :

```env
PORT=5000
CLIENT_URL=http://localhost:3000
SPOTIFY_CLIENT_ID=votre_client_id_ici
SPOTIFY_CLIENT_SECRET=votre_client_secret_ici
```

### Étape 2 : Obtenir vos credentials Spotify

1. Allez sur [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Connectez-vous avec votre compte Spotify
3. Cliquez sur **"Create an app"**
4. Remplissez le formulaire :
   - **App name** : "Spotify Jam" (ou le nom de votre choix)
   - **App description** : Description de votre choix
   - **Website** : `http://localhost:3000` (pour le développement)
   - **Redirect URI** : `http://localhost:3000/callback` (optionnel)
5. Acceptez les conditions d'utilisation
6. Sur la page de votre app :
   - **Client ID** : Copiez-le dans `SPOTIFY_CLIENT_ID`
   - **Client Secret** : Cliquez sur "View client secret" et copiez-le dans `SPOTIFY_CLIENT_SECRET`

### Étape 3 : Redémarrer le serveur

Après avoir créé le fichier `.env` avec vos credentials :

```bash
# Arrêtez le serveur (Ctrl+C)
# Puis redémarrez :
npm run dev
```

### Vérifier la configuration

Pour vérifier que tout est bien configuré :

```bash
npm run check-env
```

Vous devriez voir :
```
✅ SPOTIFY_CLIENT_ID: Configuré
✅ SPOTIFY_CLIENT_SECRET: Configuré
```

## ⚠️ Important

- Le fichier `.env` est déjà dans `.gitignore` - vos credentials ne seront pas partagés
- Ne partagez jamais vos credentials publiquement
- Les credentials sont nécessaires uniquement pour la recherche de musiques
- L'application fonctionne sans credentials, mais la recherche ne sera pas disponible

## Besoin d'aide ?

Consultez [ENV_SETUP.md](./ENV_SETUP.md) pour des instructions détaillées avec captures d'écran.
