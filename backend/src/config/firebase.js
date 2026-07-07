const admin = require('firebase-admin');

let db = null;
let auth = null;
let initialized = false;

function initializeFirebase() {
  if (initialized) return { db, auth };

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (!projectId || !clientEmail || !privateKey) {
    console.warn('Firebase credentials not configured. Running in demo mode.');
    initialized = true;
    return { db: null, auth: null };
  }

  try {
    const apps = admin.apps || [];
    if (apps.length === 0) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId,
          clientEmail,
          privateKey,
        }),
      });
    }

    db = admin.firestore();
    auth = admin.auth();
    initialized = true;
  } catch (err) {
    console.warn('Firebase initialization failed:', err.message);
    initialized = true;
  }

  return { db, auth };
}

function getDb() {
  if (!initialized) initializeFirebase();
  return db;
}

function getAuth() {
  if (!initialized) initializeFirebase();
  return auth;
}

module.exports = { initializeFirebase, getDb, getAuth, admin };