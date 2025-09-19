// src/firebase/config.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth"; // optional
import { getAnalytics } from "firebase/analytics";

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA_hm-9R0fIoDnHgJ2_D7vMbR2pY2oQBq8",
  authDomain: "sinthu-59831.firebaseapp.com",
  projectId: "sinthu-59831",
  storageBucket: "sinthu-59831.firebasestorage.app",
  messagingSenderId: "587233844015",
  appId: "1:587233844015:web:7917709f8d7927a6db9fda",
  measurementId: "G-K7ZFVF631V"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app); // ✅ Export Firestore
const auth = getAuth(app);    // optional

export { app, analytics, db, auth }; // ✅ Make sure db is exported
