// ============================================================
// FIREBASE CONFIGURATION
// ------------------------------------------------------------
// 1. Go to https://console.firebase.google.com
// 2. Create a project (or use an existing one)
// 3. Project settings → General → "Your apps" → Web app (</>)
// 4. Copy the config object Firebase gives you and paste the
//    values below.
// 5. Enable "Email/Password" under Authentication → Sign-in method
// 6. Create a Firestore database (Build → Firestore Database)
// ============================================================

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Secret code required to register as a Teacher.
// Change this to something private before deploying.
// (This is a light deterrent only — see README "Security notes".)
const TEACHER_ACCESS_CODE = "TEACH-2026";

// Initialize Firebase (compat SDK — simplest for a plain HTML/JS project)
firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db = firebase.firestore();

// Enable offline persistence / better real-time caching (best-effort)
db.enablePersistence({ synchronizeTabs: true }).catch(() => {
  /* ignore — unsupported browser or multiple tabs without sync */
});
