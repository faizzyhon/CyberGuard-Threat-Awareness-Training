import { initializeApp, getApps } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getFirestore } from "firebase/firestore"

const firebaseConfig = {
  apiKey: "AIzaSyBMyKdkitFGajm_eci-GYyrfYdB5MZIKoE",
  authDomain: "cybersecurity-d53a0.firebaseapp.com",
  databaseURL: "https://cybersecurity-d53a0-default-rtdb.firebaseio.com",
  projectId: "cybersecurity-d53a0",
  storageBucket: "cybersecurity-d53a0.firebasestorage.app",
  messagingSenderId: "820051064929",
  appId: "1:820051064929:web:d3813f202525e21eca9220",
  measurementId: "G-JC63H0K8BH",
}

// Initialize Firebase (singleton pattern)
export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0]
export const auth = getAuth(app)
export const db = getFirestore(app)
