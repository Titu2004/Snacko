import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBZlpZsPcOw68viG5Eb_MgpmYwOkmm-Pv8",
  authDomain: "snacko-2c92c.firebaseapp.com",
  projectId: "snacko-2c92c",
  storageBucket: "snacko-2c92c.firebasestorage.app",
  messagingSenderId: "480798491341",
  appId: "1:480798491341:web:ec93e6c0c75cad431d9f84",
  measurementId: "G-NYPM261JHL"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
