import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "studio-2631008116-6f626",
  "appId": "1:460862593418:web:4afac0e919042818461073",
  "apiKey": "AIzaSyASO-fAlAZne2gz-R35gBjcQkggOtU_soM",
  "authDomain": "studio-2631008116-6f626.firebaseapp.com",
  "storageBucket": "studio-2631008116-6f626.appspot.com",
  "messagingSenderId": "460862593418",
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);

// NOTE: Add your admin user's email here for role-based access control.
// This is a simple approach for this demo. For a production app,
// consider using Firebase custom claims or a roles collection in Firestore.
export const ADMIN_EMAIL = process.env.NEXT_PUBLIC_ADMIN_EMAIL || 'admin@example.com';

export { db, auth };
