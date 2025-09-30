
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAa4v-qT8cm20RLPa9yNMJH56wg_FmhvVk",
  authDomain: "crm-gemini-4e7a7.firebaseapp.com",
  projectId: "crm-gemini-4e7a7",
  storageBucket: "crm-gemini-4e7a7.firebasestorage.app",
  messagingSenderId: "343900780131",
  appId: "1:343900780131:web:02feb265b4a60703b56a56",
  measurementId: "G-PPG3LN175T"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Cloud Firestore and get a reference to the service
export const firestore = getFirestore(app);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);
