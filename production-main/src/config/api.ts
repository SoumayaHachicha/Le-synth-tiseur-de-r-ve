// Configuration explicite des APIs
export const API_CONFIG = {
  // Web Speech API (gratuit, intégré au navigateur)
  WEB_SPEECH: {
    ENABLED: true,
    LANGUAGE: process.env.REACT_APP_DEFAULT_LANGUAGE || 'fr-FR',
    CONTINUOUS: true,
    INTERIM_RESULTS: true
  },

  // AssemblyAI API (utilise les variables d'environnement)
  ASSEMBLY: {
    TOKEN: process.env.REACT_APP_ASSEMBLY_AI_API_KEY || '',
    URL: 'https://api.assemblyai.com/v2/upload',
    TRANSCRIPT_URL: 'https://api.assemblyai.com/v2/transcript',
    ENABLED: process.env.REACT_APP_ASSEMBLY_AI_ENABLED === 'true'
  },

  // Hugging Face API (utilise les variables d'environnement)
  HUGGING_FACE: {
    TOKEN: process.env.REACT_APP_HUGGING_FACE_API_KEY || '',
    URL: '',
    ENABLED: process.env.REACT_APP_HUGGING_FACE_ENABLED === 'true'
  },
  
  // OpenAI API
  OPENAI: {
    TOKEN: process.env.REACT_APP_OPENAI_API_KEY || '',
    URL: 'https://api.openai.com/v1/audio/transcriptions',
    ENABLED: false
  },
  
  // Google Speech API
  GOOGLE: {
    TOKEN: process.env.REACT_APP_GOOGLE_API_KEY || '',
    URL: 'https://speech.googleapis.com/v1/speech:recognize',
    ENABLED: false
  },
  
  // Azure Speech API
  AZURE: {
    TOKEN: process.env.REACT_APP_AZURE_SPEECH_KEY || '',
    REGION: process.env.REACT_APP_AZURE_SPEECH_REGION || '',
    URL: 'https://{region}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1',
    ENABLED: false
  },
  
  // Configuration générale (utilise les variables d'environnement)
  GENERAL: {
    DEMO_MODE: process.env.REACT_APP_DEMO_MODE === 'true',
    TRANSCRIPTION_METHOD: process.env.REACT_APP_TRANSCRIPTION_METHOD || 'auto',
    TRANSCRIPTION_TIMEOUT: parseInt(process.env.REACT_APP_TRANSCRIPTION_TIMEOUT || '30000'),
    EMOTION_TIMEOUT: parseInt(process.env.REACT_APP_EMOTION_TIMEOUT || '15000'),
    IMAGE_TIMEOUT: parseInt(process.env.REACT_APP_IMAGE_TIMEOUT || '30000'),
    DEFAULT_LANGUAGE: process.env.REACT_APP_DEFAULT_LANGUAGE || 'fr-FR'
  }
};

console.log('🔧 Configuration API chargée:', API_CONFIG); 