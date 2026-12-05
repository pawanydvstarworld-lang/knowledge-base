import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyB6kLNJUg9uj2TMMBLTvxSrCy3e7tEQ4-g",
  authDomain: "live-worksheet.firebaseapp.com",
  databaseURL: "https://live-worksheet-default-rtdb.firebaseio.com",
  projectId: "live-worksheet",
  storageBucket: "live-worksheet.firebasestorage.app",
  messagingSenderId: "1017300737225",
  appId: "1:1017300737225:web:8cfcf3be8bf41e7fd34118",
  measurementId: "G-XBSM4MVXE5"
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });
