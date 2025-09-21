import { Dream, Emotion, ApiResponse } from '../types';
import transcriptionService from './transcriptionService';
import emotionService from './emotionService';
import imageService from './imageService';
import { Sun, Zap, Cloud, Moon, Heart, Sparkles } from 'lucide-react';

// Mock data pour la démo
const mockTranscriptions = [
  "J'étais dans une forêt enchantée, les arbres parlaient et les oiseaux chantaient des mélodies mystérieuses...",
  "Je volais au-dessus des nuages, traversant des paysages de rêve avec des couleurs que je n'avais jamais vues...",
  "J'étais dans une maison qui n'en finissait pas de grandir, chaque pièce menait à une autre plus étrange...",
  "Je courais dans un labyrinthe de miroirs, mon reflet me guidait vers une lumière dorée...",
  "J'étais sur une plage de sable rose, les vagues étaient faites de musique et le soleil dansait..."
];

const emotionIcons = {
  joyeux: Sun,
  stressant: Zap,
  neutre: Cloud,
  mystérieux: Moon,
  paisible: Heart,
  intense: Zap
};

const emotionColors = {
  joyeux: '#10b981',
  stressant: '#ef4444',
  neutre: '#6b7280',
  mystérieux: '#8b5cf6',
  paisible: '#3b82f6',
  intense: '#f59e0b'
};

class DreamService {
  private dreams: Dream[] = [];
  private currentUserId: string | null = null;

  constructor() {
    // L'historique sera vide au début, seuls les vrais rêves sauvegardés apparaîtront
    this.dreams = [];
  }

  // Définir l'utilisateur actuel et charger ses rêves
  setCurrentUser(userId: string) {
    console.log('👤 Définition de l\'utilisateur actuel:', userId);
    this.currentUserId = userId;
    
    // Ajouter un petit délai pour s'assurer que l'utilisateur est bien défini
    setTimeout(() => {
      this.loadUserDreams();
    }, 50);
  }

  // Charger les rêves de l'utilisateur depuis localStorage
  private loadUserDreams() {
    if (!this.currentUserId) {
      this.dreams = [];
      console.log(' Aucun utilisateur défini pour charger les rêves');
      return;
    }

    try {
      const storageKey = `dreams_${this.currentUserId}`;
      const savedDreams = localStorage.getItem(storageKey);
      
      if (savedDreams) {
        const parsedDreams = JSON.parse(savedDreams);
        
        // Vérifier que les données sont valides
        if (Array.isArray(parsedDreams)) {
          // Convertir les dates string en objets Date et nettoyer les URLs blob
          this.dreams = parsedDreams.map((dream: any) => {
            try {
              const cleanedDream = {
                ...dream,
                createdAt: new Date(dream.createdAt)
              };

              
              // Les images en base64 (data:) doivent être conservées
              if (dream.generatedImage && dream.generatedImage.startsWith('blob:')) {
                console.log(' Détection d\'URL blob, remplacement par image par défaut');
                cleanedDream.generatedImage = this.getDefaultImageForEmotion(dream.emotion);
              } else if (dream.generatedImage && dream.generatedImage.startsWith('data:')) {
                // Conserver les images en base64 (vraies images générées)
                console.log(' Image en base64 conservée pour le rêve:', dream.id);
              } else if (!dream.generatedImage) {
                // Si pas d'image, générer une image par défaut
                console.log(' Pas d\'image trouvée, génération d\'image par défaut');
                cleanedDream.generatedImage = this.getDefaultImageForEmotion(dream.emotion);
              }

              return cleanedDream;
            } catch (dateError) {
              console.warn(' Date invalide pour un rêve, utilisation de la date actuelle:', dream.id);
              return {
                ...dream,
                createdAt: new Date(),
                generatedImage: this.getDefaultImageForEmotion(dream.emotion)
              };
            }
          });
          console.log(`📚 Chargement de ${this.dreams.length} rêves pour l'utilisateur ${this.currentUserId}`);
        } else {
          console.warn('⚠️ Données localStorage invalides, initialisation d\'un tableau vide');
          this.dreams = [];
          // Nettoyer les données corrompues
          localStorage.removeItem(storageKey);
        }
      } else {
        this.dreams = [];
        console.log(`👤 Nouvel utilisateur ${this.currentUserId} - aucun rêve sauvegardé`);
      }
    } catch (error) {
      console.error('❌ Erreur lors du chargement des rêves:', error);
      this.dreams = [];
      
      // En cas d'erreur, nettoyer les données potentiellement corrompues
      try {
        const storageKey = `dreams_${this.currentUserId}`;
        localStorage.removeItem(storageKey);
        console.log('🧹 Nettoyage des données corrompues effectué');
      } catch (cleanupError) {
        console.error('❌ Erreur lors du nettoyage:', cleanupError);
      }
    }
  }

  // Générer une image par défaut pour une émotion donnée
  private getDefaultImageForEmotion(emotion: string): string {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
    }

    // Couleurs basées sur l'émotion
    const emotionColors = {
      joyeux: ['#FFD700', '#FFA500', '#FF69B4', '#87CEEB'],
      stressant: ['#8B0000', '#4B0082', '#2F4F4F', '#000000'],
      neutre: ['#808080', '#A9A9A9', '#C0C0C0', '#D3D3D3'],
      mystérieux: ['#4B0082', '#800080', '#483D8B', '#191970'],
      paisible: ['#98FB98', '#87CEEB', '#DDA0DD', '#F0E68C'],
      intense: ['#FF4500', '#FF0000', '#FF1493', '#FFD700']
    };

    const colors = emotionColors[emotion as keyof typeof emotionColors] || emotionColors.neutre;

    // Créer un dégradé radial
    const gradient = ctx.createRadialGradient(256, 256, 0, 256, 256, 256);
    colors.forEach((color, index) => {
      gradient.addColorStop(index / (colors.length - 1), color);
    });

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 512, 512);

    // Ajouter du texte pour l'émotion
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(emotion.toUpperCase(), 256, 256);

    // Ajouter des éléments décoratifs
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const size = Math.random() * 50 + 20;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.stroke();
    }

    return canvas.toDataURL('image/png');
  }

  // Méthode pour nettoyer le localStorage quand il est plein
  private cleanLocalStorage(): void {
    try {
      console.log('🧹 Nettoyage du localStorage...');
      
      // Supprimer les anciens rêves (garder seulement les 10 plus récents)
      const allKeys = Object.keys(localStorage);
      const dreamKeys = allKeys.filter(key => key.startsWith('dreams_'));
      
      if (dreamKeys.length > 0) {
        const userKey = dreamKeys[0]; // Prendre la clé de l'utilisateur actuel
        const dreamsData = localStorage.getItem(userKey);
        
        if (dreamsData) {
          const dreams = JSON.parse(dreamsData);
          
          // Trier par date et garder seulement les 10 plus récents
          const sortedDreams = dreams.sort((a: any, b: any) => 
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
          );
          
          const recentDreams = sortedDreams.slice(0, 10);
          
          // Supprimer les images des anciens rêves pour économiser l'espace
          const compressedDreams = recentDreams.map((dream: any) => ({
            ...dream,
            imageUrl: null // Supprimer l'image pour économiser l'espace
          }));
          
          localStorage.setItem(userKey, JSON.stringify(compressedDreams));
          console.log(`🧹 Nettoyage terminé: ${dreams.length} → ${compressedDreams.length} rêves`);
        }
      }
    } catch (error) {
      console.error('❌ Erreur lors du nettoyage:', error);
    }
  }

  // Sauvegarder les rêves d'un utilisateur avec gestion du quota
  async saveUserDreams(userId: string, dreams: Dream[]): Promise<void> {
    try {
      const key = `dreams_${userId}`;
      const dreamsData = JSON.stringify(dreams);
      
      try {
        localStorage.setItem(key, dreamsData);
        console.log(`💾 Rêves sauvegardés pour l'utilisateur ${userId}: ${dreams.length} rêves`);
      } catch (quotaError) {
        console.warn(' Quota localStorage dépassé, nettoyage en cours...');
        
        // Nettoyer le localStorage
        this.cleanLocalStorage();
        
        // Réessayer la sauvegarde
        try {
          localStorage.setItem(key, dreamsData);
          console.log(` Sauvegarde réussie après nettoyage`);
        } catch (retryError) {
          console.error(' Échec de la sauvegarde même après nettoyage:', retryError);
          
          // En dernier recours, sauvegarder sans les images
          const dreamsWithoutImages = dreams.map(dream => ({
            ...dream,
            imageUrl: null
          }));
          
          const compressedData = JSON.stringify(dreamsWithoutImages);
          localStorage.setItem(key, compressedData);
          console.log(` Sauvegarde sans images réussie`);
        }
      }
    } catch (error) {
      console.error(' Erreur lors de la sauvegarde des rêves:', error);
      throw error;
    }
  }

  // Déconnexion - vider la mémoire
  logout() {
    this.currentUserId = null;
    this.dreams = [];
    console.log('🚪 Déconnexion - rêves vidés de la mémoire');
  }

  // Utiliser le nouveau service de transcription
  async transcribeAudio(audioFile: File): Promise<ApiResponse> {
    try {
      // Convertir le File en Blob pour le service de transcription
      const audioBlob = new Blob([audioFile], { type: audioFile.type });
      return await transcriptionService.transcribeAudio(audioBlob);
    } catch (error) {
      console.error('Transcription error:', error);
      // Fallback vers la méthode mock
      return this.transcribeWithMock();
    }
  }

  // Méthode mock de fallback
  private async transcribeWithMock(): Promise<ApiResponse> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const randomTranscription = mockTranscriptions[Math.floor(Math.random() * mockTranscriptions.length)];
        resolve({
          success: true,
          data: { transcription: randomTranscription }
        });
      }, 2000);
    });
  }

  // Analyser l'émotion avec Mistral AI
  async analyzeEmotion(text: string): Promise<ApiResponse> {
    console.log('🎭 Début de l\'analyse d\'émotion avec Mistral AI');
    console.log('📝 Texte à analyser:', text);
    
    try {
      // Utiliser le service d'émotion qui utilise Mistral AI
      const response = await emotionService.analyzeEmotion(text);
      
      if (response.success) {
        console.log(' Émotion détectée par Mistral AI:', response.data.emotion);
      } else {
        console.error(' Erreur analyse d\'émotion:', response.error);
      }
      
      return response;
    } catch (error) {
      console.error(' Erreur critique analyse d\'émotion:', error);
      return {
        success: false,
        error: 'Erreur lors de l\'analyse d\'émotion'
      };
    }
  }

  // Simuler la génération d'image
  async generateImage(prompt: string, emotion: Emotion): Promise<ApiResponse> {
    return await imageService.generateImage(prompt, emotion);
  }

  // Sauvegarder un rêve
  async saveDream(dream: Omit<Dream, 'id' | 'createdAt'>): Promise<ApiResponse> {
    return new Promise((resolve) => {
      setTimeout(() => {
        try {
          console.log('💾 Début de la sauvegarde du rêve...');
          console.log('👤 Utilisateur actuel:', this.currentUserId);
          
          if (!this.currentUserId) {
            console.error(' Aucun utilisateur connecté pour la sauvegarde');
            resolve({
              success: false,
              error: 'Aucun utilisateur connecté'
            });
            return;
          }

          const newDream: Dream = {
            ...dream,
            id: Date.now().toString(),
            createdAt: new Date()
          };
          
          console.log('📝 Nouveau rêve créé:', newDream.title);
          
          this.dreams.unshift(newDream);
          console.log(`📚 Nombre de rêves en mémoire: ${this.dreams.length}`);
          
          this.saveUserDreams(this.currentUserId, this.dreams); // Sauvegarder immédiatement dans localStorage
          
          console.log(`💾 Rêve sauvegardé pour l'utilisateur ${this.currentUserId}:`, newDream.title);
          
          resolve({
            success: true,
            data: newDream
          });
        } catch (error) {
          console.error('💥 Erreur lors de la sauvegarde:', error);
          resolve({
            success: false,
            error: 'Erreur lors de la sauvegarde du rêve'
          });
        }
      }, 1000);
    });
  }

  // Récupérer tous les rêves
  async getDreams(): Promise<ApiResponse> {
    return new Promise((resolve) => {
      setTimeout(() => {
        try {
          console.log('🔍 Vérification de l\'utilisateur actuel:', this.currentUserId);
          
          if (!this.currentUserId) {
            console.warn('⚠️ Tentative de récupération sans utilisateur connecté');
            resolve({
              success: false,
              error: 'Aucun utilisateur connecté. Veuillez vous connecter.'
            });
            return;
          }

          // S'assurer que les rêves sont chargés
          if (this.dreams.length === 0) {
            console.log('📭 Aucun rêve en mémoire, tentative de rechargement...');
            this.loadUserDreams();
          }

          console.log(` Récupération de ${this.dreams.length} rêves pour l'utilisateur ${this.currentUserId}`);
          
          if (this.dreams.length === 0) {
            console.log('Aucun rêve trouvé pour cet utilisateur');
          }
          
          resolve({
            success: true,
            data: this.dreams
          });
        } catch (error) {
          console.error(' Erreur lors de la récupération des rêves:', error);
          resolve({
            success: false,
            error: 'Erreur lors de la récupération des rêves. Veuillez réessayer.'
          });
        }
      }, 500);
    });
  }

  // Supprimer un rêve
  async deleteDream(id: string): Promise<ApiResponse> {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (!this.currentUserId) {
          resolve({
            success: false,
            error: 'Aucun utilisateur connecté'
          });
          return;
        }

        const dreamToDelete = this.dreams.find(dream => dream.id === id);
        this.dreams = this.dreams.filter(dream => dream.id !== id);
        this.saveUserDreams(this.currentUserId, this.dreams); // Sauvegarder les changements
        
        console.log(`🗑️ Rêve supprimé pour l'utilisateur ${this.currentUserId}:`, dreamToDelete?.title);
        
        resolve({
          success: true,
          data: { message: 'Rêve supprimé avec succès' }
        });
      }, 500);
    });
  }

  getEmotionIcon(emotion: Emotion): React.ComponentType<any> {
    return emotionIcons[emotion];
  }

  getEmotionColor(emotion: Emotion): string {
    return emotionColors[emotion];
  }

  // Vérifier la disponibilité des APIs de transcription
  async checkTranscriptionAPIs() {
    const availability = await transcriptionService.checkAPIAvailability();
    return {
      assemblyAI: availability.assemblyAI,
      huggingFace: false,
      openAI: false,
      google: false,
      azure: false,
      mock: availability.mock
    };
  }

  // Méthode publique pour nettoyer le localStorage
  async clearOldDreams(): Promise<void> {
    console.log('🧹 Nettoyage manuel du localStorage...');
    this.cleanLocalStorage();
  }

  // Méthode pour obtenir l'espace utilisé dans localStorage
  getStorageUsage(): { used: number; total: number; percentage: number } {
    try {
      let totalSize = 0;
      const allKeys = Object.keys(localStorage);
      
      for (const key of allKeys) {
        const value = localStorage.getItem(key);
        if (value) {
          totalSize += new Blob([value]).size;
        }
      }
      
      // Estimation de la limite localStorage (généralement 5-10 MB)
      const estimatedLimit = 5 * 1024 * 1024; // 5 MB
      const percentage = (totalSize / estimatedLimit) * 100;
      
      return {
        used: totalSize,
        total: estimatedLimit,
        percentage: Math.round(percentage)
      };
    } catch (error) {
      console.error(' Erreur calcul usage storage:', error);
      return { used: 0, total: 0, percentage: 0 };
    }
  }
}

const dreamService = new DreamService();
export default dreamService; 