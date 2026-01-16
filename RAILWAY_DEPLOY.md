# Guide de déploiement sur Railway.app

## Prérequis

1. Compte GitHub avec votre code poussé
2. Compte Railway.app (gratuit) : https://railway.app

## Étapes de déploiement

### 1. Créer un compte Railway

- Allez sur https://railway.app
- Cliquez sur "Login" → "Start a New Project"
- Connectez-vous avec GitHub

### 2. Déployer le Backend

#### Étape 1 : Créer le service backend

1. Dans Railway, cliquez sur "New Project"
2. Sélectionnez "Deploy from GitHub repo"
3. Choisissez votre repository
4. Railway détecte automatiquement Node.js

#### Étape 2 : Configurer le service backend

1. Railway va créer un service automatiquement
2. Cliquez sur le service pour le configurer
3. Allez dans l'onglet "Settings" → "Variables"

#### Étape 3 : Ajouter les variables d'environnement

Ajoutez ces variables dans l'onglet "Variables" :

```
NODE_ENV=production
YOUTUBE_API_KEY=votre_cle_api_youtube
CLIENT_URL=https://votre-frontend.up.railway.app
```

**Note :** `CLIENT_URL` sera mis à jour après le déploiement du frontend.

#### Étape 4 : Configurer les commandes de build

Dans l'onglet "Settings" → "Deploy" :

- **Build Command** : `npm install`
- **Start Command** : `npm start`

#### Étape 5 : Obtenir l'URL du backend

1. Allez dans l'onglet "Settings" → "Networking"
2. Cliquez sur "Generate Domain"
3. Copiez l'URL (ex: `https://soundflow-backend.up.railway.app`)

### 3. Déployer le Frontend

#### Étape 1 : Créer un nouveau service

1. Dans votre projet Railway, cliquez sur "+ New"
2. Sélectionnez "GitHub Repo"
3. Choisissez le même repository

#### Étape 2 : Configurer le service frontend

1. Railway va créer un nouveau service
2. Cliquez sur le service
3. Allez dans "Settings" → "Variables"

#### Étape 3 : Ajouter les variables d'environnement

```
REACT_APP_API_URL=https://votre-backend.up.railway.app
```

**Remplacez** `votre-backend.up.railway.app` par l'URL réelle de votre backend.

#### Étape 4 : Configurer les commandes de build

Dans "Settings" → "Deploy" :

- **Build Command** : `cd client && npm install && npm run build`
- **Start Command** : `npx serve -s client/build -l 3000`

**Note :** Il faut installer `serve` pour servir les fichiers statiques.

#### Étape 5 : Ajouter serve comme dépendance

Dans `client/package.json`, ajoutez `serve` :

```json
"dependencies": {
  ...
  "serve": "^14.2.0"
}
```

#### Étape 6 : Obtenir l'URL du frontend

1. Allez dans "Settings" → "Networking"
2. Cliquez sur "Generate Domain"
3. Copiez l'URL (ex: `https://soundflow-frontend.up.railway.app`)

### 4. Mettre à jour les URLs

#### Mettre à jour CLIENT_URL dans le backend

1. Retournez dans le service backend
2. Allez dans "Settings" → "Variables"
3. Mettez à jour `CLIENT_URL` avec l'URL de votre frontend :
   ```
   CLIENT_URL=https://soundflow-frontend.up.railway.app
   ```
4. Le service va redémarrer automatiquement

### 5. Vérifier le déploiement

1. Ouvrez l'URL de votre frontend
2. Testez la connexion au serveur
3. Vérifiez que les WebSockets fonctionnent

## Structure du projet Railway

Votre projet Railway devrait avoir 2 services :

```
📦 SoundFlow Project
├── 🔧 Backend Service
│   ├── URL: https://soundflow-backend.up.railway.app
│   ├── Variables:
│   │   ├── NODE_ENV=production
│   │   ├── YOUTUBE_API_KEY=...
│   │   └── CLIENT_URL=https://soundflow-frontend.up.railway.app
│   └── Commands:
│       ├── Build: npm install
│       └── Start: npm start
│
└── 🎨 Frontend Service
    ├── URL: https://soundflow-frontend.up.railway.app
    ├── Variables:
    │   └── REACT_APP_API_URL=https://soundflow-backend.up.railway.app
    └── Commands:
        ├── Build: cd client && npm install && npm run build
        └── Start: npx serve -s client/build -l 3000
```

## Dépannage

### Le backend ne démarre pas

- Vérifiez les logs dans Railway
- Assurez-vous que `npm start` fonctionne localement
- Vérifiez que toutes les variables d'environnement sont définies

### Le frontend ne se connecte pas au backend

- Vérifiez que `REACT_APP_API_URL` pointe vers la bonne URL
- Vérifiez que `CLIENT_URL` dans le backend correspond à l'URL du frontend
- Vérifiez les logs du backend pour les erreurs CORS

### Les WebSockets ne fonctionnent pas

- Railway supporte nativement les WebSockets
- Vérifiez que les URLs utilisent HTTPS (Railway le fait automatiquement)
- Vérifiez les logs pour les erreurs de connexion

### Erreur "serve: command not found"

- Ajoutez `serve` dans les dépendances du client
- Ou utilisez un autre serveur statique comme `http-server`

## Coûts

- **Gratuit** : $5 de crédits par mois
- **Après épuisement** : L'app s'arrête (mais les données sont conservées)
- **Upgrade** : Plans payants disponibles si nécessaire

## Avantages de Railway

✅ Pas de mise en veille  
✅ Déploiement automatique depuis GitHub  
✅ SSL gratuit  
✅ Support WebSocket natif  
✅ Logs en temps réel  
✅ Variables d'environnement sécurisées  
✅ Facile à utiliser

## Commandes utiles Railway CLI (optionnel)

Si vous installez Railway CLI :

```bash
# Installer Railway CLI
npm i -g @railway/cli

# Se connecter
railway login

# Lier le projet
railway link

# Déployer
railway up

# Voir les logs
railway logs

# Ouvrir les variables
railway variables
```

## Support

- Documentation Railway : https://docs.railway.app
- Discord Railway : https://discord.gg/railway
