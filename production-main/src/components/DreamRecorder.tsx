import React, { useState, useRef } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Alert,
  Chip,
  Paper,
  IconButton,
  LinearProgress,
  Tabs,
  Tab
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic,
  Upload,
  Brain,
  Save,
  RefreshCw
} from 'lucide-react';
import dreamService from '../services/dreamService';
import { Emotion } from '../types';
import AudioRecorder from './AudioRecorder';

/**
 * Props pour les panneaux d'onglets
 * @param children - Contenu du panneau
 * @param index - Index de l'onglet
 * @param value - Valeur actuelle de l'onglet sélectionné
 */
interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

/**
 * Composant TabPanel - Affiche le contenu d'un onglet
 * Utilisé pour organiser les différentes méthodes d'enregistrement
 */
function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`recording-tabpanel-${index}`}
      aria-labelledby={`recording-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

/**
 * Composant DreamRecorder - Interface principale pour l'enregistrement et l'analyse des rêves
 * 
 * Fonctionnalités principales :
 * - Enregistrement audio des rêves via AudioRecorder
 * - Transcription automatique avec AssemblyAI
 * - Analyse émotionnelle avec DeepAI
 * - Génération d'images avec Stability AI
 * - Sauvegarde des rêves dans Firebase
 * - Interface utilisateur moderne avec animations
 */
const DreamRecorder: React.FC = () => {
  // ===== ÉTATS DU COMPOSANT =====
  
  /** Indique si un traitement est en cours (transcription, analyse, génération) */
  const [isProcessing, setIsProcessing] = useState(false);
  
  /** Étape actuelle du traitement du rêve */
  const [currentStep, setCurrentStep] = useState<'idle' | 'recording' | 'transcribing' | 'analyzing' | 'generating' | 'complete'>('idle');
  
  /** Transcription textuelle du rêve */
  const [transcription, setTranscription] = useState('');
  
  /** Émotion détectée dans le rêve */
  const [emotion, setEmotion] = useState<Emotion | null>(null);
  
  /** URL de l'image générée pour le rêve */
  const [generatedImage, setGeneratedImage] = useState('');
  
  /** Message d'erreur à afficher */
  const [error, setError] = useState('');
  
  /** Onglet actuellement sélectionné (pour les futures méthodes d'enregistrement) */
  const [tabValue, setTabValue] = useState(0);

  // ===== GESTIONNAIRES D'ÉVÉNEMENTS =====
  
  /**
   * Callback appelé quand l'enregistrement audio est terminé
   * Déclenche le processus complet de traitement du rêve
   * @param audioBlob - Blob audio enregistré
   */
  const handleRecordingComplete = (audioBlob: Blob) => {
    const file = new File([audioBlob], 'recording.wav', { type: 'audio/wav' });
    processAudioFile(file);
  };

  /**
   * Traite le fichier audio enregistré
   * Orchestre le flux complet : Transcription → Analyse → Génération d'image
   * @param file - Fichier audio à traiter
   */
  const processAudioFile = async (file: File) => {
    setIsProcessing(true);
    setCurrentStep('transcribing');
    setError('');

    try {
      // ===== ÉTAPE 1: TRANSCRIPTION AUDIO =====
      console.log(' Début de la transcription audio...');
      const transcriptionResponse = await dreamService.transcribeAudio(file);
      
      if (transcriptionResponse.success) {
        console.log('Transcription reçue:', transcriptionResponse.data.transcription);
        setTranscription(transcriptionResponse.data.transcription);
        setCurrentStep('analyzing');

        // ===== ÉTAPE 2: ANALYSE ÉMOTIONNELLE =====
        console.log(' Début de l\'analyse émotionnelle...');
        const emotionResponse = await dreamService.analyzeEmotion(transcriptionResponse.data.transcription);
        
        if (emotionResponse.success) {
          console.log(' Émotion reçue:', emotionResponse.data.emotion);
          setEmotion(emotionResponse.data.emotion);
          setCurrentStep('generating');

          // ===== ÉTAPE 3: GÉNÉRATION D'IMAGE =====
          console.log(' Début de la génération d\'image...');
          console.log('Prompt:', transcriptionResponse.data.transcription);
          console.log('Émotion:', emotionResponse.data.emotion);
          
          const imageResponse = await dreamService.generateImage(
            transcriptionResponse.data.transcription, 
            emotionResponse.data.emotion
          );
          
          if (imageResponse.success) {
            console.log(' Image générée avec succès');
            setGeneratedImage(imageResponse.data.imageUrl);
            setCurrentStep('complete');
          } else {
            throw new Error('Échec de la génération d\'image');
          }
        } else {
          throw new Error('Échec de l\'analyse émotionnelle');
        }
      } else {
        throw new Error('Échec de la transcription audio');
      }
    } catch (err) {
      console.error(' Erreur lors du traitement:', err);
      setError('Une erreur est survenue lors du traitement');
      setCurrentStep('idle');
    } finally {
      setIsProcessing(false);
    }
  };

  /**
   * Sauvegarde le rêve complet dans Firebase
   * Inclut transcription, émotion et image générée
   */
  const handleSaveDream = async () => {
    if (!transcription || !emotion || !generatedImage) {
      console.warn(' Données manquantes pour la sauvegarde');
      return;
    }

    try {
      // Préparer les données du rêve
      const dreamData = {
        transcription,
        emotion,
        generatedImage,
        title: `Rêve du ${new Date().toLocaleDateString()}`
      };

      console.log('💾 Tentative de sauvegarde du rêve:', dreamData.title);
      
      // Sauvegarder via le service
      const response = await dreamService.saveDream(dreamData);
      
      if (response.success) {
        console.log(' Rêve sauvegardé avec succès');
        
        // ===== RÉINITIALISATION DU FORMULAIRE =====
        setTranscription('');
        setEmotion(null);
        setGeneratedImage('');
        setCurrentStep('idle');
        setError('');
        
        // Feedback utilisateur
        alert('Rêve sauvegardé avec succès ! Vous pouvez le voir dans votre historique.');
      } else {
        console.error(' Erreur lors de la sauvegarde:', response.error);
        setError('Erreur lors de la sauvegarde: ' + response.error);
      }
    } catch (err) {
      console.error('Erreur critique lors de la sauvegarde:', err);
      setError('Erreur lors de la sauvegarde');
    }
  };

  /**
   * Remet à zéro le formulaire d'enregistrement
   * Efface toutes les données et revient à l'état initial
   */
  const handleReset = () => {
    console.log(' Réinitialisation du formulaire');
    setTranscription('');
    setEmotion(null);
    setGeneratedImage('');
    setCurrentStep('idle');
    setError('');
  };

  /**
   * Calcule le pourcentage de progression du traitement
   * @returns Nombre d'étapes complétées (1-3)
   */
  const getStepProgress = () => {
    const steps = ['transcribing', 'analyzing', 'generating', 'complete'];
    return steps.indexOf(currentStep) + 1;
  };

  // ===== RENDU DE L'INTERFACE =====
  
  return (
    <Box sx={{ p: 4, maxWidth: 1200, mx: 'auto' }}>
      {/* ===== TITRE PRINCIPAL ===== */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Typography
          variant="h1"
          align="center"
          sx={{
            mb: 4,
            background: 'linear-gradient(90deg, #a5b4fc 0%, #f472b6 100%)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontWeight: 800,
            fontSize: { xs: '2.2rem', md: '3.2rem' }
          }}
        >
          Racontez votre rêve
        </Typography>
      </motion.div>

      {/* ===== LAYOUT PRINCIPAL - 2 COLONNES ===== */}
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 4 }}>
        
        {/* ===== COLONNE GAUCHE - ENREGISTREMENT ===== */}
        <Box sx={{ flex: 1 }}>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Card
              sx={{
                height: '100%',
                background: 'rgba(40,40,80,0.18)',
                backdropFilter: 'blur(24px)',
                borderRadius: 3,
                boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
                border: '1px solid rgba(255,255,255,0.12)'
              }}
            >
              <CardContent sx={{ p: 4 }}>
                {/* En-tête de la section enregistrement */}
                <Typography variant="h5" sx={{ color: '#fff', fontWeight: 700, mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Mic color="#a5b4fc" />
                  Enregistrement Audio
                </Typography>

                {/* Onglets pour les méthodes d'enregistrement (extensible) */}
                <Tabs
                  value={tabValue}
                  onChange={(e, newValue) => setTabValue(newValue)}
                  variant="fullWidth"
                  sx={{ mb: 3 }}
                >
                  <Tab label="Enregistrement direct" />
                  {/* Futur : <Tab label="Upload fichier" /> */}
                </Tabs>

                {/* Contenu de l'onglet d'enregistrement */}
                <TabPanel value={tabValue} index={0}>
                  <AudioRecorder
                    onRecordingComplete={handleRecordingComplete}
                    isProcessing={isProcessing}
                  />
                </TabPanel>

                {/* ===== BARRE DE PROGRESSION ===== */}
                {isProcessing && (
                  <Box sx={{ mt: 3 }}>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      Étape {getStepProgress()}/3: {
                        currentStep === 'transcribing' ? 'Transcription...' :
                        currentStep === 'analyzing' ? 'Analyse émotionnelle...' :
                        currentStep === 'generating' ? 'Génération d\'image...' : 'Terminé'
                      }
                    </Typography>
                    <LinearProgress 
                      variant="determinate" 
                      value={(getStepProgress() / 3) * 100}
                      sx={{ height: 8, borderRadius: 4 }}
                    />
                  </Box>
                )}

                {/* ===== AFFICHAGE DES ERREURS ===== */}
                {error && (
                  <Alert severity="error" sx={{ mt: 2 }}>
                    {error}
                  </Alert>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </Box>

        {/* ===== COLONNE DROITE - RÉSULTATS ===== */}
        <Box sx={{ flex: 1 }}>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <Card
              sx={{
                height: '100%',
                background: 'rgba(40,40,80,0.18)',
                backdropFilter: 'blur(24px)',
                borderRadius: 3,
                boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
                border: '1px solid rgba(255,255,255,0.12)'
              }}
            >
              <CardContent sx={{ p: 4 }}>
                {/* En-tête de la section résultats */}
                <Typography variant="h5" sx={{ color: '#fff', fontWeight: 700, mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Brain color="#f472b6" />
                  Résultats
                </Typography>

                {/* ===== AFFICHAGE DYNAMIQUE DES RÉSULTATS ===== */}
                <AnimatePresence>
                  
                  {/* ===== TRANSCRIPTION ===== */}
                  {transcription && (
                    <motion.div
                      key="transcription"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                    >
                      <Typography variant="h6" sx={{ color: '#a5b4fc', fontWeight: 600, mb: 2 }}>
                        Transcription:
                      </Typography>
                      <Paper sx={{ p: 2, mb: 3, background: 'rgba(99, 102, 241, 0.1)' }}>
                        <Typography variant="body1">
                          "{transcription}"
                        </Typography>
                      </Paper>
                    </motion.div>
                  )}

                  {/* ===== ÉMOTION DÉTECTÉE ===== */}
                  {emotion && (
                    <motion.div
                      key="emotion"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      style={{ marginTop: '1rem' }}
                    >
                      <Typography variant="h6" sx={{ color: '#f472b6', fontWeight: 600, mb: 2 }}>
                        Émotion détectée:
                      </Typography>
                      <Chip
                        label={emotion}
                        icon={<span>{React.createElement(dreamService.getEmotionIcon(emotion), { size: 16 })}</span>}
                        sx={{
                          background: `linear-gradient(135deg, ${dreamService.getEmotionColor(emotion)} 0%, ${dreamService.getEmotionColor(emotion)}80 100%)`,
                          color: 'white',
                          fontSize: '1rem',
                          padding: 1
                        }}
                      />
                    </motion.div>
                  )}

                  {/* ===== IMAGE GÉNÉRÉE ===== */}
                  {generatedImage && (
                    <motion.div
                      key="image"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                    >
                      <Typography variant="h6" sx={{ mb: 2, mt: 3 }}>
                        Image générée:
                      </Typography>
                      <Box sx={{ position: 'relative', borderRadius: 2, overflow: 'hidden' }}>
                        <img
                          src={generatedImage}
                          alt="Rêve généré"
                          style={{
                            width: '100%',
                            height: 200,
                            objectFit: 'cover',
                            borderRadius: 8
                          }}
                        />
                      </Box>
                    </motion.div>
                  )}

                  {/* ===== BOUTONS D'ACTION ===== */}
                  {currentStep === 'complete' && (
                    <motion.div
                      key="actions"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
                        {/* Bouton de sauvegarde */}
                        <Button
                          variant="contained"
                          onClick={handleSaveDream}
                          startIcon={<Save />}
                          sx={{
                            background: 'linear-gradient(90deg, #10b981 0%, #6366f1 100%)',
                            color: '#fff',
                            fontWeight: 700,
                            boxShadow: '0 4px 24px 0 rgba(99,102,241,0.15)',
                            '&:hover': {
                              background: 'linear-gradient(90deg, #6366f1 0%, #10b981 100%)',
                              color: '#fff'
                            }
                          }}
                        >
                          Sauvegarder le rêve
                        </Button>
                        
                        {/* Bouton de réinitialisation */}
                        <IconButton
                          onClick={handleReset}
                          sx={{ border: '1px solid rgba(255, 255, 255, 0.2)' }}
                        >
                          <RefreshCw />
                        </IconButton>
                      </Box>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </motion.div>
        </Box>
      </Box>
    </Box>
  );
};

export default DreamRecorder; 