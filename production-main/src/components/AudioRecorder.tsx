import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Button,
  Typography,
  Alert,
  IconButton,
  Paper
} from '@mui/material';
import { motion } from 'framer-motion';
import {
  Mic,
  Square,
  Play,
  Pause
} from 'lucide-react';

/**
 * Props du composant AudioRecorder
 * @param onRecordingComplete - Callback appelé quand l'enregistrement est terminé
 * @param isProcessing - Indique si un traitement est en cours (désactive les boutons)
 */
interface AudioRecorderProps {
  onRecordingComplete: (audioBlob: Blob) => void;
  isProcessing?: boolean;
}

/**
 * Composant AudioRecorder - Gestion de l'enregistrement audio des rêves
 * 
 * Fonctionnalités principales :
 * - Enregistrement audio via le microphone
 * - Transcription en temps réel pendant l'enregistrement
 * - Prévisualisation audio après enregistrement
 * - Gestion des erreurs et permissions
 * - Interface utilisateur intuitive avec animations
 */
const AudioRecorder: React.FC<AudioRecorderProps> = ({ onRecordingComplete, isProcessing = false }) => {
  // ===== ÉTATS DU COMPOSANT =====
  
  /** Indique si un enregistrement est en cours */
  const [isRecording, setIsRecording] = useState(false);
  
  /** Indique si l'audio est en cours de lecture */
  const [isPlaying, setIsPlaying] = useState(false);
  
  /** URL de l'audio enregistré pour la prévisualisation */
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  
  /** Message d'erreur à afficher */
  const [error, setError] = useState('');
  
  /** Transcription en temps réel pendant l'enregistrement */
  const [transcription, setTranscription] = useState('');

  // ===== RÉFÉRENCES =====
  
  /** Référence vers l'objet MediaRecorder pour l'enregistrement */
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  
  /** Tableau des chunks audio pendant l'enregistrement */
  const audioChunksRef = useRef<Blob[]>([]);
  
  /** Référence vers l'élément audio pour la lecture */
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  /** Référence vers l'API de reconnaissance vocale */
  const recognitionRef = useRef<any>(null);

  // ===== EFFETS =====
  
  /**
   * Nettoyage des ressources audio lors du démontage du composant
   * Évite les fuites mémoire en révoquant les URLs d'audio
   */
  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  // ===== FONCTIONS D'ENREGISTREMENT =====
  
  /**
   * Démarre l'enregistrement audio et la reconnaissance vocale
   * Configure le MediaRecorder et l'API Web Speech
   */
  const startRecording = async () => {
    try {
      // Demander l'accès au microphone
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Créer et configurer le MediaRecorder
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      setTranscription('');

      // Gérer les données audio disponibles
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      // Gérer la fin de l'enregistrement
      mediaRecorder.onstop = () => {
        // Créer le blob audio final
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        
        // Notifier le composant parent
        onRecordingComplete(audioBlob);
        
        // Nettoyer le stream audio
        stream.getTracks().forEach(track => track.stop());
      };

      // ===== RECONNAISSANCE VOCALE EN TEMPS RÉEL =====
      
      // Vérifier si l'API de reconnaissance vocale est disponible
      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        
        // Configuration de la reconnaissance vocale
        recognition.lang = 'fr-FR';           // Langue française
        recognition.continuous = true;        // Reconnaissance continue
        recognition.interimResults = true;    // Résultats intermédiaires

        // Gérer les résultats de reconnaissance
        recognition.onresult = (event: any) => {
          let interimTranscript = '';
          let finalTranscript = '';

          // Traiter tous les résultats
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += transcript + ' ';
            } else {
              interimTranscript += transcript;
            }
          }

          // Afficher la transcription en temps réel
          setTranscription(finalTranscript + interimTranscript);
        };

        // Gérer les erreurs de reconnaissance vocale
        recognition.onerror = (event: any) => {
          console.error('Erreur reconnaissance vocale :', event.error);
        };

        // Démarrer la reconnaissance vocale
        recognition.start();
        recognitionRef.current = recognition;
      }

      // Démarrer l'enregistrement audio
      mediaRecorder.start();
      setIsRecording(true);
      setError('');
      
    } catch (err) {
      // Gérer les erreurs d'accès au microphone
      setError('Impossible d\'accéder au microphone');
      console.error('Erreur d\'enregistrement:', err);
    }
  };

  /**
   * Arrête l'enregistrement audio et la reconnaissance vocale
   * Déclenche automatiquement la création du blob audio
   */
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      // Arrêter l'enregistrement audio
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      // Arrêter la reconnaissance vocale
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
    }
  };

  // ===== FONCTIONS DE LECTURE AUDIO =====
  
  /**
   * Démarre la lecture de l'audio enregistré
   */
  const playAudio = () => {
    if (audioRef.current) {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  /**
   * Met en pause la lecture de l'audio
   */
  const pauseAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  /**
   * Gère la fin de la lecture audio
   */
  const handleAudioEnded = () => {
    setIsPlaying(false);
  };

  // ===== RENDU DE L'INTERFACE =====
  
  return (
    <Box sx={{ textAlign: 'center' }}>
      {/* ===== ÉTAT INITIAL - BOUTON D'ENREGISTREMENT ===== */}
      {!audioUrl ? (
        <Box>
          {/* Bouton d'enregistrement avec animation */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button
              variant="contained"
              size="large"
              onClick={isRecording ? stopRecording : startRecording}
              disabled={isProcessing}
              startIcon={isRecording ? <Square /> : <Mic />}
              sx={{
                // Dégradé rouge pendant l'enregistrement, bleu/rose sinon
                background: isRecording 
                  ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
                  : 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                minWidth: 200,
                height: 60,
                fontSize: '1.1rem',
                mb: 2
              }}
            >
              {isRecording ? 'Arrêter l\'enregistrement' : 'Commencer l\'enregistrement'}
            </Button>
          </motion.div>
          
          {/* Instructions pour l'utilisateur */}
          <Typography variant="body2" color="text.secondary">
            {isRecording ? 'Enregistrement en cours...' : 'Cliquez pour commencer l\'enregistrement'}
          </Typography>

          {/* ===== TRANSCRIPTION EN TEMPS RÉEL ===== */}
          {isRecording && transcription && (
            <Paper sx={{ p: 2, mt: 2, background: 'rgba(99, 102, 241, 0.1)' }}>
              <Typography variant="body2" sx={{ fontStyle: 'italic' }}>
                "{transcription}"
              </Typography>
            </Paper>
          )}
        </Box>
      ) : (
        /* ===== ÉTAT APRÈS ENREGISTREMENT - PRÉVISUALISATION ===== */
        <Box>
          {/* Carte de prévisualisation */}
          <Paper sx={{ p: 3, mb: 2, background: 'rgba(99, 102, 241, 0.1)' }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Enregistrement terminé
            </Typography>
            
            {/* Boutons de contrôle audio */}
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mb: 2 }}>
              <IconButton
                onClick={isPlaying ? pauseAudio : playAudio}
                sx={{
                  background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                  color: 'white',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #5b21b6 0%, #be185d 100%)'
                  }
                }}
              >
                {isPlaying ? <Pause /> : <Play />}
              </IconButton>
            </Box>

            {/* Élément audio caché pour la lecture */}
            <audio
              ref={audioRef}
              src={audioUrl}
              onEnded={handleAudioEnded}
              style={{ display: 'none' }}
            />

            {/* Instructions pour l'utilisateur */}
            <Typography variant="body2" color="text.secondary">
              Écoutez votre enregistrement ou cliquez sur "Recommencer" pour enregistrer à nouveau
            </Typography>
          </Paper>

          {/* Bouton pour recommencer l'enregistrement */}
          <Button
            variant="outlined"
            onClick={() => {
              setAudioUrl(null);
              setIsPlaying(false);
              setTranscription('');
            }}
            disabled={isProcessing}
            sx={{ borderColor: '#6366f1', color: '#6366f1' }}
          >
            Recommencer
          </Button>
        </Box>
      )}

      {/* ===== AFFICHAGE DES ERREURS ===== */}
      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}
    </Box>
  );
};

export default AudioRecorder; 