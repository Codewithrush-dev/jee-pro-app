import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCli52L949Pt3ljlpcPY2RoNFRg3JgQpEA",
  authDomain: "jee-pro-app.firebaseapp.com",
  projectId: "jee-pro-app",
  storageBucket: "jee-pro-app.firebasestorage.app",
  messagingSenderId: "315602509368",
  appId: "1:315602509368:web:b3763e217558f88a9d10cd"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);