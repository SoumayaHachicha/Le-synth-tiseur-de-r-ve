#  Configuration des APIs - Dream Synthesizer

##  Vue d'ensemble

Dream Synthesizer utilise plusieurs APIs externes pour fournir ses fonctionnalités. Toutes les clés API sont maintenant gérées via des **variables d'environnement** pour la sécurité.

##  Sécurité

- Les clés API sont dans `.env.local` (non versionné)
-  `.env.example` contient les variables sans les vraies clés
- Les services utilisent `process.env.REACT_APP_*`

##  APIs Requises

### 1. **Firebase** (Authentification & Base de données)
- **Rôle** : Authentification utilisateur et stockage des rêves
- **Gratuit** : Oui, avec limites généreuses
- **Configuration** : [Firebase Console](https://console.firebase.google.com/)

### 2. **AssemblyAI** (Transcription audio)
- **Rôle** : Convertir l'audio en texte
- **Gratuit** : 3h/mois
- **Configuration** : [AssemblyAI](https://www.assemblyai.com/)

### 3. **Mistral AI** (Analyse d'émotion)
- **Rôle** : Détecter l'émotion dans le texte du rêve
- **Gratuit** : 20€ de crédit offert
- **Configuration** : [Mistral AI](https://console.mistral.ai/)

### 4. **Stability AI** (Génération d'images)
- **Rôle** : Créer des illustrations des rêves
- **Gratuit** : 25 générations/mois
- **Configuration** : [Stability AI](https://platform.stability.ai/)

### 5. **Hugging Face** (Fallback images)
- **Rôle** : Alternative pour la génération d'images
- **Gratuit** : Oui, avec limitations
- **Configuration** : [Hugging Face](https://huggingface.co/)

##  Configuration

### Étape 1 : Copier le fichier d'exemple
```bash
cp .env.example .env.local
```

### Étape 2 : Remplir les clés API

#### Firebase
1. Allez sur [Firebase Console](https://console.firebase.google.com/)
2. Créez un projet
3. Activez Authentication et Firestore
4. Copiez les clés dans `.env.local`

#### AssemblyAI
1. Créez un compte sur [AssemblyAI](https://www.assemblyai.com/)
2. Copiez votre token API
3. Ajoutez dans `.env.local` :
```
REACT_APP_ASSEMBLY_AI_API_KEY=votre_token_ici
```

#### Mistral AI
1. Créez un compte sur [Mistral AI](https://console.mistral.ai/)
2. Générez une clé API
3. Ajoutez dans `.env.local` :
```
REACT_APP_MISTRAL_API_KEY=votre_clé_ici
```

#### Stability AI
1. Créez un compte sur [Stability AI](https://platform.stability.ai/)
2. Copiez votre clé API
3. Ajoutez dans `.env.local` :
```
REACT_APP_STABILITY_API_KEY=votre_clé_ici
```

#### Hugging Face
1. Créez un compte sur [Hugging Face](https://huggingface.co/)
2. Allez dans Settings > Access Tokens
3. Créez un token avec le rôle "Read"
4. Ajoutez dans `.env.local` :
```
REACT_APP_HUGGING_FACE_API_KEY=hf_votre_token_ici
```

##  Démarrage

Après avoir configuré toutes les APIs :

```bash
npm start
```

##  Fallbacks

L'application a des systèmes de fallback robustes :
- Si une API échoue → Utilise la suivante
- Si toutes échouent → Mode démo avec données simulées

##  Coûts

- **Firebase** : Gratuit pour usage personnel
- **AssemblyAI** : 3h/mois gratuites
- **Mistral AI** : 20€ de crédit offert
- **Stability AI** : 25 générations/mois gratuites
- **Hugging Face** : Gratuit avec limitations

##  Dépannage

### Erreur "API key not found"
- Vérifiez que `.env.local` existe
- Vérifiez que les variables commencent par `REACT_APP_`
- Redémarrez le serveur de développement

### Erreur "API quota exceeded"
- Passez au service de fallback
- Ou augmentez vos quotas

### Mode démo activé
- Vérifiez que `REACT_APP_DEMO_MODE=false` dans `.env.local`
- Vérifiez que les APIs sont activées (`ENABLED=true`) 