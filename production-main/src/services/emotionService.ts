import { Emotion, ApiResponse } from '../types';

// Configuration de l'API Mistral AI pour l'analyse d'émotion
const MISTRAL_CONFIG = {
  ENABLED: process.env.REACT_APP_MISTRAL_ENABLED === 'true',
  API_KEY: process.env.REACT_APP_MISTRAL_API_KEY || '',
  MODEL: 'mistral-large-latest',
  URL: 'https://api.mistral.ai/v1/chat/completions',
  TIMEOUT: parseInt(process.env.REACT_APP_EMOTION_TIMEOUT || '15000')
};

// Mapping des émotions détectées par Mistral vers nos émotions
const mistralToEmotion: { [key: string]: Emotion } = {
  'joyeux': 'joyeux',
  'heureux': 'joyeux',
  'joyful': 'joyeux',
  'happy': 'joyeux',
  'stressant': 'stressant',
  'stressé': 'stressant',
  'stressful': 'stressant',
  'anxieux': 'stressant',
  'anxious': 'stressant',
  'neutre': 'neutre',
  'neutral': 'neutre',
  'paisible': 'paisible',
  'calme': 'paisible',
  'peaceful': 'paisible',
  'mystérieux': 'mystérieux',
  'mysterious': 'mystérieux',
  'intense': 'intense',
  'passionné': 'intense',
  'passionate': 'intense'
};

// Mots-clés pour affiner l'analyse d'émotion (fallback)
const emotionKeywords = {
  mystérieux: ['mystérieux', 'étrange', 'inconnu', 'secret', 'caché', 'obscur', 'énigmatique'],
  paisible: ['calme', 'tranquille', 'serein', 'paisible', 'doux', 'apaisant', 'zen'],
  intense: ['intense', 'puissant', 'vif', 'dramatique', 'passionné', 'énergique', 'dynamique']
};

class EmotionService {
  private async analyzeWithMistral(text: string): Promise<Emotion> {
    try {
      console.log('🧠 Analyse d\'émotion avec Mistral AI...');
      
      const prompt = `Analyse l'émotion dominante dans ce rêve décrit en français. 

Rêve: "${text}"

Instructions d'analyse:
- Examine le contexte, les actions, les couleurs, et l'atmosphère du rêve
- Identifie l'émotion principale ressentie par le rêveur
- Prends en compte les mots-clés émotionnels dans le texte

Réponds UNIQUEMENT avec l'une de ces émotions (en français):
- joyeux (pour les rêves positifs, heureux, colorés, amusants, voler, danser, rire, lumière)
- stressant (pour les rêves angoissants, effrayants, négatifs, courir, fuir, peur, danger)
- neutre (pour les rêves sans émotion particulière, quotidiens, ordinaires)
- paisible (pour les rêves calmes, sereins, apaisants, doux, tranquilles)
- mystérieux (pour les rêves étranges, énigmatiques, mystérieux, secrets, magiques)
- intense (pour les rêves passionnés, dramatiques, puissants, énergiques, vibrants)

Émotion détectée:`;

      const response = await fetch(MISTRAL_CONFIG.URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${MISTRAL_CONFIG.API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: MISTRAL_CONFIG.MODEL,
          messages: [
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 50,
          temperature: 0.3
        }),
        signal: AbortSignal.timeout(MISTRAL_CONFIG.TIMEOUT)
      });

      if (!response.ok) {
        throw new Error(`Erreur API Mistral: ${response.status}`);
      }

      const result = await response.json();
      console.log('📊 Résultat Mistral:', result);

      // Extraire l'émotion de la réponse
      let emotion: Emotion = 'neutre';
      
      if (result.choices && result.choices[0] && result.choices[0].message) {
        const responseText = result.choices[0].message.content.toLowerCase().trim();
        console.log('🎭 Réponse Mistral:', responseText);

        // Chercher l'émotion dans la réponse
        for (const [emotionKey, emotionValue] of Object.entries(mistralToEmotion)) {
          if (responseText.includes(emotionKey.toLowerCase())) {
            emotion = emotionValue;
            break;
          }
        }
      }

      // Fallback avec analyse de mots-clés si Mistral n'a pas donné de réponse claire
      if (emotion === 'neutre') {
        const textLower = text.toLowerCase();
        for (const [emotionType, keywords] of Object.entries(emotionKeywords)) {
          if (keywords.some(keyword => textLower.includes(keyword))) {
            emotion = emotionType as Emotion;
            break;
          }
        }
      }

      console.log('🎭 Émotion détectée par Mistral:', emotion);
      return emotion;

    } catch (error) {
      console.error(' Erreur Mistral:', error);
      throw error;
    }
  }

  private async analyzeWithMock(text: string): Promise<Emotion> {
    console.log('🎭 Utilisation de l\'analyse d\'émotion simulée (fallback)');
    
    // Simulation d'un délai de traitement
    await new Promise(resolve => setTimeout(resolve, 1000));

    const textLower = text.toLowerCase();
    
    // Mots-clés détaillés pour chaque émotion
    const emotionKeywords = {
      joyeux: ['heureux', 'heureuse', 'joie', 'rire', 'sourire', 'danser', 'voler', 'couleurs', 'brillant', 'lumineux', 'festif', 'célébration', 'bonheur', 'plaisir', 'amusement', 'ciel', 'nuages', 'lumière', 'couleur'],
      stressant: ['peur', 'angoisse', 'stress', 'panique', 'courir', 'fuir', 'cacher', 'danger', 'menace', 'inquiétude', 'tension', 'nerveux', 'effrayé', 'terrifié', 'perdu', 'sombre'],
      neutre: ['normal', 'ordinaire', 'habituel', 'quotidien', 'simple', 'calme', 'régulier', 'standard', 'basique'],
      mystérieux: ['mystère', 'étrange', 'bizarre', 'inconnu', 'secret', 'caché', 'énigmatique', 'curieux', 'surnaturel', 'magique', 'fantastique', 'surréaliste', 'obscur'],
      paisible: ['paisible', 'tranquille', 'serein', 'calme', 'doux', 'gentil', 'harmonieux', 'équilibre', 'zen', 'relaxant', 'apaisant', 'douceur'],
      intense: ['intense', 'passionné', 'fougueux', 'ardent', 'brûlant', 'explosif', 'dynamique', 'puissant', 'énergique', 'vibrant', 'passion', 'dramatique']
    };

    // Compter les occurrences de chaque émotion
    const emotionScores: { [key: string]: number } = {};
    
    Object.entries(emotionKeywords).forEach(([emotion, keywords]) => {
      emotionScores[emotion] = keywords.filter(keyword => textLower.includes(keyword)).length;
    });

    // Trouver l'émotion avec le plus de points
    let detectedEmotion: Emotion = 'neutre';
    let maxScore = 0;

    Object.entries(emotionScores).forEach(([emotion, score]) => {
      if (score > maxScore) {
        maxScore = score;
        detectedEmotion = emotion as Emotion;
      }
    });

    // Si aucun mot-clé trouvé, analyser le contexte général
    if (maxScore === 0) {
      if (textLower.includes('voler') || textLower.includes('ciel') || textLower.includes('nuages')) {
        detectedEmotion = 'joyeux'; // Voler est généralement associé à la joie
      } else if (textLower.includes('courir') || textLower.includes('fuir')) {
        detectedEmotion = 'stressant';
      } else if (textLower.includes('magique') || textLower.includes('étrange')) {
        detectedEmotion = 'mystérieux';
      } else if (textLower.includes('calme') || textLower.includes('doux')) {
        detectedEmotion = 'paisible';
      }
    }

    console.log('🎭 Analyse fallback - Scores:', emotionScores, 'Émotion détectée:', detectedEmotion);
    return detectedEmotion;
  }

  async analyzeEmotion(text: string): Promise<ApiResponse> {
    console.log('🔍 Début de l\'analyse d\'émotion');
    console.log('📝 Texte à analyser:', text);

    try {
      let emotion: Emotion;

      // Utiliser Mistral AI si configuré
      if (MISTRAL_CONFIG.ENABLED && MISTRAL_CONFIG.API_KEY) {
        try {
          emotion = await this.analyzeWithMistral(text);
        } catch (error) {
          console.error(' Erreur Mistral, fallback vers mock:', error);
          emotion = await this.analyzeWithMock(text);
        }
      } else {
        // Utiliser l'analyse simulée
        emotion = await this.analyzeWithMock(text);
      }

      return {
        success: true,
        data: { emotion }
      };

    } catch (error) {
      console.error(' Erreur analyse d\'émotion:', error);
      return {
        success: false,
        error: 'Erreur lors de l\'analyse d\'émotion'
      };
    }
  }

  // Vérifier la disponibilité de l'API
  async checkAvailability(): Promise<boolean> {
    if (!MISTRAL_CONFIG.ENABLED || !MISTRAL_CONFIG.API_KEY) {
      console.log(' Mistral AI non configuré');
      return false;
    }

    // Temporairement désactivé pour éviter les erreurs 429
    console.log(' Mistral AI configuré (vérification désactivée)');
    return true;
    
    /*
    try {
      const response = await fetch(MISTRAL_CONFIG.URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${MISTRAL_CONFIG.API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: MISTRAL_CONFIG.MODEL,
          messages: [
            {
              role: 'user',
              content: 'Test de connexion'
            }
          ],
          max_tokens: 10
        }),
        signal: AbortSignal.timeout(5000)
      });

      const isAvailable = response.ok;
      console.log('✅ Mistral AI disponible:', isAvailable);
      return isAvailable;
    } catch (error) {
      console.error('❌ API Mistral non disponible:', error);
      return false;
    }
    */
  }
}

const emotionService = new EmotionService();
export default emotionService; 