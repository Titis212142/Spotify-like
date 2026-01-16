# Déploiement Railway - Guide Rapide

## 🚀 Déploiement en 5 minutes

### 1. Backend
1. Créez un nouveau projet sur Railway
2. Connectez votre repo GitHub
3. Railway détecte automatiquement Node.js
4. Variables d'environnement :
   - `NODE_ENV=production`
   - `YOUTUBE_API_KEY=votre_cle`
   - `CLIENT_URL=https://votre-frontend.up.railway.app` (à mettre après)
5. Build: `npm install`
6. Start: `npm start`
7. Générez un domaine dans Settings → Networking

### 2. Frontend
1. Dans le même projet, "+ New" → GitHub Repo
2. Variables d'environnement :
   - `REACT_APP_API_URL=https://votre-backend.up.railway.app`
3. Build: `cd client && npm install && npm run build`
4. Start: `npx serve -s client/build -l $PORT`
5. Générez un domaine
6. Mettez à jour `CLIENT_URL` dans le backend

## 📋 Checklist

- [ ] Backend déployé avec URL
- [ ] Frontend déployé avec URL
- [ ] `CLIENT_URL` mis à jour dans backend
- [ ] `REACT_APP_API_URL` mis à jour dans frontend
- [ ] `YOUTUBE_API_KEY` configuré
- [ ] Test de connexion réussi

## 📖 Guide complet

Voir `RAILWAY_DEPLOY.md` pour les détails complets.
