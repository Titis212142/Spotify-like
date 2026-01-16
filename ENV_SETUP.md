# Configuration YouTube API

Créez un fichier `.env` à la racine du projet avec le contenu suivant :

```env
# Port du serveur
PORT=5000

# URL du client (pour CORS)
CLIENT_URL=http://localhost:3000

# YouTube API Key
# Obtenez-la sur https://console.cloud.google.com/
YOUTUBE_API_KEY=votre_api_key_ici
```

## Comment obtenir une clé API YouTube

1. Allez sur [Google Cloud Console](https://console.cloud.google.com/)
2. Créez un nouveau projet ou sélectionnez un projet existant
3. Activez l'API YouTube Data API v3 :
   - Allez dans "APIs & Services" > "Library"
   - Recherchez "YouTube Data API v3"
   - Cliquez sur "Enable"
4. Créez des credentials :
   - Allez dans "APIs & Services" > "Credentials"
   - Cliquez sur "Create Credentials" > "API Key"
   - Copiez la clé API générée
   - (Optionnel) Restreignez la clé API pour plus de sécurité :
     - Cliquez sur la clé créée
     - Dans "API restrictions", sélectionnez "Restrict key"
     - Choisissez "YouTube Data API v3"
     - Sauvegardez

5. Ajoutez la clé dans votre fichier `.env` :
   ```
   YOUTUBE_API_KEY=votre_clé_api_ici
   ```

## Quotas YouTube API

L'API YouTube Data API v3 a des quotas par défaut :
- **Quota par défaut** : 10,000 unités par jour
- **Recherche de vidéos** : 100 unités par requête
- Cela permet environ **100 recherches par jour** avec le quota par défaut

Pour augmenter les quotas, vous pouvez :
- Demander une augmentation de quota dans Google Cloud Console
- Créer plusieurs projets avec des clés API différentes

## Vérification

Pour vérifier que votre configuration est correcte :

```bash
npm run check-env
```

Vous devriez voir :
```
✅ YOUTUBE_API_KEY: Configuré
```

## ⚠️ Important

- Ne partagez jamais votre clé API publiquement
- Le fichier `.env` est déjà dans `.gitignore`
- Pour la production, utilisez des variables d'environnement sécurisées
- Restreignez votre clé API pour limiter l'accès
