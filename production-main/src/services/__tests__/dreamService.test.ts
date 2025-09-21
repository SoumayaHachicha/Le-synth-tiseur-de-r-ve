import dreamService from '../dreamService';
import { Dream, Emotion } from '../../types';

// Mock des services externes
jest.mock('../transcriptionService', () => ({
  __esModule: true,
  default: {
    transcribeAudio: jest.fn(),
    checkAPIAvailability: jest.fn()
  }
}));

jest.mock('../emotionService', () => ({
  __esModule: true,
  default: {
    analyzeEmotion: jest.fn()
  }
}));

jest.mock('../imageService', () => ({
  __esModule: true,
  default: {
    generateImage: jest.fn()
  }
}));

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
});

describe('DreamService', () => {
  beforeEach(() => {
    // Reset des mocks
    jest.clearAllMocks();
    localStorageMock.clear();
    
    // Reset du service
    dreamService.setCurrentUser('test-user-id');
  });

  describe('setCurrentUser', () => {
    test('should set current user correctly', () => {
      const userId = 'new-user-id';
      dreamService.setCurrentUser(userId);
      
      // Vérifier que l'utilisateur est défini en testant une méthode qui l'utilise
      expect(dreamService.getStorageUsage()).toBeDefined();
    });
  });

  describe('saveDream', () => {
    test('should save a new dream with valid data', async () => {
      const dreamData = {
        title: 'Test Dream',
        transcription: 'I was in a forest',
        emotion: 'mystérieux' as Emotion,
        generatedImage: 'data:image/png;base64,test'
      };

      const result = await dreamService.saveDream(dreamData);

      expect(result.success).toBe(true);
      expect(result.data).toMatchObject({
        id: expect.any(String),
        title: 'Test Dream',
        transcription: 'I was in a forest',
        emotion: 'mystérieux',
        generatedImage: 'data:image/png;base64,test',
        createdAt: expect.any(Date)
      });
    });

    test('should generate title if not provided', async () => {
      const dreamData = {
        transcription: 'I was in a forest',
        emotion: 'mystérieux' as Emotion,
        generatedImage: ''
      };

      const result = await dreamService.saveDream(dreamData);

      expect(result.success).toBe(true);
      expect(result.data?.title).toMatch(/Rêve du \d{2}\/\d{2}\/\d{4}/);
    });

    test('should throw error if no user is set', async () => {
      dreamService.setCurrentUser('');
      
      const dreamData = {
        transcription: 'Test',
        emotion: 'neutre' as Emotion,
        generatedImage: ''
      };

      const result = await dreamService.saveDream(dreamData);
      expect(result.success).toBe(false);
      expect(result.error).toBe('Aucun utilisateur connecté');
    });
  });

  describe('getDreams', () => {
    test('should return empty array for new user', async () => {
      const result = await dreamService.getDreams();
      expect(result.success).toBe(true);
      expect(result.data).toEqual([]);
    });

    test('should return saved dreams for existing user', async () => {
      // Créer un rêve
      const dreamData = {
        transcription: 'Test dream',
        emotion: 'joyeux' as Emotion,
        generatedImage: ''
      };
      await dreamService.saveDream(dreamData);

      // Récupérer les rêves
      const result = await dreamService.getDreams();
      
      expect(result.success).toBe(true);
      expect(result.data).toHaveLength(1);
      expect(result.data[0].transcription).toBe('Test dream');
    });
  });

  describe('deleteDream', () => {
    test('should delete dream successfully', async () => {
      // Créer un rêve
      const dreamData = {
        transcription: 'Test dream to delete',
        emotion: 'stressant' as Emotion,
        generatedImage: ''
      };
      const saveResult = await dreamService.saveDream(dreamData);
      const dreamId = saveResult.data?.id;

      // Supprimer le rêve
      const deleteResult = await dreamService.deleteDream(dreamId!);

      expect(deleteResult.success).toBe(true);

      // Vérifier qu'il n'existe plus
      const getResult = await dreamService.getDreams();
      expect(getResult.data).toHaveLength(0);
    });

    test('should handle deleting non-existent dream', async () => {
      const result = await dreamService.deleteDream('non-existent-id');
      expect(result.success).toBe(true); // Le service ne lance pas d'erreur, il supprime silencieusement
    });
  });

  describe('transcribeAudio', () => {
    test('should transcribe audio successfully', async () => {
      const mockTranscriptionService = require('../transcriptionService').default;
      mockTranscriptionService.transcribeAudio.mockResolvedValue({
        success: true,
        data: { transcription: 'Mocked transcription' }
      });

      const audioFile = new File(['mock audio'], 'test.wav', { type: 'audio/wav' });
      const result = await dreamService.transcribeAudio(audioFile);

      expect(result.success).toBe(true);
      expect(result.data?.transcription).toBe('Mocked transcription');
    });

    test('should handle transcription failure', async () => {
      const mockTranscriptionService = require('../transcriptionService').default;
      mockTranscriptionService.transcribeAudio.mockRejectedValue(new Error('Transcription failed'));

      const audioFile = new File(['mock audio'], 'test.wav', { type: 'audio/wav' });
      const result = await dreamService.transcribeAudio(audioFile);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Erreur lors de la transcription');
    });
  });

  describe('analyzeEmotion', () => {
    test('should analyze emotion successfully', async () => {
      const mockEmotionService = require('../emotionService').default;
      mockEmotionService.analyzeEmotion.mockResolvedValue({
        success: true,
        data: { emotion: 'joyeux' }
      });

      const result = await dreamService.analyzeEmotion('Test text');

      expect(result.success).toBe(true);
      expect(result.data?.emotion).toBe('joyeux');
    });

    test('should handle emotion analysis failure', async () => {
      const mockEmotionService = require('../emotionService').default;
      mockEmotionService.analyzeEmotion.mockRejectedValue(new Error('Analysis failed'));

      const result = await dreamService.analyzeEmotion('Test text');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Erreur lors de l\'analyse d\'émotion');
    });
  });

  describe('generateImage', () => {
    test('should generate image successfully', async () => {
      const mockImageService = require('../imageService').default;
      mockImageService.generateImage.mockResolvedValue({
        success: true,
        data: { imageUrl: 'data:image/png;base64,mock' }
      });

      const result = await dreamService.generateImage('Test prompt', 'joyeux');

      expect(result.success).toBe(true);
      expect(result.data?.imageUrl).toBe('data:image/png;base64,mock');
    });
  });

  describe('saveUserDreams', () => {
    test('should save dreams to localStorage', async () => {
      const dreams: Dream[] = [
        {
          id: '1',
          title: 'Test Dream 1',
          transcription: 'Test 1',
          emotion: 'joyeux' as Emotion,
          generatedImage: '',
          createdAt: new Date()
        }
      ];

      await dreamService.saveUserDreams('test-user-id', dreams);

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'dreams_test-user-id',
        JSON.stringify(dreams)
      );
    });

    test('should handle localStorage quota exceeded', async () => {
      // Mock localStorage pour simuler un quota dépassé
      localStorageMock.setItem.mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });

      const dreams: Dream[] = [
        {
          id: '1',
          title: 'Test Dream',
          transcription: 'Test',
          emotion: 'joyeux' as Emotion,
          generatedImage: '',
          createdAt: new Date()
        }
      ];

      // Le service devrait gérer l'erreur et nettoyer
      await dreamService.saveUserDreams('test-user-id', dreams);

      // Vérifier que le nettoyage a été tenté
      expect(localStorageMock.setItem).toHaveBeenCalledTimes(2); // Premier appel + retry
    });
  });

  describe('getStorageUsage', () => {
    test('should return storage usage information', () => {
      // Mock localStorage avec des données
      localStorageMock.getItem.mockReturnValue(JSON.stringify([{ test: 'data' }]));

      const usage = dreamService.getStorageUsage();

      expect(usage).toMatchObject({
        used: expect.any(Number),
        total: 5 * 1024 * 1024, // 5 MB
        percentage: expect.any(Number)
      });
    });
  });

  describe('clearOldDreams', () => {
    test('should clean old dreams successfully', async () => {
      // Créer plusieurs rêves
      for (let i = 0; i < 15; i++) {
        await dreamService.saveDream({
          transcription: `Dream ${i}`,
          emotion: 'neutre' as Emotion,
          generatedImage: ''
        });
      }

      // Nettoyer les anciens rêves
      await dreamService.clearOldDreams();

      // Vérifier qu'il ne reste que 10 rêves
      const result = await dreamService.getDreams();
      expect(result.data).toHaveLength(10);
    });
  });

  describe('getEmotionColor', () => {
    test('should return correct colors for emotions', () => {
      expect(dreamService.getEmotionColor('joyeux')).toBe('#10b981');
      expect(dreamService.getEmotionColor('stressant')).toBe('#ef4444');
      expect(dreamService.getEmotionColor('neutre')).toBe('#6b7280');
      expect(dreamService.getEmotionColor('mystérieux')).toBe('#8b5cf6');
      expect(dreamService.getEmotionColor('paisible')).toBe('#3b82f6');
      expect(dreamService.getEmotionColor('intense')).toBe('#f59e0b');
    });

    test('should return default color for unknown emotion', () => {
      expect(dreamService.getEmotionColor('unknown' as Emotion)).toBe('#6b7280');
    });
  });

  describe('checkTranscriptionAPIs', () => {
    test('should check API availability', async () => {
      const mockTranscriptionService = require('../transcriptionService').default;
      mockTranscriptionService.checkAPIAvailability.mockResolvedValue({
        assemblyAI: true,
        mock: true
      });

      const result = await dreamService.checkTranscriptionAPIs();

      expect(result).toMatchObject({
        assemblyAI: true,
        huggingFace: false,
        openAI: false,
        google: false,
        azure: false,
        mock: true
      });
    });
  });
}); 