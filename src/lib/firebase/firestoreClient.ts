import { adminApp } from './adminApp';
import * as admin from 'firebase-admin';

export const firestore = adminApp.firestore();

// Strongly typed collection pointers matching architecture documentation
export const collections = {
  loginIdentifier: firestore.collection('loginIdentifier'),
  activatedAccount: firestore.collection('activatedAccount'),
  orgRole: firestore.collection('orgRole'),
  activatedSession: firestore.collection('activatedSession'),
};

export const FieldValue = admin.firestore.FieldValue;
export const Timestamp = admin.firestore.Timestamp;
