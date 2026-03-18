import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  type Auth,
  connectAuthEmulator
} from "firebase/auth";
import {
  getFirestore,
  type Firestore,
  connectFirestoreEmulator
} from "firebase/firestore";
import {
  getFunctions,
  type Functions,
  connectFunctionsEmulator
} from "firebase/functions";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!
};

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;
let functions: Functions;

function initFirebase() {
  if (!getApps().length) {
    app = initializeApp(firebaseConfig);
  } else {
    app = getApp();
  }
  auth = getAuth(app);
  db = getFirestore(app);
  functions = getFunctions(app);

  if (
    typeof window !== "undefined" &&
    process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === "true"
  ) {
    try {
      connectAuthEmulator(auth, "http://127.0.0.1:9099", {
        disableWarnings: true
      });
      connectFirestoreEmulator(db, "127.0.0.1", 8080);
      connectFunctionsEmulator(functions, "127.0.0.1", 5001);
    } catch {
      // ignore if already connected
    }
  }
}

if (typeof window !== "undefined") {
  initFirebase();
}

export { app, auth, db, functions };

