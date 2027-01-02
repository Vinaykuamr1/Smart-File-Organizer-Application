import dotenv from "dotenv";
dotenv.config();

import { initializeApp, cert } from "firebase-admin/app";

const serviceAccount = {
    projectId: process.env.FIREBASE_PROJECT_ID,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
};

const firebaseApp = initializeApp({
    credential: cert(serviceAccount),
});

export default firebaseApp;