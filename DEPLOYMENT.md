# Guide de déploiement - SoundFlow

## Options d'hébergement gratuit recommandées

### 1. **Render.com** (Recommandé) ⭐
- **Gratuit** : Plan gratuit disponible
- **WebSocket** : Support natif des WebSockets
- **Base de données** : PostgreSQL gratuit disponible
- **Limites** : L'app se met en veille après 15 min d'inactivité (se réveille au premier accès)

**Avantages :**
- Facile à configurer
- Support WebSocket natif
- Déploiement automatique depuis GitHub
- SSL gratuit

**Inconvénients :**
- Mise en veille après inactivité (première connexion lente)

**Lien :** https://render.com

---

### 2. **Railway.app**
- **Gratuit** : $5 de crédits gratuits par mois
- **WebSocket** : Support complet
- **Limites** : Après épuisement des crédits, l'app s'arrête

**Avantages :**
- Très facile à utiliser
- Pas de mise en veille
- Déploiement depuis GitHub
- SSL gratuit

**Inconvénients :**
- Crédits limités (mais suffisant pour un usage modéré)

**Lien :** https://railway.app

---

### 3. **Fly.io**
- **Gratuit** : 3 VMs partagées gratuites
- **WebSocket** : Support complet
- **Limites** : 160GB de bande passante par mois

**Avantages :**
- Performance élevée
- Pas de mise en veille
- Déploiement global

**Inconvénients :**
- Configuration plus complexe
- Limite de bande passante

**Lien :** https://fly.io

---

### 4. **Cyclic.sh**
- **Gratuit** : Plan gratuit illimité
- **WebSocket** : Support complet
- **Limites** : Mise en veille après inactivité

**Avantages :**
- Totalement gratuit
- Facile à déployer
- Support Node.js natif

**Inconvénients :**
- Mise en veille après inactivité

**Lien :** https://cyclic.sh

---

## Instructions de déploiement sur Render.com (Recommandé)

### Prérequis
1. Compte GitHub
2. Compte Render.com (gratuit)
3. Votre code poussé sur GitHub

### Étapes

#### 1. Préparer le projet pour le déploiement

Créez un fichier `render.yaml` à la racine du projet :

```yaml
services:
  - type: web
    name: soundflow-backend
    env: node
    buildCommand: npm install
    startCommand: npm run server
    envVars:
      - key: NODE_ENV
        value: production
      - key: PORT
        value: 10000
      - key: CLIENT_URL
        value: https://votre-app-frontend.onrender.com
      - key: YOUTUBE_API_KEY
        sync: false  # À définir dans le dashboard Render
```

#### 2. Modifier le serveur pour Render

Le serveur doit écouter sur le port fourni par Render :

```javascript
const PORT = process.env.PORT || 5000;
```

#### 3. Déployer le backend

1. Connectez-vous à Render.com
2. Cliquez sur "New +" → "Web Service"
3. Connectez votre repository GitHub
4. Configurez :
   - **Name** : soundflow-backend
   - **Environment** : Node
   - **Build Command** : `npm install`
   - **Start Command** : `npm run server`
   - **Plan** : Free

5. Ajoutez les variables d'environnement :
   - `NODE_ENV` = `production`
   - `CLIENT_URL` = URL de votre frontend (à définir après)
   - `YOUTUBE_API_KEY` = Votre clé API YouTube

#### 4. Déployer le frontend

1. Dans Render, créez un nouveau "Static Site"
2. Connectez votre repository
3. Configurez :
   - **Build Command** : `cd client && npm install && npm run build`
   - **Publish Directory** : `client/build`
   - **Environment Variables** :
     - `REACT_APP_API_URL` = URL de votre backend Render (ex: https://soundflow-backend.onrender.com)

#### 5. Mettre à jour CLIENT_URL

Dans le backend Render, mettez à jour `CLIENT_URL` avec l'URL de votre frontend.

---

## Instructions pour Railway.app

### Étapes

1. Créez un compte sur Railway.app
2. Cliquez sur "New Project" → "Deploy from GitHub repo"
3. Sélectionnez votre repository
4. Railway détecte automatiquement Node.js
5. Ajoutez les variables d'environnement :
   - `YOUTUBE_API_KEY`
   - `CLIENT_URL` (sera mis à jour après déploiement du frontend)
6. Railway génère automatiquement une URL

Pour le frontend, créez un deuxième service dans le même projet.

---

## Instructions pour Fly.io

### Installation

```bash
# Installer flyctl
curl -L https://fly.io/install.sh | sh

# Se connecter
fly auth login

# Initialiser l'app
fly launch
```

### Créer fly.toml

```toml
app = "soundflow"
primary_region = "cdg"

[build]
  builder = "paketobuildpacks/builder:base"

[env]
  NODE_ENV = "production"
  PORT = "8080"

[[services]]
  internal_port = 8080
  protocol = "tcp"
  [services.concurrency]
    hard_limit = 25
    soft_limit = 20

  [[services.ports]]
    handlers = ["http"]
    port = 80

  [[services.ports]]
    handlers = ["tls", "http"]
    port = 443

  [[services.tcp_checks]]
    interval = "15s"
    timeout = "2s"
    grace_period = "1s"
```

---

## Variables d'environnement nécessaires

### Backend
- `PORT` : Port du serveur (généré automatiquement par la plateforme)
- `CLIENT_URL` : URL du frontend (ex: https://votre-app.onrender.com)
- `YOUTUBE_API_KEY` : Votre clé API YouTube
- `NODE_ENV` : `production`

### Frontend
- `REACT_APP_API_URL` : URL du backend (ex: https://votre-backend.onrender.com)

---

## Notes importantes

1. **WebSocket** : Assurez-vous que la plateforme supporte les WebSockets (toutes les options ci-dessus le supportent)

2. **CORS** : Le `CLIENT_URL` doit correspondre exactement à l'URL de votre frontend

3. **HTTPS** : Toutes ces plateformes fournissent SSL gratuit

4. **Mise en veille** : Sur les plans gratuits, l'app peut se mettre en veille après inactivité. La première connexion sera lente.

5. **Limites** : Vérifiez les limites de chaque plateforme (bande passante, temps CPU, etc.)

---

## Recommandation finale

Pour commencer rapidement : **Render.com** ou **Railway.app**

- Render.com : Plus simple, mais mise en veille
- Railway.app : Plus performant, crédits limités mais suffisants

Les deux sont excellents pour démarrer !
