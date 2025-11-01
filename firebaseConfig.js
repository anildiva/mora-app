import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: 'AIzaSyAl_WmoL0Kg2nRK5t7kvfU7cmsN1Oj9kWU',
  authDomain: 'mora-app-7998a.firebaseapp.com',
  projectId: 'mora-app-7998a',
  storageBucket: 'mora-app-7998a.firebasestorage.app',
  messagingSenderId: '612858814691',
  appId: '1:612858814691:web:59cd1b6063ddd9feb821a5',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth
const auth = getAuth(app);

// Initialize Firestore
const db = getFirestore(app);

export { auth, db };
