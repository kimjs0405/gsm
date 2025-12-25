// Firebase 설정 및 초기화
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, collection, doc, getDocs, getDoc, addDoc, updateDoc, deleteDoc, query, orderBy, limit, where, increment, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// Firebase 설정
const firebaseConfig = {
    apiKey: "AIzaSyASco5FJnGM-69D3t6bUhPLeNNEi52kJCE",
    authDomain: "gsm-page.firebaseapp.com",
    projectId: "gsm-page",
    storageBucket: "gsm-page.firebasestorage.app",
    messagingSenderId: "906038419444",
    appId: "1:906038419444:web:77e729905de9ab17d1e3a1",
    measurementId: "G-V1F9Q7QS7D"
};

// Firebase 초기화
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Firestore 함수들 export
export { db, collection, doc, getDocs, getDoc, addDoc, updateDoc, deleteDoc, query, orderBy, limit, where, increment, serverTimestamp };

