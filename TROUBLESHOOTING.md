# 🔧 Dépannage

## Problèmes courants et solutions

### Erreur webpack-dev-server : "options.allowedHosts[0] should be a non-empty string"

**Symptôme** :
```
Invalid options object. Dev Server has been initialized using an options object that does not match the API schema.
 - options.allowedHosts[0] should be a non-empty string.
```

**Solution** :
Le script de démarrage a été modifié pour inclure `DANGEROUSLY_DISABLE_HOST_CHECK=true` via `cross-env`. Si le problème persiste :

1. Supprimez `node_modules` et réinstallez :
   ```bash
   cd client
   rm -rf node_modules package-lock.json
   npm install
   ```

2. Vérifiez que `cross-env` est installé :
   ```bash
   npm list cross-env
   ```

3. Si le problème persiste, créez manuellement un fichier `.env.local` dans le dossier `client` avec :
   ```
   DANGEROUSLY_DISABLE_HOST_CHECK=true
   WDS_SOCKET_HOST=localhost
   WDS_SOCKET_PORT=3000
   ```

### Spotify API non configurée

**Symptôme** :
```
Spotify API: Not configured - Please set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env
```

**Solution** :
1. Créez un fichier `.env` à la racine du projet
2. Ajoutez vos credentials Spotify (voir [ENV_SETUP.md](./ENV_SETUP.md))
3. Redémarrez le serveur

### Le client ne se connecte pas au serveur

**Vérifications** :
1. Le serveur tourne-t-il sur le port 5000 ?
2. Le client est-il sur le port 3000 ?
3. Vérifiez les logs du serveur pour les erreurs CORS

**Solution** :
Vérifiez que `CLIENT_URL` dans `.env` correspond à l'URL du client (par défaut `http://localhost:3000`)

### Les musiques ne jouent pas

**Note** : C'est normal ! L'API Spotify gratuite ne permet pas de jouer des musiques complètes.

**Solutions** :
- Utilisez les previews de 30 secondes (disponibles pour certaines musiques)
- Pour la lecture complète, intégrez le Spotify Web Playback SDK (nécessite Spotify Premium)

### Erreurs de dépendances

**Symptôme** : Erreurs lors de `npm install`

**Solution** :
```bash
# Nettoyer et réinstaller
rm -rf node_modules package-lock.json
cd client
rm -rf node_modules package-lock.json
cd ..
npm run install-all
```

### Port déjà utilisé

**Symptôme** : `Error: listen EADDRINUSE: address already in use :::5000`

**Solution** :
1. Trouvez le processus utilisant le port :
   ```bash
   # Windows
   netstat -ano | findstr :5000
   
   # Linux/Mac
   lsof -i :5000
   ```

2. Tuez le processus ou changez le port dans `.env`

### Problèmes de synchronisation Socket.io

**Vérifications** :
1. Les deux utilisateurs sont-ils sur la même session (même roomId) ?
2. Y a-t-il des erreurs dans la console du navigateur ?
3. Le serveur reçoit-il les événements Socket.io ?

**Solution** :
- Vérifiez les logs du serveur
- Ouvrez la console du navigateur (F12) pour voir les erreurs
- Vérifiez que les deux utilisateurs utilisent le même ID de session

## Obtenir de l'aide

Si vous rencontrez d'autres problèmes :
1. Vérifiez les logs du serveur et du client
2. Consultez la documentation dans les fichiers README.md, QUICKSTART.md, etc.
3. Vérifiez que toutes les dépendances sont installées correctement
