# 📋 Cahier des Charges Technique - Dream Synthesizer

## 🎯 Vue d'ensemble du Projet

**Dream Synthesizer** est une application web moderne qui transforme les descriptions vocales de rêves en images artistiques grâce à l'intelligence artificielle. L'application utilise un processus automatisé en 3 étapes : transcription vocale, analyse d'émotion, et génération d'image.

---

## 🛠️ Stack Technique

### **Frontend**
- **React 18** : Framework JavaScript moderne pour l'interface utilisateur
- **TypeScript** : Typage statique pour la robustesse du code
- **CSS Modules** : Styling modulaire et encapsulation
- **Web Audio API** : Capture et traitement audio en temps réel
- **MediaRecorder API** : Enregistrement audio côté client

### **Backend (Services)**
- **Node.js** : Runtime JavaScript côté serveur
- **Express.js** : Framework web pour les API REST
- **CORS** : Gestion des requêtes cross-origin
- **Multer** : Gestion des uploads de fichiers

### **Déploiement & Infrastructure**
- **GitHub** : Versioning et collaboration
- **Netlify/Vercel** : Déploiement continu
- **Environment Variables** : Gestion sécurisée des clés API

---

## 🤖 APIs d'Intelligence Artificielle

### **1. 🔊 AssemblyAI - Transcription Vocale**

#### **Pourquoi AssemblyAI ?**
- **Précision élevée** : 99% de précision sur le français
- **Gratuit** : 5 heures de transcription par mois
- **Temps réel** : Traitement en quelques secondes
- **Support multilingue** : Optimisé pour le français
- **API simple** : Intégration facile avec REST

#### **Spécifications Techniques**
```javascript
// Configuration
const ASSEMBLY_CONFIG = {
  API_KEY: process.env.REACT_APP_ASSEMBLY_AI_API_KEY,
  URL: 'https://api.assemblyai.com/v2',
  TIMEOUT: 60000
};

// Endpoints utilisés
POST /upload          // Upload du fichier audio
POST /transcript      // Demande de transcription
GET  /transcript/:id  // Récupération du résultat
```

#### **Avantages**
- ✅ **Gratuit** : 5h/mois sans carte bancaire
- ✅ **Haute précision** : Reconnaissance vocale avancée
- ✅ **Temps réel** : Résultats en 10-30 secondes
- ✅ **Support français** : Optimisé pour notre langue

---

### **2. 🧠 Mistral AI - Analyse d'Émotion**

#### **Pourquoi Mistral AI ?**
- **Modèle français** : Développé en France, excellent en français
- **Gratuit** : 20M tokens/mois gratuits
- **Analyse contextuelle** : Compréhension fine du contexte
- **Prompt engineering** : Personnalisation des analyses
- **Performance** : Réponses en 2-5 secondes

#### **Spécifications Techniques**
```javascript
// Configuration
const MISTRAL_CONFIG = {
  API_KEY: process.env.REACT_APP_MISTRAL_API_KEY,
  MODEL: 'mistral-large-latest',
  URL: 'https://api.mistral.ai/v1/chat/completions',
  TIMEOUT: 15000
};

// Prompt d'analyse émotionnelle
const EMOTION_PROMPT = `
Analyse l'émotion dominante dans ce texte de rêve.
Réponds uniquement avec une de ces émotions :
- joyeux
- stressant  
- neutre
- paisible
- mystérieux
- intense
`;
```

#### **Avantages**
- ✅ **Gratuit** : 20M tokens/mois
- ✅ **Modèle français** : Excellente compréhension
- ✅ **Analyse précise** : Détection émotionnelle fine
- ✅ **Rapidité** : Réponses quasi instantanées

---

### **3. 🌟 Stability AI - Génération d'Images (Priorité)**

#### **Pourquoi Stability AI ?**
- **Qualité professionnelle** : Stable Diffusion XL
- **Gratuit** : 25 générations/mois
- **Résolution haute** : 1024x1024 pixels
- **API stable** : Service fiable et rapide
- **Prompt engineering** : Contrôle fin des résultats

#### **Spécifications Techniques**
```javascript
// Configuration
const STABILITY_CONFIG = {
  API_KEY: process.env.REACT_APP_STABILITY_API_KEY,
  URL: 'https://api.stability.ai/v1/generation/stable-diffusion-xl-1024-v1-0/text-to-image',
  TIMEOUT: 30000
};

// Paramètres de génération
const GENERATION_PARAMS = {
  text_prompts: [{ text: enhancedPrompt, weight: 1 }],
  cfg_scale: 7,
  height: 1024,
  width: 1024,
  samples: 1,
  steps: 30
};
```

#### **Avantages**
- ✅ **Gratuit** : 25 générations/mois
- ✅ **Haute qualité** : Stable Diffusion XL
- ✅ **Résolution élevée** : 1024x1024 pixels
- ✅ **Contrôle fin** : Paramètres personnalisables

---

### **4. 🤗 Hugging Face - Fallback Génération d'Images**

#### **Pourquoi Hugging Face ?**
- **Gratuit** : Accès illimité aux modèles
- **Variété** : Plusieurs modèles disponibles
- **Communauté** : Modèles open-source
- **Fallback fiable** : Alternative stable
- **API simple** : Intégration facile

#### **Spécifications Techniques**
```javascript
// Configuration
const HUGGING_FACE_CONFIG = {
  API_KEY: process.env.REACT_APP_HUGGING_FACE_API_KEY,
  TIMEOUT: 30000
};

// Modèles alternatifs
const WORKING_MODELS = [
  'stabilityai/stable-diffusion-2-1',
  'runwayml/stable-diffusion-v1-5',
  'CompVis/stable-diffusion-v1-4',
  'prompthero/openjourney',
  'dreamlike-art/dreamlike-diffusion-1.0'
];
```

#### **Avantages**
- ✅ **100% gratuit** : Accès illimité
- ✅ **Variété** : Plusieurs modèles disponibles
- ✅ **Fallback fiable** : Alternative stable
- ✅ **Open source** : Transparence totale

---

## 🔄 Architecture Système

### **Flux de Données**
```
🎤 Enregistrement → 📝 Transcription → 🎭 Analyse → 🎨 Génération → 📱 Affichage
     (Audio)         (AssemblyAI)     (Mistral)    (Stability/HF)   (React)
```

### **Système de Fallback**
```
Stability AI (Priorité) → Hugging Face (Fallback) → Mock Service (Secours)
     (25 gén/mois)            (Illimité)                (Simulation)
```

### **Gestion d'Erreurs**
- **Timeout** : 30s pour Stability AI, 30s pour Hugging Face
- **Retry** : Tentative automatique avec le service suivant
- **Graceful Degradation** : Service mock en dernier recours
- **Logging** : Traçabilité complète des erreurs

---

## 🔒 Sécurité et Performance

### **Sécurité**
- **Variables d'environnement** : Clés API sécurisées
- **CORS** : Protection cross-origin
- **Validation** : Vérification des entrées utilisateur
- **HTTPS** : Chiffrement des communications

### **Performance**
- **Lazy Loading** : Chargement à la demande
- **Caching** : Mise en cache des résultats
- **Optimisation** : Compression des images
- **CDN** : Distribution géographique

### **Monitoring**
- **Console Logs** : Traçabilité détaillée
- **Error Tracking** : Capture des erreurs
- **Performance Metrics** : Temps de réponse
- **API Status** : Vérification de disponibilité

---

## 📊 Métriques et KPIs

### **Performance**
- **Temps de transcription** : < 30 secondes
- **Temps d'analyse émotion** : < 5 secondes
- **Temps de génération image** : < 60 secondes
- **Temps total** : < 2 minutes

### **Qualité**
- **Précision transcription** : > 95%
- **Précision émotion** : > 90%
- **Qualité image** : 1024x1024 pixels
- **Disponibilité** : > 99%

### **Coût**
- **AssemblyAI** : 0€ (5h/mois gratuites)
- **Mistral AI** : 0€ (20M tokens/mois gratuits)
- **Stability AI** : 0€ (25 générations/mois gratuites)
- **Hugging Face** : 0€ (illimité)
- **Total** : 0€ par mois

---

## 🚀 Évolutions Futures

### **Court terme**
- **Support multilingue** : Anglais, espagnol
- **Historique** : Sauvegarde des rêves
- **Partage** : Export des images
- **Mobile** : Application native

### **Moyen terme**
- **IA locale** : Modèles on-device
- **Collaboration** : Partage entre utilisateurs
- **Analytics** : Statistiques d'usage
- **API publique** : Service tiers

### **Long terme**
- **VR/AR** : Immersion dans les rêves
- **IA avancée** : Modèles personnalisés
- **Blockchain** : NFT des rêves
- **Thérapie** : Applications médicales

---

## 📚 Documentation et Ressources

### **APIs Documentation**
- [AssemblyAI API](https://www.assemblyai.com/docs)
- [Mistral AI API](https://docs.mistral.ai/)
- [Stability AI API](https://platform.stability.ai/docs)
- [Hugging Face API](https://huggingface.co/docs/api-inference)

### **Technologies**
- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
- [PlantUML](https://plantuml.com/)

### **Déploiement**
- [Netlify](https://docs.netlify.com/)
- [Vercel](https://vercel.com/docs)
- [GitHub Actions](https://docs.github.com/en/actions)

---

*Ce cahier des charges technique détaille l'architecture complète du projet Dream Synthesizer, justifiant chaque choix technologique et API sélectionnée pour optimiser les performances, la qualité et les coûts.* 