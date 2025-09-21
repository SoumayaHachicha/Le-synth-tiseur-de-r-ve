import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics } from 'firebase/analytics';

// Configuration Firebase
const firebaseConfig = {
  apiKey: "AIzaSyDgFrdMizXBpEhhGchyuBgDnEWKky97tEk",
  authDomain: "dream-synthesizer.firebaseapp.com",
  projectId: "dream-synthesizer",
  storageBucket: "dream-synthesizer.firebasestorage.app",
  messagingSenderId: "694252345949",
  appId: "1:694252345949:web:ed6f526526010706b2cbb4",
  measurementId: "G-GM4GLK2G7S"
};

// Initialiser Firebase
const app = initializeApp(firebaseConfig);

// Initialiser les services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const analytics = getAnalytics(app);

export default app; 