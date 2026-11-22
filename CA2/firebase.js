import { initializeApp } from "firebase/app";
import {
    getFirestore,
    collection,
    addDoc,
    getDocs,
    serverTimestamp
} from 'firebase/firestore';

// my web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCQv27p88GnVtOA_7Y4HCxF2aRO1y_6bbE",
  authDomain: "ca2-memory-game-cffe5.firebaseapp.com",
  projectId: "ca2-memory-game-cffe5",
  storageBucket: "ca2-memory-game-cffe5.firebasestorage.app",
  messagingSenderId: "792151974622",
  appId: "1:792151974622:web:26e26194fe6043c437184f",
  measurementId: "G-L5H2P8T52S"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const RESULTS_COLLECTION = 'gameResults';

export async function saveGameResult(clicks) {
    return addDoc(collection(db, RESULTS_COLLECTION), {
        clicks: clicks,
        timestamp: serverTimestamp()
    });
}

export async function getAverageClicks() {
    const snapshot = await getDocs(collection(db, RESULTS_COLLECTION));

    if (snapshot.empty) {
        throw new Error('No games have been completed yet.');
    }

    let total = 0;
    snapshot.forEach(doc => {
        total += doc.data().clicks;
    });

    return total / snapshot.size;
}