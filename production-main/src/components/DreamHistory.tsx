import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Alert,
  CircularProgress,
  Paper,
  Grid,
  Tooltip,
  Fade,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  OutlinedInput,
  SelectChangeEvent,
  ToggleButton,
  ToggleButtonGroup
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import {
  History,
  Trash2,
  Eye,
  Calendar,
  Brain,
  Play,
  Download,
  Share2,
  RefreshCw,
  Filter,
  X,
  Sparkles,
  Heart,
  Zap,
  Moon,
  Sun,
  Cloud
} from 'lucide-react';
import dreamService from '../services/dreamService';
import { Dream, Emotion } from '../types';
import { useAuth } from '../contexts/AuthContext';

/**
 * Composant DreamHistory - Interface de gestion et visualisation de l'historique des rêves
 * 
 * Fonctionnalités principales :
 * - Affichage de tous les rêves enregistrés par l'utilisateur
 * - Filtrage par émotion avec interface moderne
 * - Statistiques des émotions
 * - Actions sur les rêves (télécharger, partager, supprimer)
 * - Dialog de détails pour chaque rêve
 * - Gestion des images avec fallback automatique
 * - Interface responsive avec animations
 */
const DreamHistory: React.FC = () => {
  // ===== CONTEXTE ET ÉTATS PRINCIPAUX =====
  
  /** Contexte d'authentification pour récupérer l'utilisateur actuel */
  const { currentUser } = useAuth();
  
  /** Liste complète des rêves de l'utilisateur */
  const [dreams, setDreams] = useState<Dream[]>([]);
  
  /** Liste des rêves filtrés selon les critères sélectionnés */
  const [filteredDreams, setFilteredDreams] = useState<Dream[]>([]);
  
  /** Indique si le chargement des rêves est en cours */
  const [loading, setLoading] = useState(true);
  
  /** Rêve sélectionné pour affichage des détails */
  const [selectedDream, setSelectedDream] = useState<Dream | null>(null);
  
  /** Indique si le dialog de suppression est ouvert */
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  
  /** Rêve à supprimer (stocké temporairement) */
  const [dreamToDelete, setDreamToDelete] = useState<Dream | null>(null);
  
  /** Message d'erreur à afficher */
  const [error, setError] = useState('');
  
  // ===== ÉTATS POUR LES FILTRES =====
  
  /** Émotion sélectionnée pour le filtrage */
  const [selectedEmotion, setSelectedEmotion] = useState<Emotion | 'all'>('all');
  
  /** Indique si la section des filtres est visible */
  const [showFilters, setShowFilters] = useState(false);

  // ===== CONFIGURATION DES ÉMOTIONS =====
  
  /** Options d'émotions avec icônes et couleurs pour l'interface */
  const emotionOptions = [
    { value: 'all', label: 'Toutes les émotions', icon: Sparkles, color: '#6366f1' },
    { value: 'joyeux', label: 'Joyeux', icon: Sun, color: '#10b981' },
    { value: 'stressant', label: 'Stressant', icon: Zap, color: '#ef4444' },
    { value: 'neutre', label: 'Neutre', icon: Cloud, color: '#6b7280' },
    { value: 'mystérieux', label: 'Mystérieux', icon: Moon, color: '#8b5cf6' },
    { value: 'paisible', label: 'Paisible', icon: Heart, color: '#3b82f6' },
    { value: 'intense', label: 'Intense', icon: Zap, color: '#f59e0b' }
  ];

  // ===== EFFETS =====
  
  /**
   * Effet principal : Chargement des rêves quand l'utilisateur change
   * Gère l'initialisation du service et le chargement des données
   */
  useEffect(() => {
    // Attendre que l'utilisateur soit connecté avant de charger les rêves
    if (currentUser && currentUser.uid) {
      console.log('👤 Utilisateur détecté, initialisation du service...');
      
      // Forcer la réinitialisation de l'utilisateur dans le service
      dreamService.setCurrentUser(currentUser.uid);
      
      // Ajouter un délai pour s'assurer que le service est initialisé
      const timer = setTimeout(() => {
        console.log('🔄 Tentative de chargement des rêves après initialisation...');
        loadDreams();
      }, 200);
      
      return () => clearTimeout(timer);
    } else {
      console.log('❌ Aucun utilisateur connecté, vidage des rêves');
      setLoading(false);
      setDreams([]);
      setFilteredDreams([]);
      setError('');
    }
  }, [currentUser?.uid]); // Dépendance spécifique pour éviter les re-renders inutiles

  /**
   * Effet secondaire : Application des filtres quand les rêves ou le filtre changent
   * Met à jour la liste filtrée automatiquement
   */
  useEffect(() => {
    applyFilters();
  }, [dreams, selectedEmotion]);

  // ===== FONCTIONS DE FILTRAGE =====
  
  /**
   * Applique les filtres sélectionnés à la liste des rêves
   * Met à jour filteredDreams avec les résultats filtrés
   */
  const applyFilters = () => {
    let filtered = [...dreams];

    // Filtre par émotion si une émotion spécifique est sélectionnée
    if (selectedEmotion !== 'all') {
      filtered = filtered.filter(dream => dream.emotion === selectedEmotion);
    }

    setFilteredDreams(filtered);
  };

  // ===== FONCTIONS DE GESTION DES IMAGES =====
  
  /**
   * Teste si une image est valide en tentant de la charger
   * @param imageUrl - URL de l'image à tester
   * @returns Promise<boolean> - true si l'image est valide
   */
  const isImageValid = (imageUrl: string): Promise<boolean> => {
    return new Promise((resolve) => {
      if (!imageUrl) {
        resolve(false);
        return;
      }

      const img = new Image();
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false);
      img.src = imageUrl;
      
      // Timeout après 3 secondes pour éviter les blocages
      setTimeout(() => resolve(false), 3000);
    });
  };

  /**
   * Nettoie les images de manière intelligente
   * Remplace les images invalides par des images par défaut
   * @param dreams - Liste des rêves à nettoyer
   * @returns Promise<Dream[]> - Liste des rêves avec images nettoyées
   */
  const cleanDreamImages = async (dreams: Dream[]): Promise<Dream[]> => {
    const cleanedDreams = [];
    
    for (const dream of dreams) {
      let cleanedDream = { ...dream };
      
      if (dream.generatedImage) {
        if (dream.generatedImage.startsWith('blob:')) {
          // Tester si l'URL blob fonctionne encore
          const isValid = await isImageValid(dream.generatedImage);
          if (!isValid) {
            console.log('🔄 URL blob invalide détectée, remplacement par image par défaut pour le rêve:', dream.id);
            cleanedDream.generatedImage = generateDefaultImage(dream.emotion);
          } else {
            console.log('✅ URL blob valide conservée pour le rêve:', dream.id);
          }
        } else if (dream.generatedImage.startsWith('data:')) {
          // Tester si l'image base64 est valide
          const isValid = await isImageValid(dream.generatedImage);
          if (!isValid) {
            console.log('🔄 Image base64 invalide détectée, remplacement par image par défaut pour le rêve:', dream.id);
            cleanedDream.generatedImage = generateDefaultImage(dream.emotion);
          } else {
            console.log('✅ Image base64 valide conservée pour le rêve:', dream.id);
          }
        }
      } else {
        // Pas d'image, générer une image par défaut
        console.log('🖼️ Pas d\'image trouvée, génération d\'image par défaut pour le rêve:', dream.id);
        cleanedDream.generatedImage = generateDefaultImage(dream.emotion);
      }
      
      cleanedDreams.push(cleanedDream);
    }
    
    return cleanedDreams;
  };

  // ===== FONCTIONS DE CHARGEMENT =====
  
  /**
   * Charge tous les rêves de l'utilisateur depuis Firebase
   * Inclut le nettoyage automatique des images
   */
  const loadDreams = async () => {
    try {
      setLoading(true);
      setError('');
      
      console.log('📥 Tentative de chargement des rêves...');
      console.log('👤 Utilisateur actuel:', currentUser?.email);
      console.log('🆔 User ID:', currentUser?.uid);
      
      // Vérifier que l'utilisateur est toujours connecté
      if (!currentUser || !currentUser.uid) {
        throw new Error('Utilisateur non connecté');
      }
      
      // Forcer la réinitialisation de l'utilisateur dans le service si nécessaire
      dreamService.setCurrentUser(currentUser.uid);
      
      const response = await dreamService.getDreams();
      
      if (response.success) {
        console.log('✅ Rêves chargés avec succès:', response.data.length);
        
        // Nettoyer les images de manière intelligente
        const cleanedDreams = await cleanDreamImages(response.data);
        setDreams(cleanedDreams);
      } else {
        console.error('❌ Erreur lors du chargement:', response.error);
        setError(response.error || 'Erreur lors du chargement des rêves');
      }
    } catch (err) {
      console.error('❌ Erreur critique lors du chargement:', err);
      setError('Erreur lors du chargement des rêves. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  // ===== FONCTIONS UTILITAIRES =====
  
  /**
   * Génère une image par défaut basée sur l'émotion du rêve
   * Crée un canvas avec des couleurs et motifs correspondant à l'émotion
   * @param emotion - Émotion du rêve
   * @returns string - URL base64 de l'image générée
   */
  const generateDefaultImage = (emotion: string): string => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
      }

      // Couleurs basées sur l'émotion
      const emotionColors: Record<string, string[]> = {
        joyeux: ['#FFD700', '#FFA500', '#FF69B4', '#87CEEB'],
        stressant: ['#8B0000', '#4B0082', '#2F4F4F', '#000000'],
        neutre: ['#808080', '#A9A9A9', '#C0C0C0', '#D3D3D3'],
        mystérieux: ['#4B0082', '#800080', '#483D8B', '#191970'],
        paisible: ['#98FB98', '#87CEEB', '#DDA0DD', '#F0E68C'],
        intense: ['#FF4500', '#FF0000', '#FF1493', '#FFD700']
      };

      const colors = emotionColors[emotion] || emotionColors.neutre;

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
    } catch (error) {
      console.error(' Erreur lors de la génération d\'image par défaut:', error);
      return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
    }
  };

  /**
   * Actualise manuellement l'historique des rêves
   * Recharge les données depuis Firebase
   */
  const refreshHistory = () => {
    console.log(' Actualisation manuelle de l\'historique...');
    loadDreams();
  };

  // ===== FONCTIONS DE GESTION DES RÊVES =====
  
  /**
   * Supprime un rêve de la base de données
   * Appelé après confirmation dans le dialog
   */
  const handleDeleteDream = async () => {
    if (!dreamToDelete) return;

    try {
      const response = await dreamService.deleteDream(dreamToDelete.id);
      if (response.success) {
        setDreams(dreams.filter(dream => dream.id !== dreamToDelete.id));
        setDeleteDialogOpen(false);
        setDreamToDelete(null);
      } else {
        setError('Erreur lors de la suppression');
      }
    } catch (err) {
      setError('Erreur lors de la suppression');
    }
  };

  /**
   * Ouvre le dialog de confirmation de suppression
   * @param dream - Rêve à supprimer
   */
  const openDeleteDialog = (dream: Dream) => {
    setDreamToDelete(dream);
    setDeleteDialogOpen(true);
  };

  // ===== FONCTIONS DE FORMATAGE =====
  
  /**
   * Formate une date en format français
   * @param date - Date à formater
   * @returns string - Date formatée
   */
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(date));
  };

  // ===== FONCTIONS D'ACTIONS SUR LES RÊVES =====
  
  /**
   * Joue l'audio d'un rêve (si disponible)
   * @param dream - Rêve dont jouer l'audio
   */
  const handlePlayAudio = (dream: Dream) => {
    if (dream.audioUrl) {
      const audio = new Audio(dream.audioUrl);
      audio.play();
    }
  };

  /**
   * Télécharge l'image d'un rêve
   * @param dream - Rêve dont télécharger l'image
   */
  const handleDownloadImage = (dream: Dream) => {
    const link = document.createElement('a');
    link.href = dream.generatedImage;
    link.download = `reve-${dream.id}.jpg`;
    link.click();
  };

  /**
   * Partage un rêve via l'API Web Share ou copie dans le presse-papiers
   * @param dream - Rêve à partager
   */
  const handleShare = (dream: Dream) => {
    if (navigator.share) {
      navigator.share({
        title: dream.title || 'Mon rêve',
        text: dream.transcription,
        url: window.location.href
      });
    } else {
      // Fallback: copier dans le presse-papiers
      navigator.clipboard.writeText(dream.transcription);
    }
  };

  // ===== FONCTIONS DE GESTION DES FILTRES =====
  
  /**
   * Gère le changement de filtre par émotion
   * @param event - Événement de changement du select
   */
  const handleEmotionFilterChange = (event: SelectChangeEvent<Emotion | 'all'>) => {
    setSelectedEmotion(event.target.value as Emotion | 'all');
  };

  /**
   * Efface tous les filtres appliqués
   * Remet à l'état initial
   */
  const clearFilters = () => {
    setSelectedEmotion('all');
  };

  /**
   * Calcule les statistiques des émotions
   * @returns Record<Emotion, number> - Nombre de rêves par émotion
   */
  const getEmotionStats = () => {
    const stats = dreams.reduce((acc, dream) => {
      acc[dream.emotion] = (acc[dream.emotion] || 0) + 1;
      return acc;
    }, {} as Record<Emotion, number>);

    return stats;
  };

  // ===== RENDU DU CHARGEMENT =====
  
  if (loading) {
    return (
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '60vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <Box sx={{ textAlign: 'center' }}>
          <CircularProgress size={60} sx={{ color: 'white', mb: 2 }} />
          <Typography variant="h6" sx={{ color: 'white' }}>
            Chargement de vos rêves...
          </Typography>
        </Box>
      </Box>
    );
  }

  // ===== RENDU PRINCIPAL =====
  
  return (
    <Box sx={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      py: 4
    }}>
      <Box sx={{ maxWidth: 1200, mx: 'auto', px: 3 }}>
        
        {/* ===== HEADER MODERNE ===== */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            mb: 4,
            flexWrap: 'wrap',
            gap: 2
          }}>
            {/* Logo et titre */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={{
                background: 'rgba(255, 255, 255, 0.2)',
                borderRadius: '50%',
                p: 1.5,
                backdropFilter: 'blur(10px)'
              }}>
                <History size={32} color="white" />
              </Box>
              <Box>
                <Typography variant="h4" sx={{ 
                  color: 'white', 
                  fontWeight: 700,
                  mb: 0.5
                }}>
                  Historique des Rêves
                </Typography>
                <Typography variant="body1" sx={{ 
                  color: 'rgba(255, 255, 255, 0.8)',
                  fontWeight: 500
                }}>
                  {dreams.length} rêve{dreams.length > 1 ? 's' : ''} enregistré{dreams.length > 1 ? 's' : ''}
                </Typography>
              </Box>
            </Box>

            {/* Boutons d'action */}
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              {/* Affichage de l'usage du stockage */}
              <Tooltip title="Usage du stockage">
                <Box sx={{
                  background: 'rgba(255, 255, 255, 0.2)',
                  borderRadius: 2,
                  px: 2,
                  py: 1,
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255, 255, 255, 0.1)'
                }}>
                  <Typography variant="caption" sx={{ color: 'white', fontWeight: 500 }}>
                    💾 {dreamService.getStorageUsage().percentage}%
                  </Typography>
                </Box>
              </Tooltip>

              <Tooltip title="Actualiser">
                <IconButton
                  onClick={refreshHistory}
                  sx={{
                    background: 'rgba(255, 255, 255, 0.2)',
                    color: 'white',
                    backdropFilter: 'blur(10px)',
                    '&:hover': {
                      background: 'rgba(255, 255, 255, 0.3)',
                      transform: 'rotate(180deg)'
                    },
                    transition: 'all 0.3s ease'
                  }}
                >
                  <RefreshCw size={20} />
                </IconButton>
              </Tooltip>

              {/* Bouton de nettoyage du localStorage */}
              <Tooltip title="Nettoyer l'espace de stockage">
                <IconButton
                  onClick={async () => {
                    try {
                      await dreamService.clearOldDreams();
                      await refreshHistory();
                      console.log(' Nettoyage terminé, historique actualisé');
                    } catch (error) {
                      console.error(' Erreur lors du nettoyage:', error);
                    }
                  }}
                  sx={{
                    background: 'rgba(239, 68, 68, 0.2)',
                    color: 'white',
                    backdropFilter: 'blur(10px)',
                    '&:hover': {
                      background: 'rgba(239, 68, 68, 0.3)',
                      transform: 'scale(1.1)'
                    },
                    transition: 'all 0.3s ease'
                  }}
                >
                  <Trash2 size={20} />
                </IconButton>
              </Tooltip>
              
              <Button
                variant="outlined"
                startIcon={<Filter />}
                onClick={() => setShowFilters(!showFilters)}
                sx={{
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  color: 'white',
                  backdropFilter: 'blur(10px)',
                  '&:hover': {
                    border: '1px solid rgba(255, 255, 255, 0.5)',
                    background: 'rgba(255, 255, 255, 0.1)'
                  }
                }}
              >
                Filtres
              </Button>
            </Box>
          </Box>
        </motion.div>

        {/* ===== SECTION DES FILTRES ===== */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Paper sx={{
                p: 3,
                mb: 3,
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(20px)',
                borderRadius: 3,
                border: '1px solid rgba(255, 255, 255, 0.2)'
              }}>
                {/* En-tête des filtres */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                  <Filter size={24} color="#6366f1" />
                  <Typography variant="h6" sx={{ color: '#2c3e50', fontWeight: 600 }}>
                    Filtres
                  </Typography>
                </Box>

                {/* Filtres par émotion avec boutons toggle modernes */}
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle1" sx={{ mb: 2, color: '#2c3e50', fontWeight: 600 }}>
                    Filtrer par émotion
                  </Typography>
                  <ToggleButtonGroup
                    value={selectedEmotion}
                    exclusive
                    onChange={(event, newValue) => {
                      if (newValue !== null) {
                        setSelectedEmotion(newValue);
                      }
                    }}
                    sx={{
                      flexWrap: 'wrap',
                      gap: 1,
                      '& .MuiToggleButton-root': {
                        border: '1px solid rgba(99, 102, 241, 0.2)',
                        borderRadius: 2,
                        px: 3,
                        py: 1.5,
                        textTransform: 'none',
                        fontWeight: 500,
                        '&.Mui-selected': {
                          background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                          color: 'white',
                          '&:hover': {
                            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                          }
                        },
                        '&:hover': {
                          background: 'rgba(99, 102, 241, 0.1)',
                        }
                      }
                    }}
                  >
                    {emotionOptions.map((option) => {
                      const IconComponent = option.icon;
                      return (
                        <ToggleButton key={option.value} value={option.value}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <IconComponent size={18} />
                            <span>{option.label}</span>
                          </Box>
                        </ToggleButton>
                      );
                    })}
                  </ToggleButtonGroup>
                </Box>

                {/* Statistiques des émotions */}
                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle1" sx={{ mb: 2, color: '#2c3e50', fontWeight: 600 }}>
                    Statistiques
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    {emotionOptions.slice(1).map((option) => {
                      const IconComponent = option.icon;
                      const count = getEmotionStats()[option.value as Emotion] || 0;
                      return (
                        <Chip
                          key={option.value}
                          icon={<IconComponent size={16} />}
                          label={`${count}`}
                          sx={{
                            background: `linear-gradient(135deg, ${option.color} 0%, ${option.color}80 100%)`,
                            color: 'white',
                            fontWeight: 600,
                            '& .MuiChip-icon': {
                              color: 'white'
                            }
                          }}
                        />
                      );
                    })}
                  </Box>
                </Box>

                {/* Bouton pour effacer les filtres */}
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    variant="outlined"
                    startIcon={<X />}
                    onClick={clearFilters}
                    sx={{
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      color: '#ef4444',
                      '&:hover': {
                        border: '1px solid #ef4444',
                        background: 'rgba(239, 68, 68, 0.1)'
                      }
                    }}
                  >
                    Effacer les filtres
                  </Button>
                </Box>
              </Paper>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ===== SECTION DES RÊVES ===== */}
        
        {/* Affichage des erreurs */}
        {error && (
          <Alert severity="error" sx={{ mb: 3, background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
            {error}
          </Alert>
        )}

        {/* État vide - Aucun rêve trouvé */}
        {filteredDreams.length === 0 && !loading ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Box sx={{ 
              textAlign: 'center', 
              py: 8,
              background: 'rgba(255, 255, 255, 0.1)',
              borderRadius: 3,
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.2)'
            }}>
              <Brain size={64} color="rgba(255, 255, 255, 0.6)" style={{ marginBottom: 16 }} />
              <Typography variant="h5" sx={{ color: 'white', mb: 2, fontWeight: 600 }}>
                Aucun rêve trouvé
              </Typography>
              <Typography variant="body1" sx={{ color: 'rgba(255, 255, 255, 0.8)', mb: 3 }}>
                {selectedEmotion !== 'all' 
                  ? `Aucun rêve avec l'émotion "${selectedEmotion}" n'a été trouvé.`
                  : 'Commencez par enregistrer votre premier rêve !'
                }
              </Typography>
              {selectedEmotion !== 'all' && (
                <Button
                  variant="outlined"
                  onClick={clearFilters}
                  sx={{
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    color: 'white',
                    '&:hover': {
                      border: '1px solid rgba(255, 255, 255, 0.5)',
                      background: 'rgba(255, 255, 255, 0.1)'
                    }
                  }}
                >
                  Voir tous les rêves
                </Button>
              )}
            </Box>
          </motion.div>
        ) : (
          /* Grille des cartes de rêves */
          <Box sx={{ 
            display: 'grid', 
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
            gap: 3
          }}>
            <AnimatePresence>
              {filteredDreams.map((dream, index) => (
                <motion.div
                  key={dream.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                >
                  {/* Carte de rêve individuelle */}
                  <Card
                    sx={{
                      background: 'rgba(255, 255, 255, 0.12)',
                      backdropFilter: 'blur(20px)',
                      borderRadius: 3,
                      border: '1px solid rgba(255, 255, 255, 0.18)',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        transform: 'translateY(-8px) scale(1.02)',
                        boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
                        border: '1px solid rgba(255, 255, 255, 0.3)'
                      }
                    }}
                    onClick={() => setSelectedDream(dream)}
                  >
                    {/* Image du rêve */}
                    <Box sx={{ position: 'relative' }}>
                      <img
                        src={dream.generatedImage}
                        alt="Rêve généré"
                        style={{
                          width: '100%',
                          height: 200,
                          objectFit: 'cover',
                          borderTopLeftRadius: 16,
                          borderTopRightRadius: 16
                        }}
                        onError={(e) => {
                          console.log(' Erreur de chargement d\'image, remplacement par image par défaut');
                          const target = e.target as HTMLImageElement;
                          target.src = generateDefaultImage(dream.emotion);
                        }}
                      />
                      
                      {/* Chip d'émotion */}
                      <Chip
                        label={dream.emotion}
                        icon={<span>{React.createElement(dreamService.getEmotionIcon(dream.emotion), { size: 16 })}</span>}
                        sx={{
                          position: 'absolute',
                          top: 12,
                          right: 12,
                          background: `linear-gradient(135deg, ${dreamService.getEmotionColor(dream.emotion)} 0%, ${dreamService.getEmotionColor(dream.emotion)}80 100%)`,
                          color: 'white',
                          fontWeight: 600,
                          backdropFilter: 'blur(10px)'
                        }}
                      />
                      
                      {/* Overlay avec titre */}
                      <Box sx={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        background: 'linear-gradient(transparent, rgba(0,0,0,0.7))',
                        padding: 2,
                        borderBottomLeftRadius: 16,
                        borderBottomRightRadius: 16
                      }}>
                        <Typography variant="body2" sx={{ color: 'white', fontWeight: 600 }}>
                          {dream.title || 'Rêve sans titre'}
                        </Typography>
                      </Box>
                    </Box>
                    
                    {/* Contenu de la carte */}
                    <CardContent sx={{ p: 2 }}>
                      {/* Date de création */}
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                        <Calendar size={16} color="#6366f1" />
                        <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
                          {formatDate(dream.createdAt)}
                        </Typography>
                      </Box>
                      
                      {/* Extrait de la transcription */}
                      <Typography 
                        variant="body2" 
                        sx={{ 
                          color: 'rgba(255, 255, 255, 0.9)',
                          mb: 2,
                          display: '-webkit-box',
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          lineHeight: 1.4
                        }}
                      >
                        "{dream.transcription}"
                      </Typography>

                      {/* Boutons d'action */}
                      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'space-between' }}>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Tooltip title="Télécharger l'image">
                            <IconButton
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDownloadImage(dream);
                              }}
                              sx={{ 
                                color: 'rgba(255, 255, 255, 0.8)',
                                '&:hover': { color: '#10b981' }
                              }}
                            >
                              <Download size={16} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Partager">
                            <IconButton
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleShare(dream);
                              }}
                              sx={{ 
                                color: 'rgba(255, 255, 255, 0.8)',
                                '&:hover': { color: '#ec4899' }
                              }}
                            >
                              <Share2 size={16} />
                            </IconButton>
                          </Tooltip>
                        </Box>
                        
                        <Tooltip title="Supprimer">
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              openDeleteDialog(dream);
                            }}
                            sx={{ 
                              color: 'rgba(255, 255, 255, 0.8)',
                              '&:hover': { color: '#ef4444' }
                            }}
                          >
                            <Trash2 size={16} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </Box>
        )}
      </Box>

      {/* ===== DIALOG DE SUPPRESSION ===== */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        PaperProps={{
          sx: {
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            borderRadius: 3
          }
        }}
      >
        <DialogTitle sx={{ color: '#2c3e50' }}>
          Confirmer la suppression
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ color: '#2c3e50' }}>
            Êtes-vous sûr de vouloir supprimer ce rêve ? Cette action est irréversible.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>
            Annuler
          </Button>
          <Button 
            onClick={handleDeleteDream} 
            color="error" 
            variant="contained"
          >
            Supprimer
          </Button>
        </DialogActions>
      </Dialog>

      {/* ===== DIALOG DE DÉTAILS ===== */}
      <Dialog
        open={!!selectedDream}
        onClose={() => setSelectedDream(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            background: 'rgba(255, 255, 255, 0.12)',
            backdropFilter: 'blur(20px)',
            borderRadius: 3
          }
        }}
      >
        {selectedDream && (
          <>
            <DialogTitle sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 2,
              color: '#2c3e50'
            }}>
              <Brain color="#6366f1" />
              {selectedDream.title || 'Détails du rêve'}
            </DialogTitle>
            <DialogContent>
              {/* Image du rêve */}
              <Box sx={{ mb: 3, position: 'relative' }}>
                <img
                  src={selectedDream.generatedImage}
                  alt="Rêve généré"
                  style={{
                    width: '100%',
                    height: 300,
                    objectFit: 'cover',
                    borderRadius: 8
                  }}
                  onError={(e) => {
                    console.log('🔄 Erreur de chargement d\'image dans le dialog, remplacement par image par défaut');
                    const target = e.target as HTMLImageElement;
                    target.src = generateDefaultImage(selectedDream.emotion);
                  }}
                />
              </Box>
              
              {/* Émotion détectée */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" sx={{ mb: 2, color: '#fff' }}>
                  Émotion détectée:
                </Typography>
                <Chip
                  label={selectedDream.emotion}
                  icon={<span>{React.createElement(dreamService.getEmotionIcon(selectedDream.emotion), { size: 16 })}</span>}
                  sx={{
                    background: `linear-gradient(135deg, ${dreamService.getEmotionColor(selectedDream.emotion)} 0%, ${dreamService.getEmotionColor(selectedDream.emotion)}80 100%)`,
                    color: 'white',
                    fontSize: '1rem',
                    padding: 1
                  }}
                />
              </Box>
              
              {/* Transcription complète */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" sx={{ mb: 2, color: '#a5b4fc' }}>
                  Transcription:
                </Typography>
                <Paper sx={{ 
                  p: 2, 
                  background: 'rgba(99, 102, 241, 0.1)',
                  border: '1px solid rgba(99, 102, 241, 0.2)'
                }}>
                  <Typography variant="body1" sx={{ color: '#fff' }}>
                    "{selectedDream.transcription}"
                  </Typography>
                </Paper>
              </Box>
              
              {/* Date de création */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" sx={{ mb: 2, color: '#fff' }}>
                  Date de création:
                </Typography>
                <Typography variant="body1" sx={{ color: '#fff' }}>
                  {formatDate(selectedDream.createdAt)}
                </Typography>
              </Box>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setSelectedDream(null)} sx={{ color: '#a5b4fc', fontWeight: 700 }}>
                Fermer
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};

export default DreamHistory; 