import * as admin from 'firebase-admin';

let appInstance: admin.app.App;
if (!admin.apps.length) {
  try {
    const privateKey = process.env.FIREBASE_PRIVATE_KEY 
      ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
      : undefined;

    appInstance = admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey,
      }),
    });
    console.log("Firebase Admin Initialized Successfully");
  } catch (error) {
    console.error("Firebase Admin Initialization Error (Likely using dummy .env strings during build)");
    appInstance = {} as admin.app.App;
  }
} else {
  appInstance = admin.app();
}

export const adminApp = appInstance;
export default adminApp;
