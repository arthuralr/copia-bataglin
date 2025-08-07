// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCJQoCatrcNYld4DfVG710e5AUlhzH0urs",
  authDomain: "estate-viewer.firebaseapp.com",
  databaseURL: "https://estate-viewer-default-rtdb.firebaseio.com",
  projectId: "estate-viewer",
  storageBucket: "estate-viewer.appspot.com",
  messagingSenderId: "649434668211",
  appId: "1:649434668211:web:ff29ed81b968a7bbe6a4c6"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);


export { app, auth };
